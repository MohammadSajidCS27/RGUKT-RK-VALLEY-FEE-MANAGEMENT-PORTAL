const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const { sequelize, User, Student, Fee, Scholarship, Payment, Query } = require('../models');

const seed = async () => {
  try {
    // Auto-create database if needed
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    });
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\``);
    await conn.end();

    await sequelize.authenticate();
    console.log('✅ Database connected.');

    // Sync database (force recreate tables)
    await sequelize.sync({ force: true });
    console.log('✅ Tables created.');

    const salt = await bcrypt.genSalt(12);

    // Create Admin
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@university.com',
      password: await bcrypt.hash('admin123', salt),
      role: 'admin',
    });
    console.log('👤 Admin created.');

    // Create Scholarship Officer
    const scholarUser = await User.create({
      name: 'Scholarship Officer',
      email: 'scholar@university.com',
      password: await bcrypt.hash('scholar123', salt),
      role: 'scholarship_officer',
    });
    console.log('👤 Scholarship Officer created.');

    // Create Finance Officer
    const financeUser = await User.create({
      name: 'Finance Officer',
      email: 'finance@university.com',
      password: await bcrypt.hash('finance123', salt),
      role: 'finance_officer',
    });
    console.log('👤 Finance Officer created.');

    // Create Student Users
    const student1User = await User.create({
      name: 'John Doe',
      email: 'john@university.com',
      password: await bcrypt.hash('student123', salt),
      role: 'student',
    });

    const student2User = await User.create({
      name: 'Jane Smith',
      email: 'jane@university.com',
      password: await bcrypt.hash('student123', salt),
      role: 'student',
    });

    const student3User = await User.create({
      name: 'Rahul Kumar',
      email: 'rahul@university.com',
      password: await bcrypt.hash('student123', salt),
      role: 'student',
    });
    console.log('👤 Students created.');

    // Create Student records
    const student1 = await Student.create({ user_id: student1User.id, course: 'B.Tech CSE', year: 2 });
    const student2 = await Student.create({ user_id: student2User.id, course: 'B.Tech ECE', year: 3 });
    const student3 = await Student.create({ user_id: student3User.id, course: 'B.Tech ME', year: 1 });
    console.log('🎓 Student records created.');

    // Create Fee records
    await Fee.create({
      student_id: student1.id,
      year: 1,
      tuition_fee: 50500,
      working_days: 200,
      hostel_fee: 22000,
      total_fee: 72500,
      paid_amount: 30000,
      due_amount: 32500,
    });

    await Fee.create({
      student_id: student2.id,
      year: 1,
      tuition_fee: 50500,
      working_days: 180,
      hostel_fee: 19800,
      total_fee: 70300,
      paid_amount: 50000,
      due_amount: 15300,
    });

    await Fee.create({
      student_id: student3.id,
      year: 1,
      tuition_fee: 50500,
      working_days: 150,
      hostel_fee: 16500,
      total_fee: 67000,
      paid_amount: 0,
      due_amount: 62000,
    });
    console.log('💰 Fee records created.');

    // Create Scholarship records
    await Scholarship.create({ student_id: student1.id, scholarship_amount: 10000 });
    await Scholarship.create({ student_id: student2.id, scholarship_amount: 5000 });
    await Scholarship.create({ student_id: student3.id, scholarship_amount: 5000 });
    console.log('🎖️ Scholarship records created.');

    // Create Payment records
    await Payment.create({ student_id: student1.id, year: 1, amount_paid: 20000, payment_date: new Date('2026-01-15') });
    await Payment.create({ student_id: student1.id, year: 1, amount_paid: 10000, payment_date: new Date('2026-03-01') });
    await Payment.create({ student_id: student2.id, year: 1, amount_paid: 30000, payment_date: new Date('2026-02-01') });
    await Payment.create({ student_id: student2.id, year: 1, amount_paid: 20000, payment_date: new Date('2026-03-15') });
    console.log('💳 Payment records created.');

    // Create Query records
    await Query.create({
      user_id: student1User.id,
      message: 'I want to know the due date for the next fee installment.',
      reply: 'The due date for the next installment is April 30, 2026.',
      status: 'answered',
    });

    await Query.create({
      user_id: student2User.id,
      message: 'Can I get a fee receipt for the last payment?',
      reply: null,
      status: 'pending',
    });

    await Query.create({
      user_id: student3User.id,
      message: 'How do I apply for a merit scholarship?',
      reply: null,
      status: 'pending',
    });
    console.log('❓ Query records created.');

    console.log('\n🎉 Seeding complete! Sample credentials:');
    console.log('─'.repeat(50));
    console.log('Admin:              admin@university.com / admin123');
    console.log('Student (John):     john@university.com / student123');
    console.log('Student (Jane):     jane@university.com / student123');
    console.log('Student (Rahul):    rahul@university.com / student123');
    console.log('Scholarship Officer: scholar@university.com / scholar123');
    console.log('Finance Officer:    finance@university.com / finance123');
    console.log('─'.repeat(50));

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seed();
