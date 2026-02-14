import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Sale from '@/models/Sale';
import Product from '@/models/Product';
import Customer from '@/models/Customer';

// Generate unique receipt number
function generateReceiptNumber(): string {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `RCP${year}${month}${day}${random}`;
}

// GET all sales or filter by date
export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const searchParams = request.nextUrl.searchParams;
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const customerId = searchParams.get('customerId');
    
    let query: any = {};
    
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }
    
    if (customerId) {
      query.customerId = customerId;
    }
    
    const sales = await Sale.find(query)
      .populate('customerId', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(100);
      
    return NextResponse.json({ success: true, data: sales });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to fetch sales' },
      { status: 500 }
    );
  }
}

// POST create new sale
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const body = await request.json();
    
    // Generate receipt number
    const receiptNumber = generateReceiptNumber();
    
    // Create sale with receipt number
    const saleData = {
      ...body,
      receiptNumber,
    };
    
    const sale = await Sale.create(saleData);
    
    // Update product stock
    for (const item of body.items) {
      await Product.findByIdAndUpdate(
        item.productId,
        { $inc: { stock: -item.quantity } }
      );
    }
    
    // Update customer if exists
    if (body.customerId) {
      await Customer.findByIdAndUpdate(
        body.customerId,
        {
          $inc: {
            totalPurchases: 1,
            totalSpent: body.total,
          },
          lastVisit: new Date(),
        }
      );
    }
    
    return NextResponse.json({ success: true, data: sale }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create sale' },
      { status: 400 }
    );
  }
}

// GET single sale by receipt number
export async function PUT(request: NextRequest) {
  try {
    await dbConnect();
    const searchParams = request.nextUrl.searchParams;
    const receiptNumber = searchParams.get('receiptNumber');
    
    if (!receiptNumber) {
      return NextResponse.json(
        { success: false, error: 'Receipt number is required' },
        { status: 400 }
      );
    }
    
    const sale = await Sale.findOne({ receiptNumber }).populate('customerId', 'name email phone');
    
    if (!sale) {
      return NextResponse.json(
        { success: false, error: 'Sale not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true, data: sale });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to fetch sale' },
      { status: 500 }
    );
  }
}
