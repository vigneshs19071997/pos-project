import mongoose, { Document, Schema } from 'mongoose';

export interface ISaleItem {
  productId: mongoose.Types.ObjectId;
  productName: string;
  quantity: number;
  price: number;
  total: number;
}

export interface ISale extends Document {
  customerId?: mongoose.Types.ObjectId;
  customerName: string;
  items: ISaleItem[];
  subtotal: number;
  tax: number;
  taxRate: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'digital';
  amountPaid?: number;
  change?: number;
  receiptNumber: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SaleItemSchema = new Schema<ISaleItem>({
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  productName: {
    type: String,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  total: {
    type: Number,
    required: true,
    min: 0,
  },
});

const SaleSchema = new Schema<ISale>(
  {
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
    },
    customerName: {
      type: String,
      required: true,
      default: 'Walk-in',
    },
    items: {
      type: [SaleItemSchema],
      required: true,
      validate: {
        validator: (items: ISaleItem[]) => items.length > 0,
        message: 'At least one item is required',
      },
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    tax: {
      type: Number,
      required: true,
      min: 0,
    },
    taxRate: {
      type: Number,
      required: true,
      default: 0.08,
    },
    total: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'card', 'digital'],
      required: true,
    },
    amountPaid: {
      type: Number,
      min: 0,
    },
    change: {
      type: Number,
      min: 0,
      default: 0,
    },
    receiptNumber: {
      type: String,
      required: true,
      unique: true,
    },
    notes: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes
SaleSchema.index({ receiptNumber: 1 });
SaleSchema.index({ customerId: 1 });
SaleSchema.index({ createdAt: -1 });

export default mongoose.models.Sale || mongoose.model<ISale>('Sale', SaleSchema);
