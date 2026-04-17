const { Student, User, Fee, Payment, Scholarship } = require('../models');
const bcrypt = require('bcryptjs');
const { sendEmail } = require('../utils/emailService');

const getAllStudents = async (req, res) => {
  try {
    const students = await Student.findAll({
      include: [
        { model: User, as: 'user', attributes: ['name', 'email'] },
        { model: Fee, as: 'fees' },
        { model: Payment, as: 'payments' },
        { model: Scholarship, as: 'scholarship' },
      ],
    });

    const studentsWithFees = students.map(student => {
      const fees = student.fees || [];
      const payments = student.payments || [];
      const scholarship = student.scholarship;
      const scholarshipAmount = scholarship ? parseFloat(scholarship.scholarship_amount) || 0 : 0;
      const scholarshipYear = scholarship ? (scholarship.year || 1) : null;

      // Build fee map by year
      const feeMap = {};
      fees.forEach(f => { feeMap[f.year] = f; });

      // Aggregate payments by year
      const paymentSumByYear = {};
      payments.forEach(p => {
        const yr = p.year || 1;
        paymentSumByYear[yr] = (paymentSumByYear[yr] || 0) + parseFloat(p.amount_paid) || 0;
      });

      let totalFee = 0;
      let totalPaid = 0;
      let totalDue = 0;
      let orphanPaymentsTotal = 0;

      for (let year = 1; year <= student.year; year++) {
        const fee = feeMap[year];
        const yearPayments = paymentSumByYear[year] || 0;

        if (fee) {
          const yearTotalFee = parseFloat(fee.total_fee) || 0;
          const yearPaid = parseFloat(fee.paid_amount) || 0;
          const scholarshipForYear = (year === scholarshipYear) ? scholarshipAmount : 0;
          const yearDue = Math.max(0, yearTotalFee - yearPaid - scholarshipForYear);
          totalDue += yearDue;
          totalFee += yearTotalFee;
          totalPaid += yearPaid;
        } else {
          orphanPaymentsTotal += yearPayments;
        }
      }

      totalDue = Math.max(0, totalDue - orphanPaymentsTotal);
      totalPaid += orphanPaymentsTotal;

      return {
        ...student.toJSON(),
        fee: {
          total_fee: totalFee,
          paid_amount: totalPaid,
          due_amount: totalDue,
        }
      };
    });

    res.json({ students: studentsWithFees });
  } catch (error) {
    console.error('GetAllStudents error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;
    const student = await Student.findByPk(id, {
      include: [
        { model: User, as: 'user', attributes: ['name', 'email'] },
        { model: Fee, as: 'fees' },
        { model: Payment, as: 'payments' },
        { model: Scholarship, as: 'scholarship' },
      ],
    });
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    res.json({ student });
  } catch (error) {
    console.error('GetStudentById error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const createStudent = async (req, res) => {
  try {
    const { name, email, password, student_id, course, branch, year } = req.body;
    
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'student',
    });

    const student = await Student.create({
      user_id: user.id,
      student_id: student_id || null,
      course: course || null,
      branch: branch || null,
      year: year || 1,
    });

    const welcomeEmailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #6C63FF;">Welcome to University Fee Management Portal!</h2>
        <p>Dear <strong>${name}</strong>,</p>
        <p>Your student account has been created successfully.</p>
        <div style="background: #f4f4f4; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <h3>Login Credentials:</h3>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Password:</strong> ${password}</p>
        </div>
        <p>Please login and change your password immediately.</p>
        <p>Best regards,<br/>University Administration</p>
      </div>
    `;
    
    await sendEmail(email, 'Welcome to University Fee Management Portal', welcomeEmailHtml).catch(err => console.log('Email send failed:', err.message));

    res.status(201).json({
      message: 'Student created successfully.',
      student: {
        id: student.id,
        user_id: user.id,
        name: user.name,
        email: user.email,
        student_id: student.student_id,
        course: student.course,
        branch: student.branch,
        year: student.year,
      },
    });
  } catch (error) {
    console.error('CreateStudent error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const student = await Student.findByPk(id);
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const user = await User.findByPk(student.user_id);

    await Fee.destroy({ where: { student_id: id } });
    await Payment.destroy({ where: { student_id: id } });
    await Scholarship.destroy({ where: { student_id: id } });

    await student.destroy();

    if (user) {
      await user.destroy();
    }

    res.json({ message: 'Student deleted successfully.' });
  } catch (error) {
    console.error('DeleteStudent error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, student_id, course, branch, year } = req.body;
    const student = await Student.findByPk(id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const user = await User.findByPk(student.user_id);
    if (user) {
      if (name) user.name = name;
      if (email) user.email = email;
      await user.save();
    }

    if (student_id) student.student_id = student_id;
    if (course) student.course = course;
    if (branch) student.branch = branch;
    if (year) student.year = year;
    await student.save();

    const updatedStudent = await Student.findByPk(id, {
      include: [{ model: User, as: 'user', attributes: ['name', 'email'] }],
    });

    res.json({ message: 'Student updated successfully.', student: updatedStudent });
  } catch (error) {
    console.error('UpdateStudent error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

module.exports = { getAllStudents, getStudentById, createStudent, deleteStudent, updateStudent };
