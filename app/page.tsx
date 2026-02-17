'use client';

import { useState, useEffect, useRef } from 'react';
import { ShoppingCart, Package, BarChart3, Plus, Minus, Trash2, DollarSign, TrendingUp, Printer, Users, UserPlus, Search, Loader } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';
import Receipt from '@/components/Receipt';

interface Product {
  _id: string;
  name: string;
  price: number;
  category: string;
  stock: number;
  lowStockAlert: number;
}

interface CartItem extends Product {
  quantity: number;
}

interface Customer {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  totalPurchases: number;
  totalSpent: number;
}

interface Sale {
  _id: string;
  receiptNumber: string;
  customerName: string;
  items: Array<{
    productName: string;
    quantity: number;
    price: number;
    total: number;
  }>;
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: string;
  amountPaid?: number;
  change?: number;
  createdAt: string;
}

export default function Home() {
  const [activeTab, setActiveTab] = useState('pos');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [amountPaid, setAmountPaid] = useState('');
  const [lastSale, setLastSale] = useState<Sale | null>(null);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');
  const [menuSearch, setMenuSearch] = useState('');
  const [showProductModal, setShowProductModal] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  });
  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    category: '',
    stock: '',
    lowStockAlert: '',
  });
  
  const receiptRef = useRef<HTMLDivElement>(null);

  // Fetch products
  useEffect(() => {
    fetchProducts();
    fetchCustomers();
    fetchSales();
  }, []);

  const [loadingProducts, setLoadingProducts] = useState(false);

  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (data.success) {
        setProducts(data.data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchCustomers = async (search?: string) => {
    try {
      const url = search ? `/api/customers?search=${search}` : '/api/customers';
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setCustomers(data.data);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
    }
  };

  const fetchSales = async () => {
    try {
      const res = await fetch('/api/sales');
      const data = await res.json();
      if (data.success) {
        setSales(data.data);
      }
    } catch (error) {
      console.error('Error fetching sales:', error);
    }
  };

  const handlePrint = useReactToPrint({
    content: () => receiptRef.current,
  });

  // Add item to cart
  const addToCart = (product: Product) => {
    if (product.stock === 0) return;
    
    const existingItem = cart.find(item => item._id === product._id);
    if (existingItem) {
      if (existingItem.quantity >= product.stock) {
        alert('Not enough stock');
        return;
      }
      setCart(cart.map(item =>
        item._id === product._id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  // Update quantity
  const updateQuantity = (id: string, delta: number) => {
    setCart(cart.map(item => {
      if (item._id === id) {
        const newQuantity = Math.max(1, item.quantity + delta);
        if (newQuantity > item.stock) {
          alert('Not enough stock');
          return item;
        }
        return { ...item, quantity: newQuantity };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  // Remove from cart
  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item._id !== id));
  };

  // Calculate totals
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;
  const change = amountPaid ? Math.max(0, parseFloat(amountPaid) - total) : 0;

  // Complete sale
  const completeSale = async () => {
    if (cart.length === 0) {
      alert('Cart is empty');
      return;
    }

    // Check if customer name is provided (either selected customer or walk-in)
    if (!selectedCustomer && !customerName.trim()) {
      alert('Please select an existing customer or enter a walk-in customer name');
      return;
    }

    if (paymentMethod === 'cash' && (!amountPaid || parseFloat(amountPaid) < total)) {
      alert('Insufficient payment amount');
      return;
    }

    try {
      const saleData = {
        customerId: selectedCustomer?._id,
        customerName: customerName || selectedCustomer?.name || 'Walk-in',
        items: cart.map(item => ({
          productId: item._id,
          productName: item.name,
          quantity: item.quantity,
          price: item.price,
          total: item.price * item.quantity,
        })),
        subtotal,
        tax,
        taxRate: 0.08,
        total,
        paymentMethod,
        amountPaid: paymentMethod === 'cash' ? parseFloat(amountPaid) : total,
        change: paymentMethod === 'cash' ? change : 0,
      };

      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(saleData),
      });

      const data = await res.json();
      
      if (data.success) {
        setLastSale(data.data);
        setCart([]);
        setCustomerName('');
        setSelectedCustomer(null);
        setAmountPaid('');
        fetchProducts();
        fetchSales();
        if (selectedCustomer) {
          fetchCustomers();
        }
        
        // Auto-print after 500ms
        setTimeout(() => {
          handlePrint();
        }, 500);
      } else {
        alert('Failed to complete sale: ' + data.error);
      }
    } catch (error) {
      console.error('Error completing sale:', error);
      alert('Failed to complete sale');
    }
  };

  // Create customer
  const createCustomer = async () => {
    if (!newCustomer.name) {
      alert('Customer name is required');
      return;
    }

    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCustomer),
      });

      const data = await res.json();
      
      if (data.success) {
        setCustomers([data.data, ...customers]);
        setSelectedCustomer(data.data);
        setCustomerName(data.data.name);
        setShowCustomerModal(false);
        setNewCustomer({ name: '', email: '', phone: '', address: '' });
      } else {
        alert('Failed to create customer: ' + data.error);
      }
    } catch (error) {
      console.error('Error creating customer:', error);
      alert('Failed to create customer');
    }
  };

  // Create product
  const createProduct = async () => {
    if (!newProduct.name || !newProduct.price || !newProduct.category || !newProduct.stock || !newProduct.lowStockAlert) {
      alert('All fields are required');
      return;
    }

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newProduct.name,
          price: parseFloat(newProduct.price),
          category: newProduct.category,
          stock: parseInt(newProduct.stock),
          lowStockAlert: parseInt(newProduct.lowStockAlert),
        }),
      });

      const data = await res.json();
      
      if (data.success) {
        fetchProducts();
        setShowProductModal(false);
        setNewProduct({ name: '', price: '', category: '', stock: '', lowStockAlert: '' });
        alert('Product created successfully');
      } else {
        alert('Failed to create product: ' + data.error);
      }
    } catch (error) {
      console.error('Error creating product:', error);
      alert('Failed to create product');
    }
  };

  // Analytics
  const todaySales = sales.filter(sale => {
    const saleDate = new Date(sale.createdAt);
    const today = new Date();
    return saleDate.toDateString() === today.toDateString();
  });

  const todayRevenue = todaySales.reduce((sum, sale) => sum + sale.total, 0);
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
  const avgOrderValue = sales.length > 0 ? totalRevenue / sales.length : 0;

  const categoryBreakdown = products.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const lowStockItems = products.filter(item => item.stock <= item.lowStockAlert);

  const loader = () => (
    loadingProducts ? (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80">
        <div className="flex flex-col items-center space-y-4">
          <Loader className="w-16 h-16 text-purple-600 animate-spin" />
          <span className="text-gray-700">Loading...</span>
        </div>
      </div>
    ) : null
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hidden Receipt for Printing */}

      { loader()}
      {lastSale && (
        <div style={{ display: 'none' }}>
          <Receipt
            ref={receiptRef}
            receiptNumber={lastSale.receiptNumber}
            customerName={lastSale.customerName}
            items={lastSale.items}
            subtotal={lastSale.subtotal}
            tax={lastSale.tax}
            total={lastSale.total}
            paymentMethod={lastSale.paymentMethod}
            amountPaid={lastSale.amountPaid}
            change={lastSale.change}
            date={new Date(lastSale.createdAt)}
          />
        </div>
      )}

      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 shadow-lg">
        <h1 className="text-3xl font-bold">Restaurant POS System</h1>
        <p className="text-purple-100 mt-1">Full-Stack Solution with MongoDB</p>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex space-x-1">
            {[
              { id: 'pos', label: 'Point of Sale', icon: ShoppingCart },
              { id: 'customers', label: 'Customers', icon: Users },
              { id: 'inventory', label: 'Inventory', icon: Package },
              { id: 'analytics', label: 'Analytics', icon: BarChart3 },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-6 py-4 font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-purple-600 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        {/* POS Tab */}
        {activeTab === 'pos' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Menu Items */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold text-gray-800">Menu</h2>
                  {menuSearch && (
                    <button
                      onClick={() => setMenuSearch('')}
                      className="text-sm text-purple-600 hover:text-purple-800 font-medium"
                    >
                      Clear Search
                    </button>
                  )}
                </div>
                
                {/* Search Bar */}
                <div className="mb-6">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="Search menu items..."
                      value={menuSearch}
                      onChange={(e) => setMenuSearch(e.target.value.toLowerCase())}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Filtered Menu Items */}
                {menuSearch ? (
                  <div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {products
                        .filter(item => 
                          item.name.toLowerCase().includes(menuSearch) || 
                          item.category.toLowerCase().includes(menuSearch)
                        )
                        .map(product => (
                          <button
                            key={product._id}
                            onClick={() => addToCart(product)}
                            disabled={product.stock === 0}
                            className={`p-4 rounded-lg border-2 transition-all ${
                              product.stock === 0
                                ? 'bg-gray-100 border-gray-300 cursor-not-allowed opacity-50'
                                : 'bg-white border-purple-200 hover:border-purple-400 hover:shadow-md'
                            }`}
                          >
                            <div className="font-semibold text-gray-800">{product.name}</div>
                            <div className="text-sm text-gray-500">{product.category}</div>
                            <div className="text-purple-600 font-bold mt-1">₹{product.price.toFixed(2)}</div>
                            <div className="text-xs text-gray-500 mt-1">Stock: {product.stock}</div>
                          </button>
                        ))}
                    </div>
                    {products.filter(item => 
                      item.name.toLowerCase().includes(menuSearch) || 
                      item.category.toLowerCase().includes(menuSearch)
                    ).length === 0 && (
                      <div className="text-center py-8">
                        <p className="text-gray-500">No items found matching "{menuSearch}"</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    {Object.entries(categoryBreakdown).map(([category]) => (
                      <div key={category} className="mb-6">
                        <h3 className="text-lg font-semibold text-gray-700 mb-3">{category}</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {products.filter(item => item.category === category).map(product => (
                            <button
                              key={product._id}
                              onClick={() => addToCart(product)}
                              disabled={product.stock === 0}
                              className={`p-4 rounded-lg border-2 transition-all ${
                                product.stock === 0
                                  ? 'bg-gray-100 border-gray-300 cursor-not-allowed opacity-50'
                                  : 'bg-white border-purple-200 hover:border-purple-400 hover:shadow-md'
                              }`}
                            >
                              <div className="font-semibold text-gray-800">{product.name}</div>
                              <div className="text-purple-600 font-bold mt-1">₹{product.price.toFixed(2)}</div>
                              <div className="text-xs text-gray-500 mt-1">Stock: {product.stock}</div>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Cart & Checkout */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-md p-6 sticky top-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Current Order</h2>
                
                {/* Customer Selection */}
                <div className="mb-4">
                  <div className="flex gap-2 mb-2">
                    <label className="text-sm font-medium text-gray-700 flex-1">
                      Customer <span className="text-red-500">*</span>
                    </label>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Search customer..."
                      value={customerSearch}
                      onChange={(e) => {
                        setCustomerSearch(e.target.value);
                        if (e.target.value) {
                          fetchCustomers(e.target.value);
                        }
                      }}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    />
                    <button
                      onClick={() => setShowCustomerModal(true)}
                      className="px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                      title="Add new customer"
                    >
                      <UserPlus className="w-5 h-5" />
                    </button>
                  </div>
                  
                  {customerSearch && customers.length > 0 && (
                    <div className="mt-2 border rounded-lg max-h-40 overflow-y-auto">
                      {customers.slice(0, 5).map(customer => (
                        <button
                          key={customer._id}
                          onClick={() => {
                            setSelectedCustomer(customer);
                            setCustomerName(customer.name);
                            setCustomerSearch('');
                          }}
                          className="w-full text-left px-3 py-2 hover:bg-gray-50 border-b last:border-b-0"
                        >
                          <div className="font-medium">{customer.name}</div>
                          {customer.phone && (
                            <div className="text-xs text-gray-500">{customer.phone}</div>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                  
                  {selectedCustomer && (
                    <div className="mt-2 p-2 bg-purple-50 rounded-lg flex justify-between items-center">
                      <div>
                        <div className="font-medium text-sm">{selectedCustomer.name}</div>
                        <div className="text-xs text-gray-600">
                          {selectedCustomer.totalPurchases} orders
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedCustomer(null);
                          setCustomerName('');
                        }}
                        className="text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {!selectedCustomer && (
                  <div className="mb-4">
                    <label className="text-sm font-medium text-gray-700">
                      Walk-in Customer Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Enter customer name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg mt-1 focus:ring-2 focus:ring-purple-500 'border-gray-300'`}
                    />
                    {/* {!customerName.trim() && (
                      <p className="text-red-600 text-xs mt-1">Customer name is required</p>
                    )} */}
                  </div>
                )}

                <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                  {cart.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">Cart is empty</p>
                  ) : (
                    cart.map(item => (
                      <div key={item._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <div className="font-medium text-gray-800">{item.name}</div>
                          <div className="text-sm text-gray-600">₹{item.price.toFixed(2)} each</div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => updateQuantity(item._id, -1)}
                            className="p-1 rounded-full hover:bg-gray-200"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-8 text-center font-medium">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item._id, 1)}
                            className="p-1 rounded-full hover:bg-gray-200"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => removeFromCart(item._id)}
                            className="p-1 rounded-full hover:bg-red-100 text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal:</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Tax (8%):</span>
                    <span>₹{tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xl font-bold text-gray-800 pt-2 border-t">
                    <span>Total:</span>
                    <span>₹{total.toFixed(2)}</span>
                  </div>
                </div>

                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full mt-4 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                >
                  <option value="cash">Cash</option>
                  <option value="card">Credit/Debit Card</option>
                  <option value="digital">Digital Wallet</option>
                </select>

                {paymentMethod === 'cash' && (
                  <div className="mt-4">
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Amount paid"
                      value={amountPaid}
                      onChange={(e) => setAmountPaid(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    />
                    {amountPaid && parseFloat(amountPaid) >= total && (
                      <div className="mt-2 text-sm">
                        <span className="text-gray-600">Change: </span>
                        <span className="font-bold text-green-600">₹{change.toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                )}

                <button
                  onClick={completeSale}
                  disabled={cart.length === 0 || (!selectedCustomer && !customerName.trim())}
                  className="w-full mt-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all shadow-md flex items-center justify-center gap-2"
                  title={!selectedCustomer && !customerName.trim() ? "Please enter a customer name" : ""}
                >
                  <ShoppingCart className="w-5 h-5" />
                  Complete Sale & Print
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Customers Tab */}
        {activeTab === 'customers' && (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Customer Management</h2>
              <button
                onClick={() => setShowCustomerModal(true)}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2"
              >
                <UserPlus className="w-5 h-5" />
                Add Customer
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Orders</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Spent</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {customers.map(customer => (
                    <tr key={customer._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                        {customer.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                        {customer.email || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                        {customer.phone || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                        {customer.totalPurchases}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-900 font-semibold">
                        ₹{customer.totalSpent.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Inventory Tab */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            {lowStockItems.length > 0 && (
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
                <div className="flex items-center">
                  <Package className="w-5 h-5 text-yellow-600 mr-2" />
                  <h3 className="font-semibold text-yellow-800">Low Stock Alert</h3>
                </div>
                <p className="text-yellow-700 mt-1">
                  {lowStockItems.length} item(s) are running low on stock
                </p>
              </div>
            )}

            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="p-6 border-b flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">Inventory Management</h2>
                <button
                  onClick={() => setShowProductModal(true)}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Add New Product
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {products.map(product => (
                      <tr key={product._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                          {product.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                          {product.category}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                          ₹{product.price.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                          {product.stock}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {product.stock === 0 ? (
                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                              Out of Stock
                            </span>
                          ) : product.stock <= product.lowStockAlert ? (
                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                              Low Stock
                            </span>
                          ) : (
                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                              In Stock
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Today&apos;s Revenue</p>
                    <p className="text-3xl font-bold text-gray-800 mt-1">
                      ₹{todayRevenue.toFixed(2)}
                    </p>
                  </div>
                  <DollarSign className="w-12 h-12 text-green-500" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Total Sales</p>
                    <p className="text-3xl font-bold text-gray-800 mt-1">{sales.length}</p>
                  </div>
                  <ShoppingCart className="w-12 h-12 text-blue-500" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Avg Order Value</p>
                    <p className="text-3xl font-bold text-gray-800 mt-1">
                      ₹{avgOrderValue.toFixed(2)}
                    </p>
                  </div>
                  <TrendingUp className="w-12 h-12 text-purple-500" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="p-6 border-b">
                <h2 className="text-2xl font-bold text-gray-800">Recent Sales</h2>
              </div>
              <div className="overflow-x-auto">
                {sales.length === 0 ? (
                  <p className="text-gray-500 text-center py-12">No sales yet</p>
                ) : (
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Receipt #</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Items</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {sales.slice(0, 20).map(sale => (
                        <tr key={sale._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-600">
                            {sale.receiptNumber}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {new Date(sale.createdAt).toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {sale.customerName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {sale.items.reduce((sum, item) => sum + item.quantity, 0)} items
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 capitalize">
                            {sale.paymentMethod}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                            ₹{sale.total.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Customer Modal */}
      {showCustomerModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Add New Customer</h3>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Name *"
                value={newCustomer.name}
                onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              />
              <input
                type="email"
                placeholder="Email"
                value={newCustomer.email}
                onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              />
              <input
                type="tel"
                placeholder="Phone"
                value={newCustomer.phone}
                onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              />
              <input
                type="text"
                placeholder="Address"
                value={newCustomer.address}
                onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              />
              <div className="flex gap-2">
                <button
                  onClick={createCustomer}
                  className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  Create
                </button>
                <button
                  onClick={() => {
                    setShowCustomerModal(false);
                    setNewCustomer({ name: '', email: '', phone: '', address: '' });
                  }}
                  className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">Add New Product</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Product Name *</label>
                <input
                  type="text"
                  placeholder="Enter product name"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Category *</label>
                <div className="flex gap-2 mt-1">
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Select or create category</option>
                    {Object.keys(categoryBreakdown).map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
                {newProduct.category && !Object.keys(categoryBreakdown).includes(newProduct.category) && (
                  <p className="text-xs text-blue-600 mt-1">✓ New category: "{newProduct.category}" will be created</p>
                )}
                {!newProduct.category && (
                  <p className="text-xs text-gray-500 mt-1">Or type a new category name in the dropdown</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 text-xs">Or enter new category</label>
                <input
                  type="text"
                  placeholder="Enter new category..."
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 mt-1"
                  list="categories"
                />
                <datalist id="categories">
                  {Object.keys(categoryBreakdown).map(category => (
                    <option key={category} value={category} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Price *</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="e.g., 2.50"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Stock Quantity *</label>
                <input
                  type="number"
                  placeholder="e.g., 100"
                  value={newProduct.stock}
                  onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Low Stock Alert Level *</label>
                <input
                  type="number"
                  placeholder="e.g., 20"
                  value={newProduct.lowStockAlert}
                  onChange={(e) => setNewProduct({ ...newProduct, lowStockAlert: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 mt-1"
                />
              </div>
              <div className="flex gap-2 mt-6">
                <button
                  onClick={createProduct}
                  className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  Add Product
                </button>
                <button
                  onClick={() => {
                    setShowProductModal(false);
                    setNewProduct({ name: '', price: '', category: '', stock: '', lowStockAlert: '' });
                  }}
                  className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
