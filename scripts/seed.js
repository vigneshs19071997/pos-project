// Run this script to populate your database with initial products
// Usage: node scripts/seed.js

const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/restaurant-pos';

const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  category: String,
  stock: Number,
  lowStockAlert: Number,
  isActive: Boolean,
});

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

const initialProducts = [
  // Coffee
  { name: 'Espresso', price: 3.50, category: 'Coffee', stock: 100, lowStockAlert: 20, isActive: true },
  { name: 'Cappuccino', price: 4.50, category: 'Coffee', stock: 100, lowStockAlert: 20, isActive: true },
  { name: 'Latte', price: 4.75, category: 'Coffee', stock: 100, lowStockAlert: 20, isActive: true },
  { name: 'Americano', price: 3.75, category: 'Coffee', stock: 100, lowStockAlert: 20, isActive: true },
  { name: 'Mocha', price: 5.00, category: 'Coffee', stock: 100, lowStockAlert: 20, isActive: true },
  { name: 'Flat White', price: 4.25, category: 'Coffee', stock: 100, lowStockAlert: 20, isActive: true },
  
  // Pastries
  { name: 'Croissant', price: 3.25, category: 'Pastries', stock: 50, lowStockAlert: 10, isActive: true },
  { name: 'Muffin', price: 3.00, category: 'Pastries', stock: 45, lowStockAlert: 10, isActive: true },
  { name: 'Bagel', price: 2.75, category: 'Pastries', stock: 40, lowStockAlert: 10, isActive: true },
  { name: 'Danish', price: 3.50, category: 'Pastries', stock: 35, lowStockAlert: 10, isActive: true },
  { name: 'Scone', price: 3.25, category: 'Pastries', stock: 30, lowStockAlert: 10, isActive: true },
  
  // Food
  { name: 'Caesar Salad', price: 8.50, category: 'Food', stock: 30, lowStockAlert: 5, isActive: true },
  { name: 'Club Sandwich', price: 9.50, category: 'Food', stock: 25, lowStockAlert: 5, isActive: true },
  { name: 'Soup of the Day', price: 6.50, category: 'Food', stock: 20, lowStockAlert: 5, isActive: true },
  { name: 'Chicken Wrap', price: 8.75, category: 'Food', stock: 25, lowStockAlert: 5, isActive: true },
  { name: 'Pasta Bowl', price: 10.50, category: 'Food', stock: 20, lowStockAlert: 5, isActive: true },
  
  // Beverages
  { name: 'Iced Tea', price: 3.00, category: 'Beverages', stock: 50, lowStockAlert: 15, isActive: true },
  { name: 'Fresh Juice', price: 4.50, category: 'Beverages', stock: 40, lowStockAlert: 10, isActive: true },
  { name: 'Smoothie', price: 5.50, category: 'Beverages', stock: 35, lowStockAlert: 10, isActive: true },
  { name: 'Bottled Water', price: 2.00, category: 'Beverages', stock: 100, lowStockAlert: 20, isActive: true },
];

async function seedDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing products
    await Product.deleteMany({});
    console.log('Cleared existing products');

    // Insert new products
    await Product.insertMany(initialProducts);
    console.log(`Inserted ${initialProducts.length} products`);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
