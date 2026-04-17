const { Payment, Student, User, Fee, Scholarship } = require('../models');
const { sendEmail } = require('../utils/emailService');
const PDFDocument = require('pdfkit');

const generateBillNumber = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `BILL-${year}${month}-${random}`;
};

const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.findAll({ include: [{ model: Student, as: 'student', include: [{ model: User, as: 'user', attributes: ['name', 'email'] }] }], order: [['payment_date', 'DESC']] });
    res.json({ payments });
  } catch (error) {
    console.error('GetAllPayments error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const getStudentsWithFees = async (req, res) => {
  try {
    const students = await Student.findAll({ 
      include: [{ model: User, as: 'user', attributes: ['name', 'email'] }, { model: Scholarship, as: 'scholarship' }] 
    });
    const studentsWithFees = await Promise.all(students.map(async (s) => {
      const allFees = await Fee.findAll({ where: { student_id: s.id }, order: [['year', 'ASC']] });
      const payments = await Payment.findAll({ where: { student_id: s.id }, order: [['year', 'ASC']] });
      const scholarship = await Scholarship.findOne({ where: { student_id: s.id } });
      const scholarshipAmount = scholarship ? parseFloat(scholarship.scholarship_amount) || 0 : 0;
      const scholarshipYear = scholarship ? (scholarship.year || 1) : null;
      const tuitionFee = 50500, hostelFee = 22000, defaultYearFee = tuitionFee + hostelFee;
      const paidByYear = {};
      payments.forEach(p => { const year = p.year || 1; paidByYear[year] = (paidByYear[year] || 0) + parseFloat(p.amount_paid) || 0; });
      let totalDue = 0, totalPaid = 0;
      for (let year = 1; year <= s.year; year++) {
        const fee = allFees.find(f => f.year === year);
        const yearPaid = paidByYear[year] || 0;
        const yearTotalFee = fee ? parseFloat(fee.total_fee) : defaultYearFee;
        totalPaid += yearPaid;
        const scholarshipForThisYear = (year === scholarshipYear) ? scholarshipAmount : 0;
        totalDue += Math.max(0, yearTotalFee - yearPaid - scholarshipForThisYear);
      }
      return { 
        id: s.id, 
        name: s.user.name, 
        email: s.user.email, 
        student_id: s.student_id, 
        branch: s.branch, 
        year: s.year, 
        current_due: totalDue, 
        current_paid: totalPaid, 
        scholarship_amount: scholarshipAmount, 
        current_year: s.year 
      };
    }));
    res.json({ students: studentsWithFees });
  } catch (error) {
    console.error('GetStudentsWithFees error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const getStudentFeeDetails = async (req, res) => {
  try {
    const { studentId } = req.params;
    const student = await Student.findByPk(studentId, { 
      include: [{ model: User, as: 'user', attributes: ['name', 'email'] }, { model: Fee, as: 'fees' }, { model: Scholarship, as: 'scholarship' }] 
    });
    if (!student) return res.status(404).json({ message: 'Student not found.' });
    const fees = student.fees || [];
    const scholarship = student.scholarship;
    const scholarshipAmount = scholarship ? parseFloat(scholarship.scholarship_amount) || 0 : 0;
    const scholarshipYear = scholarship ? (scholarship.year || 1) : null;
    const feesByYear = {};
    fees.forEach(f => { feesByYear[f.year] = f; });
    const yearFees = [];
    for (let year = 1; year <= student.year; year++) {
      const fee = feesByYear[year];
      const tuition = fee ? fee.tuition_fee : 50500;
      const hostel = fee ? fee.hostel_fee : 22000;
      const mess = fee ? fee.mess_fee : 0;
      const totalFee = fee ? parseFloat(fee.total_fee) : (tuition + hostel);
      const paid = fee ? parseFloat(fee.paid_amount) : 0;
      const scholarshipForYear = (year === scholarshipYear) ? scholarshipAmount : 0;
      const due = Math.max(0, totalFee - paid - scholarshipForYear);
      yearFees.push({ 
        year, 
        tuition_fee: tuition, 
        hostel_fee: hostel, 
        mess_fee: mess, 
        total_fee: totalFee, 
        paid_amount: paid, 
        due_amount: due 
      });
    }
    res.json({ student: { id: student.id, name: student.user.name, email: student.user.email, student_id: student.student_id, branch: student.branch, year: student.year }, fees: yearFees });
  } catch (error) {
    console.error('GetStudentFeeDetails error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const recordPayment = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { year, amount_paid } = req.body;
    const student = await Student.findByPk(studentId, { 
      include: [{ model: User, as: 'user', attributes: ['name', 'email'] }, { model: Fee, as: 'fees' }, { model: Scholarship, as: 'scholarship' }] 
    });
    if (!student) return res.status(404).json({ message: 'Student not found.' });
    if (!year || !amount_paid) return res.status(400).json({ message: 'Year and amount are required.' });
    const paymentYear = parseInt(year);
    const scholarship = student.scholarship;
    const scholarshipAmount = scholarship ? parseFloat(scholarship.scholarship_amount) || 0 : 0;
    const scholarshipYear = scholarship ? (scholarship.year || 1) : null;
    const scholarshipForThisYear = (paymentYear === scholarshipYear) ? scholarshipAmount : 0;

    let fees = student.fees || [];
    let feeRecord = fees.find(f => f.year === paymentYear);
    if (!feeRecord) {
      const tuitionFee = 50500, hostelFee = 22000, totalFee = tuitionFee + hostelFee;
      feeRecord = await Fee.create({ 
        student_id: studentId, 
        year: paymentYear, 
        tuition_fee: tuitionFee, 
        hostel_fee: hostelFee, 
        total_fee: totalFee, 
        paid_amount: 0, 
        due_amount: totalFee - scholarshipForThisYear, 
        working_days: 200 
      });
    }
    const totalFee = parseFloat(feeRecord.total_fee);
    const previousPaid = parseFloat(feeRecord.paid_amount);
    const amountPaid = parseFloat(amount_paid);
    let newPaidAmount = previousPaid + amountPaid;
    let excessAmount = 0;
    const maxPaid = totalFee - scholarshipForThisYear;
    if (newPaidAmount > maxPaid) { excessAmount = newPaidAmount - maxPaid; newPaidAmount = maxPaid; }
    const afterPaymentDue = Math.max(0, totalFee - newPaidAmount - scholarshipForThisYear);
    const billNumber = generateBillNumber();
    const payment = await Payment.create({ 
      student_id: studentId, 
      year: paymentYear, 
      amount_paid: amountPaid, 
      payment_date: new Date(), 
      bill_number: billNumber, 
      excess_amount: excessAmount 
    });
    feeRecord.paid_amount = newPaidAmount;
    feeRecord.due_amount = afterPaymentDue;
    await feeRecord.save();
    if (student.user && student.user.email) {
      await sendEmail(student.user.email, `Payment Received — Bill ${billNumber}`, `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;"><h2 style="color: #10B981;">Payment Received</h2><p>Dear <strong>${student.user.name}</strong>,</p><p>We have received your payment of <strong>₹${parseFloat(amount_paid).toLocaleString()}</strong> for Year ${year}.</p><p>Bill Number: ${billNumber}</p><p>Amount Paid: ₹${parseFloat(amount_paid).toLocaleString()}</p><p>Due After Payment: ₹${afterPaymentDue.toLocaleString()}</p></div>`).catch(err => console.log('Email send error:', err.message));
    }
    res.status(201).json({ message: 'Payment recorded successfully.', payment: { ...payment.toJSON(), bill_number: billNumber }, student_name: student.user.name });
  } catch (error) {
    console.error('RecordPayment error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

module.exports = { getAllPayments, recordPayment, getStudentsWithFees, getStudentFeeDetails };