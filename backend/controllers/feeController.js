const { Fee, Student, User, Scholarship, Payment } = require('../models');
const { Op } = require('sequelize');

const getStudentFeeHistory = async (req, res) => {
  try {
    const student = await Student.findOne({ 
      where: { user_id: req.user.id }, 
      include: [{ model: User, as: 'user', attributes: ['name', 'email'] }] 
    });
    if (!student) return res.status(404).json({ message: 'Student record not found.' });
    const currentYear = student.year || 1;
    const existingFees = await Fee.findAll({ where: { student_id: student.id }, order: [['year', 'ASC']] });
    const payments = await Payment.findAll({ where: { student_id: student.id }, order: [['payment_date', 'ASC']] });
    const scholarship = await Scholarship.findOne({ where: { student_id: student.id } });
    const scholarshipAmount = scholarship ? parseFloat(scholarship.scholarship_amount) || 0 : 0;
    const scholarshipYear = scholarship ? (scholarship.year || 1) : null;

    const feeMap = {};
    existingFees.forEach(f => { feeMap[f.year] = f; });
    const paymentSumByYear = {};
    payments.forEach(p => {
      const yr = p.year || 1;
      paymentSumByYear[yr] = (paymentSumByYear[yr] || 0) + parseFloat(p.amount_paid) || 0;
    });

     const fees = [];
     let cumulativePaid = 0;
     let totalFee = 0;
     let totalDue = 0;

     const tuitionFee = 50500, hostelFee = 22000, defaultYearFee = tuitionFee + hostelFee;

     for (let year = 1; year <= currentYear; year++) {
       const existingFee = feeMap[year];
       const yearPayments = paymentSumByYear[year] || 0;
       cumulativePaid += yearPayments;

       let feeEntry;
       if (existingFee) {
         const yearTotalFee = parseFloat(existingFee.total_fee) || 0;
         const yearPaid = parseFloat(existingFee.paid_amount) || 0;
         const scholarshipForYear = (year === scholarshipYear) ? scholarshipAmount : 0;
         // Recalculate due_amount per-year with scholarship applied only to its year
         const yearDue = Math.max(0, yearTotalFee - yearPaid - scholarshipForYear);
         feeEntry = {
           id: existingFee.id,
           year,
           tuition_fee: existingFee.tuition_fee,
           hostel_fee: existingFee.hostel_fee,
           mess_fee: existingFee.mess_fee,
           total_fee: existingFee.total_fee,
           paid_amount: yearPayments, // Show only payments for this specific year
           due_amount: yearDue,
           working_days: existingFee.working_days,
           semester: existingFee.semester,
         };
         totalFee += yearTotalFee;
         totalDue += yearDue;
       } else {
         const totalYearFee = defaultYearFee;
         const scholarshipForYear = (year === scholarshipYear) ? scholarshipAmount : 0;
         const yearDue = Math.max(0, totalYearFee - yearPayments - scholarshipForYear);
         feeEntry = {
           id: null,
           year,
           tuition_fee: tuitionFee,
           hostel_fee: hostelFee,
           mess_fee: 0,
           total_fee: totalYearFee,
           paid_amount: yearPayments, // Show only payments for this specific year
           due_amount: yearDue,
           working_days: 200,
           semester: 'Semester ' + year,
         };
         totalFee += totalYearFee;
         totalDue += yearDue;
       }
       fees.push(feeEntry);
     }

    const totalPaid = cumulativePaid;

    res.json({
      student: {
        id: student.id,
        name: student.user.name,
        email: student.user.email,
        student_id: student.student_id,
        branch: student.branch,
        year: student.year
      },
      fees,
      payments,
      summary: { totalFee, totalPaid, totalDue, scholarshipAmount, currentYear: student.year }
    });
  } catch (error) {
    console.error('GetStudentFeeHistory error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const getStudentFee = async (req, res) => {
  try {
    const { studentId } = req.params;
    const fees = await Fee.findAll({ where: { student_id: studentId }, include: [{ model: Student, as: 'student', include: [{ model: User, as: 'user', attributes: ['name', 'email'] }] }], order: [['year', 'ASC']] });
    res.json({ fees });
  } catch (error) {
    console.error('GetStudentFee error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const getAllFees = async (req, res) => {
  try {
    const students = await Student.findAll({ 
      include: [{ model: User, as: 'user', attributes: ['name', 'email'] }, { model: Scholarship, as: 'scholarship' }] 
    });
    const feesData = await Promise.all(students.map(async (student) => {
      const allFees = await Fee.findAll({ where: { student_id: student.id }, order: [['year', 'ASC']] });
      const payments = await Payment.findAll({ where: { student_id: student.id }, order: [['year', 'ASC']] });
      const tuitionFee = 50500, hostelFee = 22000, defaultYearFee = tuitionFee + hostelFee;
      const scholarship = student.scholarship;
      const scholarshipAmount = scholarship ? parseFloat(scholarship.scholarship_amount) || 0 : 0;
      const scholarshipYear = scholarship ? (scholarship.year || 1) : null;

      const feeMap = {};
      allFees.forEach(f => { feeMap[f.year] = f; });
      const paidByYear = {};
      payments.forEach(p => { const yr = p.year || 1; paidByYear[yr] = (paidByYear[yr] || 0) + parseFloat(p.amount_paid) || 0; });

      let totalDue = 0, totalFee = 0, totalPaid = 0;
      for (let year = 1; year <= student.year; year++) {
        const fee = feeMap[year];
        const yearPaid = paidByYear[year] || 0;
        const yearTotalFee = fee ? parseFloat(fee.total_fee) : defaultYearFee;
        totalFee += yearTotalFee;
        totalPaid += yearPaid;
        const scholarshipForThisYear = (year === scholarshipYear) ? scholarshipAmount : 0;
        totalDue += Math.max(0, yearTotalFee - yearPaid - scholarshipForThisYear);
      }
      const latestFee = allFees.length > 0 ? allFees[allFees.length - 1] : null;
      return { 
        id: latestFee?.id || student.id, 
        student_id: student.id, 
        year: student.year, 
        total_fee: totalFee, 
        paid_amount: totalPaid, 
        scholarship_amount: scholarshipAmount, 
        total_due: totalDue, 
        due_amount: totalDue, 
        student: { user: student.user, id: student.id } 
      };
    }));
    res.json({ fees: feesData });
  } catch (error) {
    console.error('GetAllFees error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const generateFeeReport = async (req, res) => {
  try {
    const students = await Student.findAll({ 
      include: [{ model: User, as: 'user', attributes: ['name', 'email'] }] 
    });
    const reportData = await Promise.all(students.map(async (student) => {
      try {
        const allFees = await Fee.findAll({ where: { student_id: student.id }, order: [['year', 'ASC']] });
        const payments = await Payment.findAll({ where: { student_id: student.id }, order: [['year', 'ASC']] });
        const scholarship = await Scholarship.findOne({ where: { student_id: student.id } });
        const scholarshipAmount = scholarship ? parseFloat(scholarship.scholarship_amount) || 0 : 0;
        const scholarshipYear = scholarship ? (scholarship.year || 1) : null;
        const tuitionFee = 50500, hostelFee = 22000, defaultYearFee = tuitionFee + hostelFee;
        const feeMap = {};
        allFees.forEach(f => { feeMap[f.year] = f; });
        const paidByYear = {};
        payments.forEach(p => { const yr = p.year || 1; paidByYear[yr] = (paidByYear[yr] || 0) + parseFloat(p.amount_paid) || 0; });
        let totalFee = 0, totalPaid = 0, totalDue = 0;
        for (let year = 1; year <= student.year; year++) {
          const fee = feeMap[year];
          const yearPaid = paidByYear[year] || 0;
          const yearTotalFee = fee ? parseFloat(fee.total_fee) : defaultYearFee;
          totalFee += yearTotalFee;
          totalPaid += yearPaid;
          const scholarshipForThisYear = (year === scholarshipYear) ? scholarshipAmount : 0;
          totalDue += Math.max(0, yearTotalFee - yearPaid - scholarshipForThisYear);
        }
        return { 
          student_name: student.user.name, 
          student_id: student.student_id || 'N/A', 
          branch: student.branch || '', 
          current_year: student.year, 
          total_fee: totalFee, 
          total_paid: totalPaid, 
          scholarship_amount: scholarshipAmount, 
          total_due: totalDue, 
          status: totalDue <= 0 ? 'Paid' : 'Due' 
        };
      } catch (err) {
        console.error(`Error generating report for student ${student.id}:`, err);
        return { student_name: student.user?.name || 'Unknown', student_id: student.student_id || 'N/A', branch: student.branch || '', current_year: student.year || 1, total_fee: 0, total_paid: 0, total_due: 0, status: 'Error' };
      }
    }));
    res.json({ report: reportData, generated_at: new Date() });
  } catch (error) {
    console.error('GenerateFeeReport error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

module.exports = { getStudentFeeHistory, getStudentFee, getAllFees, generateFeeReport };