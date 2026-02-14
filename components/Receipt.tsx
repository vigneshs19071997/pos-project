import React from 'react';

interface ReceiptItem {
  productName: string;
  quantity: number;
  price: number;
  total: number;
}

interface ReceiptProps {
  receiptNumber: string;
  customerName: string;
  items: ReceiptItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: string;
  amountPaid?: number;
  change?: number;
  date: Date;
}

const Receipt = React.forwardRef<HTMLDivElement, ReceiptProps>((props, ref) => {
  const {
    receiptNumber,
    customerName,
    items,
    subtotal,
    tax,
    total,
    paymentMethod,
    amountPaid,
    change,
    date,
  } = props;

  return (
    <div ref={ref} className="p-8 max-w-sm mx-auto bg-white" style={{ fontFamily: 'monospace' }}>
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold mb-2">RESTAURANT NAME</h1>
        <p className="text-sm">123 Main Street</p>
        <p className="text-sm">City, State 12345</p>
        <p className="text-sm">Tel: (555) 123-4567</p>
      </div>

      {/* Divider */}
      <div className="border-t-2 border-dashed border-gray-400 my-4"></div>

      {/* Receipt Info */}
      <div className="mb-4 text-sm">
        <div className="flex justify-between mb-1">
          <span>Receipt #:</span>
          <span className="font-bold">{receiptNumber}</span>
        </div>
        <div className="flex justify-between mb-1">
          <span>Date:</span>
          <span>{new Date(date).toLocaleString()}</span>
        </div>
        <div className="flex justify-between mb-1">
          <span>Customer:</span>
          <span>{customerName}</span>
        </div>
        <div className="flex justify-between">
          <span>Payment:</span>
          <span className="uppercase">{paymentMethod}</span>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t-2 border-dashed border-gray-400 my-4"></div>

      {/* Items */}
      <div className="mb-4">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-300">
              <th className="text-left py-2">Item</th>
              <th className="text-center py-2">Qty</th>
              <th className="text-right py-2">Price</th>
              <th className="text-right py-2">Total</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={index} className="border-b border-gray-200">
                <td className="py-2">{item.productName}</td>
                <td className="text-center py-2">{item.quantity}</td>
                <td className="text-right py-2">${item.price.toFixed(2)}</td>
                <td className="text-right py-2">${item.total.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Divider */}
      <div className="border-t-2 border-dashed border-gray-400 my-4"></div>

      {/* Totals */}
      <div className="mb-4 text-sm">
        <div className="flex justify-between mb-2">
          <span>Subtotal:</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between mb-2">
          <span>Tax (8%):</span>
          <span>${tax.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-lg font-bold border-t-2 border-gray-400 pt-2">
          <span>TOTAL:</span>
          <span>${total.toFixed(2)}</span>
        </div>
      </div>

      {/* Payment Details */}
      {amountPaid && (
        <div className="mb-4 text-sm">
          <div className="flex justify-between mb-1">
            <span>Amount Paid:</span>
            <span>${amountPaid.toFixed(2)}</span>
          </div>
          {change !== undefined && change > 0 && (
            <div className="flex justify-between font-bold">
              <span>Change:</span>
              <span>${change.toFixed(2)}</span>
            </div>
          )}
        </div>
      )}

      {/* Divider */}
      <div className="border-t-2 border-dashed border-gray-400 my-4"></div>

      {/* Footer */}
      <div className="text-center text-sm">
        <p className="mb-2">Thank you for your visit!</p>
        <p className="text-xs">Please come again</p>
      </div>
    </div>
  );
});

Receipt.displayName = 'Receipt';

export default Receipt;
