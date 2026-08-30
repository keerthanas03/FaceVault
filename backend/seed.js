import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Customer from './models/Customer.js';
import Employee from './models/Employee.js';
import Issue from './models/Issue.js';
import Notification from './models/Notification.js';

dotenv.config();

const customers = [
    {
        account_no: '10001',
        name: 'John Doe',
        segment: 'VIP',
        last_visit: '2 hours ago',
        status: 'In Branch',
        branch: 'Downtown'
    },
    {
        account_no: '10002',
        name: 'Jane Smith',
        segment: 'HNW',
        last_visit: '1 day ago',
        status: 'Follow-up',
        branch: 'Downtown'
    },
    {
        account_no: '10003',
        name: 'Robert Johnson',
        segment: 'Regular',
        last_visit: '3 days ago',
        status: 'Closed',
        branch: 'Uptown'
    },
    {
        account_no: '10004',
        name: 'Emily Davis',
        segment: 'Irritated',
        last_visit: 'Just now',
        status: 'Escalated',
        branch: 'Downtown'
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/facevault');
        console.log('Connected to MongoDB for seeding...');

        await Customer.deleteMany({});
        await Customer.insertMany(customers);
        console.log('Customers seeded!');

        // Add a default employee
        await Employee.deleteMany({});
        await Employee.create({
            name: 'Admin Manager',
            email: 'admin@facevault.com',
            password: 'adminpassword123',
            role: 'Manager',
            branch: 'Downtown',
            employeeId: 'ADM001'
        });
        console.log('Default employee seeded! (admin@facevault.com / adminpassword123)');

        await mongoose.connection.close();
        console.log('Seeding completed and connection closed.');
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDB();
