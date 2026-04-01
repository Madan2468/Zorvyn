import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { User, Role } from './src/models/User';
import { Record, RecordType } from './src/models/Record';
import connectDB from './src/config/db';

const seedData = async () => {
  try {
    await connectDB();

    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Record.deleteMany({});

    console.log('Seeding users...');
    const hashedAdminPass = await bcrypt.hash('admin123', 12);
    const hashedAnalystPass = await bcrypt.hash('analyst123', 12);
    const hashedViewerPass = await bcrypt.hash('viewer123', 12);

    const admin = await User.create({
      email: 'admin@example.com',
      passwordHash: hashedAdminPass,
      role: Role.ADMIN,
    });

    const analyst = await User.create({
      email: 'analyst@example.com',
      passwordHash: hashedAnalystPass,
      role: Role.ANALYST,
    });

    const viewer = await User.create({
      email: 'viewer@example.com',
      passwordHash: hashedViewerPass,
      role: Role.VIEWER,
    });

    console.log('Seeding records...');
    const records = [
      { amount: 5000, type: RecordType.INCOME, category: 'Salary', date: new Date('2026-03-01'), notes: 'March Salary', createdBy: admin._id },
      { amount: 1200, type: RecordType.EXPENSE, category: 'Rent', date: new Date('2026-03-02'), notes: 'Office Rent', createdBy: admin._id },
      { amount: 300, type: RecordType.EXPENSE, category: 'Utilities', date: new Date('2026-03-05'), notes: 'Electric Bill', createdBy: admin._id },
      { amount: 800, type: RecordType.INCOME, category: 'Freelance', date: new Date('2026-03-10'), notes: 'Side project', createdBy: admin._id },
      { amount: 100, type: RecordType.EXPENSE, category: 'Software', date: new Date('2026-03-12'), notes: 'GitHub and AWS', createdBy: admin._id },
    ];

    await Record.insertMany(records);

    console.log('Database seeded successfully!');
    console.log('Users created:');
    console.log(`- Admin: admin@example.com / admin123`);
    console.log(`- Analyst: analyst@example.com / analyst123`);
    console.log(`- Viewer: viewer@example.com / viewer123`);

    process.exit(0);
  } catch (error) {
    console.error('Data seeding failed:', error);
    process.exit(1);
  }
};

seedData();
