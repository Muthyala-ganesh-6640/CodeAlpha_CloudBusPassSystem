require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Bus = require('../models/Bus');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected for seeding...');
};

const users = [
  {
    name: 'Admin User',
    email: 'admin@cloudpass.io',
    password: 'Admin@123',
    phone: '9999999999',
    role: 'admin',
    age: 30,
    address: 'CloudPass HQ, Bangalore',
  },
  {
    name: 'Rahul Sharma',
    email: 'rahul@example.com',
    password: 'User@123',
    phone: '9876543210',
    role: 'user',
    age: 28,
    address: 'Mumbai, Maharashtra',
  },
  {
    name: 'Priya Patel',
    email: 'priya@example.com',
    password: 'User@123',
    phone: '9876543211',
    role: 'user',
    age: 25,
    address: 'Pune, Maharashtra',
  },
];

const buses = [
  {
    busNumber: 'KA01AB1234',
    busName: 'Bangalore Express',
    busType: 'Volvo',
    source: 'Bangalore',
    destination: 'Mumbai',
    totalSeats: 40,
    availableSeats: 35,
    fare: 850,
    distance: 984,
    duration: '14h 30m',
    schedule: [
      { departureTime: '06:00', arrivalTime: '20:30', days: ['Mon', 'Wed', 'Fri', 'Sun'] },
      { departureTime: '20:00', arrivalTime: '10:30', days: ['Tue', 'Thu', 'Sat'] },
    ],
    amenities: ['WiFi', 'Charging Port', 'AC', 'Water Bottle', 'Blanket'],
    operator: 'Karnataka SRTC',
    rating: 4.5,
  },
  {
    busNumber: 'MH02CD5678',
    busName: 'Mumbai Rajdhani',
    busType: 'AC',
    source: 'Mumbai',
    destination: 'Pune',
    totalSeats: 45,
    availableSeats: 30,
    fare: 350,
    distance: 148,
    duration: '3h 30m',
    schedule: [
      { departureTime: '07:00', arrivalTime: '10:30', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
      { departureTime: '14:00', arrivalTime: '17:30', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
      { departureTime: '21:00', arrivalTime: '00:30', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
    ],
    amenities: ['AC', 'Charging Port', 'Water Bottle'],
    operator: 'Maharashtra MSRTC',
    rating: 4.2,
  },
  {
    busNumber: 'TN03EF9012',
    busName: 'Chennai Superfast',
    busType: 'Sleeper',
    source: 'Chennai',
    destination: 'Bangalore',
    totalSeats: 36,
    availableSeats: 20,
    fare: 650,
    distance: 346,
    duration: '6h 00m',
    schedule: [
      { departureTime: '22:00', arrivalTime: '04:00', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
    ],
    amenities: ['AC', 'Blanket', 'Water Bottle', 'Snacks'],
    operator: 'Tamil Nadu TNSTC',
    rating: 4.3,
  },
  {
    busNumber: 'DL04GH3456',
    busName: 'Delhi Duronto',
    busType: 'Volvo',
    source: 'Delhi',
    destination: 'Jaipur',
    totalSeats: 40,
    availableSeats: 25,
    fare: 450,
    distance: 281,
    duration: '5h 30m',
    schedule: [
      { departureTime: '06:00', arrivalTime: '11:30', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
      { departureTime: '15:00', arrivalTime: '20:30', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
    ],
    amenities: ['WiFi', 'AC', 'Charging Port', 'Entertainment'],
    operator: 'DTC Premium',
    rating: 4.6,
  },
  {
    busNumber: 'GJ05IJ7890',
    busName: 'Gujarat Garuda',
    busType: 'Semi-Sleeper',
    source: 'Ahmedabad',
    destination: 'Mumbai',
    totalSeats: 42,
    availableSeats: 38,
    fare: 600,
    distance: 524,
    duration: '8h 00m',
    schedule: [
      { departureTime: '08:00', arrivalTime: '16:00', days: ['Mon', 'Wed', 'Fri'] },
      { departureTime: '20:00', arrivalTime: '04:00', days: ['Tue', 'Thu', 'Sat', 'Sun'] },
    ],
    amenities: ['AC', 'Water Bottle', 'Charging Port'],
    operator: 'GSRTC',
    rating: 4.1,
  },
  {
    busNumber: 'AP06KL2345',
    busName: 'Hyderabad Express',
    busType: 'AC',
    source: 'Hyderabad',
    destination: 'Bangalore',
    totalSeats: 45,
    availableSeats: 15,
    fare: 700,
    distance: 570,
    duration: '9h 00m',
    schedule: [
      { departureTime: '07:30', arrivalTime: '16:30', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
      { departureTime: '21:30', arrivalTime: '06:30', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
    ],
    amenities: ['WiFi', 'AC', 'Charging Port', 'Snacks', 'Water Bottle'],
    operator: 'TSRTC',
    rating: 4.4,
  },
  {
    busNumber: 'KL07MN6789',
    busName: 'Kerala Cruise',
    busType: 'Volvo',
    source: 'Kochi',
    destination: 'Bangalore',
    totalSeats: 40,
    availableSeats: 22,
    fare: 900,
    distance: 600,
    duration: '10h 30m',
    schedule: [
      { departureTime: '19:00', arrivalTime: '05:30', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
    ],
    amenities: ['WiFi', 'AC', 'Blanket', 'Water Bottle', 'Entertainment'],
    operator: 'KSRTC',
    rating: 4.7,
  },
  {
    busNumber: 'RJ08OP0123',
    busName: 'Rajasthan Royal',
    busType: 'Non-AC',
    source: 'Jaipur',
    destination: 'Delhi',
    totalSeats: 50,
    availableSeats: 45,
    fare: 280,
    distance: 281,
    duration: '5h 00m',
    schedule: [
      { departureTime: '05:00', arrivalTime: '10:00', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
      { departureTime: '12:00', arrivalTime: '17:00', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
      { departureTime: '18:00', arrivalTime: '23:00', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
    ],
    amenities: ['Water Bottle'],
    operator: 'RSRTC',
    rating: 3.8,
  },
];

const seedDB = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Bus.deleteMany({});
    console.log('Cleared existing data...');

    // Seed users
    const createdUsers = await User.create(users);
    console.log(`✅ Created ${createdUsers.length} users`);
    console.log('   Admin: admin@cloudpass.io / Admin@123');
    console.log('   User:  rahul@example.com / User@123');

    // Seed buses
    const createdBuses = await Bus.create(buses);
    console.log(`✅ Created ${createdBuses.length} buses`);

    console.log('\n🎉 Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
};

seedDB();
