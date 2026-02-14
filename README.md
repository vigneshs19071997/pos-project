# Restaurant POS System - Full Stack

A comprehensive Point of Sale system built with **Next.js 14**, **TypeScript**, **MongoDB**, and **Tailwind CSS** with complete backend functionality, customer management, and receipt printing.

## 🚀 Features

### 💳 Point of Sale
- **Visual Menu** - Organized by categories with real-time stock levels
- **Shopping Cart** - Add, remove, and adjust quantities
- **Customer Selection** - Search and select existing customers or add walk-ins
- **Multiple Payment Methods** - Cash (with change calculation), Card, Digital Wallet
- **Real-time Calculations** - Automatic subtotal, tax (8%), and total calculation
- **Receipt Printing** - Auto-print receipts after sale completion

### 👥 Customer Management
- **Customer Database** - Store customer information (name, email, phone, address)
- **Customer Search** - Quick search by name, email, or phone
- **Purchase History** - Track total purchases and spending per customer
- **Customer Analytics** - View customer lifetime value and visit frequency

### 📦 Inventory Management
- **Real-time Stock Tracking** - Automatic stock updates after each sale
- **Low Stock Alerts** - Visual warnings for items running low
- **Out-of-Stock Prevention** - Cannot sell items with zero stock
- **Multi-category Support** - Organize products by category

### 📊 Analytics & Reporting
- **Today's Revenue** - Track daily sales performance
- **Total Sales Count** - Monitor number of transactions
- **Average Order Value** - Calculate AOV across all sales
- **Sales History** - View detailed transaction logs with receipt numbers
- **Customer Analytics** - Track customer spending patterns

### 🧾 Receipt System
- **Unique Receipt Numbers** - Auto-generated receipt IDs (RCP + date + random)
- **Professional Receipt Design** - Clean, printable receipt format
- **Detailed Itemization** - Show all items, quantities, and prices
- **Payment Details** - Include payment method, amount paid, and change

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, MongoDB with Mongoose
- **Printing**: react-to-print
- **Icons**: Lucide React

## 📋 Prerequisites

- **Node.js** 18.17 or later
- **MongoDB** - Local installation or MongoDB Atlas account
- **npm** or **yarn**

## 🔧 Installation

### 1. Clone or Extract the Project

```bash
cd restaurant-pos-fullstack
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

### 3. Setup MongoDB

**Option A: Local MongoDB**
```bash
# Install MongoDB locally
# Ubuntu/Debian:
sudo apt-get install mongodb

# macOS:
brew install mongodb-community

# Start MongoDB
mongod
```

**Option B: MongoDB Atlas (Cloud)**
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get your connection string

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
# For local MongoDB:
MONGODB_URI=mongodb://localhost:27017/restaurant-pos

# For MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/restaurant-pos?retryWrites=true&w=majority

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 5. Seed the Database

Populate your database with initial products:

```bash
node scripts/seed.js
```

This will create 20 sample products across categories:
- Coffee (6 items)
- Pastries (5 items)
- Food (5 items)
- Beverages (4 items)

### 6. Run the Development Server

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
restaurant-pos-fullstack/
├── app/
│   ├── api/                    # API Routes
│   │   ├── products/          # Product CRUD operations
│   │   ├── customers/         # Customer CRUD operations
│   │   └── sales/             # Sales and receipt management
│   ├── globals.css            # Global styles with Tailwind
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Main POS application
├── components/
│   └── Receipt.tsx            # Printable receipt component
├── lib/
│   └── mongodb.ts             # MongoDB connection utility
├── models/
│   ├── Customer.ts            # Customer schema & model
│   ├── Product.ts             # Product schema & model
│   └── Sale.ts                # Sale schema & model
├── scripts/
│   └── seed.js                # Database seeding script
├── .env.example               # Environment variables template
├── .gitignore
├── next.config.js
├── package.json
├── postcss.config.js
├── tailwind.config.js
└── tsconfig.json
```

## 🗄️ Database Schema

### Product Model
```typescript
{
  name: string
  price: number
  category: string
  stock: number
  lowStockAlert: number
  sku?: string
  description?: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}
```

### Customer Model
```typescript
{
  name: string
  email?: string
  phone?: string
  address?: string
  totalPurchases: number
  totalSpent: number
  lastVisit: Date
  createdAt: Date
  updatedAt: Date
}
```

### Sale Model
```typescript
{
  customerId?: ObjectId
  customerName: string
  items: [{
    productId: ObjectId
    productName: string
    quantity: number
    price: number
    total: number
  }]
  subtotal: number
  tax: number
  taxRate: number
  total: number
  paymentMethod: 'cash' | 'card' | 'digital'
  amountPaid?: number
  change?: number
  receiptNumber: string (unique)
  notes?: string
  createdAt: Date
  updatedAt: Date
}
```

## 🔌 API Endpoints

### Products
- `GET /api/products` - Get all active products
- `POST /api/products` - Create new product
- `PATCH /api/products` - Update product

### Customers
- `GET /api/customers` - Get all customers (supports search)
- `POST /api/customers` - Create new customer
- `PATCH /api/customers` - Update customer

### Sales
- `GET /api/sales` - Get all sales (supports date range and customer filters)
- `POST /api/sales` - Create new sale (auto-updates inventory and customer stats)
- `PUT /api/sales?receiptNumber=XXX` - Get sale by receipt number

## 🎨 Customization

### Change Tax Rate

Edit `app/page.tsx`:
```typescript
const tax = subtotal * 0.08; // Change to your tax rate
```

Also update `models/Sale.ts`:
```typescript
taxRate: {
  type: Number,
  default: 0.08, // Change default tax rate
}
```

### Add More Products

Edit `scripts/seed.js` and run:
```bash
node scripts/seed.js
```

Or add products through the UI (coming soon - admin panel)

### Customize Receipt Design

Edit `components/Receipt.tsx` to change:
- Restaurant name and address
- Receipt layout
- Font styles
- Logo (add image)

### Add New Payment Methods

Edit `models/Sale.ts`:
```typescript
paymentMethod: {
  type: String,
  enum: ['cash', 'card', 'digital', 'crypto'], // Add new methods
}
```

## 🖨️ Printing Setup

The system uses `react-to-print` for receipt printing. For best results:

1. **Browser Print Settings**:
   - Remove headers and footers
   - Set margins to minimum
   - Enable background graphics

2. **Thermal Printer** (Optional):
   - Connect a thermal receipt printer (58mm or 80mm)
   - Configure printer in your OS
   - Select the thermal printer when printing

3. **PDF Option**:
   - Use "Save as PDF" option in print dialog
   - Email or WhatsApp receipts to customers

## 🚀 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy

```bash
# Or use Vercel CLI
npm install -g vercel
vercel
```

### MongoDB Atlas Setup for Production

1. Create production database in MongoDB Atlas
2. Whitelist Vercel IP addresses (or use 0.0.0.0/0 for development)
3. Update connection string in Vercel environment variables

## 🔐 Security Considerations

For production deployment:

1. **Add Authentication** - Implement user login (NextAuth.js recommended)
2. **Secure API Routes** - Add middleware to protect API endpoints
3. **Environment Variables** - Never commit `.env.local` to version control
4. **Rate Limiting** - Add rate limiting to prevent abuse
5. **Input Validation** - Validate all user inputs on server-side
6. **HTTPS Only** - Ensure production uses HTTPS
7. **MongoDB Security** - Use strong passwords, enable IP whitelist

## 📈 Future Enhancements

Potential features to add:
- [ ] User authentication and roles (Admin, Cashier)
- [ ] Advanced reporting with charts (daily, weekly, monthly)
- [ ] Email receipts to customers
- [ ] Barcode/QR code scanning
- [ ] Multi-location support
- [ ] Table management for dine-in restaurants
- [ ] Kitchen display system integration
- [ ] Loyalty program and discounts
- [ ] Expense tracking
- [ ] Multi-currency support
- [ ] Export data to CSV/Excel

## 🐛 Troubleshooting

### MongoDB Connection Error
```
Error: Could not connect to MongoDB
```
**Solution**: Check MongoDB is running and connection string is correct

### Port 3000 Already in Use
```bash
# Change port
npm run dev -- -p 3001
```

### Products Not Loading
**Solution**: Run the seed script:
```bash
node scripts/seed.js
```

### Print Not Working
**Solution**: 
- Check browser print settings
- Try different browser (Chrome works best)
- Check printer is connected and configured

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 💬 Support

For issues and questions:
- Check the troubleshooting section
- Review the code comments
- Open an issue on GitHub

---

**Built with ❤️ using Next.js, MongoDB, and TypeScript**
