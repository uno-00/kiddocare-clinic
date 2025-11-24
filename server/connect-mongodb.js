// MongoDB Connection Test Script
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/clinic-system';

console.log('🔌 Attempting to connect to MongoDB...');
console.log(`📍 Connection String: ${MONGODB_URI.replace(/\/\/.*@/, '//***:***@')}`); // Hide credentials

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Successfully connected to MongoDB!');
    console.log('📊 Database:', mongoose.connection.name);
    console.log('🌐 Host:', mongoose.connection.host);
    mongoose.connection.close();
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ MongoDB connection failed!');
    console.error('Error:', error.message);
    console.log('\n💡 Troubleshooting:');
    console.log('1. Check your .env file in the server directory');
    console.log('2. Verify your MongoDB connection string is correct');
    console.log('3. Ensure MongoDB Atlas network access allows your IP');
    console.log('4. Check your username and password');
    process.exit(1);
  });

