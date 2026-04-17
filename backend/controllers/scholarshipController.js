const { Scholarship, Student, User, Fee, Payment } = require('../models');
const { Op } = require('sequelize');

const getAllScholarships = async (req, res) => {
  try {
    // Get all students with their user info
    const students = await Student.findAll({
      include: [{ model: User, as: 'user', attributes: ['name', 'email'] }]
    });

    // Get all scholarships
    const scholarships = await Scholarship.findAll();
    const scholarshipMap = {};
    scholarships.forEach(s => { scholarshipMap[s.student_id] = s; });

    // Combine student data with scholarship info
    const result = students.map(student => {
      const scholarship = scholarshipMap[student.id];
      return {
        id: scholarship?.id || null,
        student_id: student.id,
        year: scholarship?.year || 1,
        scholarship_amount: scholarship?.scholarship_amount || 0,
        student: {
          id: student.id,
          user_id: student.user_id,
          student_id: student.student_id,
          course: student.course,
          branch: student.branch,
          year: student.year,
          user: student.user
        }
      };
    });

    res.json({ scholarships: result });
  } catch (error) {
    console.error('GetAllScholarships error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const updateScholarship = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { scholarship_amount, year } = req.body;
    const student = await Student.findByPk(studentId);
    if (!student) return res.status(404).json({ message: 'Student not found.' });
    let scholarship = await Scholarship.findOne({ where: { student_id: studentId } });
    if (!scholarship) { 
      scholarship = await Scholarship.create({ student_id: studentId, scholarship_amount, year: year || 1 }); 
    } else { 
      scholarship.scholarship_amount = scholarship_amount;
      if (year) scholarship.year = year;
      await scholarship.save(); 
    }
    
    // Remove any duplicate scholarships for this student (keep only the latest/current one)
    await Scholarship.destroy({ where: { student_id: studentId, id: { [Op.not]: scholarship.id } } });
    const payments = await Payment.findAll({ where: { student_id: studentId }, order: [['year', 'ASC']] });
    const allFees = await Fee.findAll({ where: { student_id: studentId }, order: [['year', 'ASC']] });
    const tuitionFee = 50500, hostelFee = 22000, defaultYearFee = tuitionFee + hostelFee;
    const newScholarshipAmount = parseFloat(scholarship_amount);
    const scholarshipYear = scholarship.year; // The year this scholarship applies to
    
    // Aggregate payments by year (in case they aren't reflected in fee records)
    const paidByYearFromPayments = {};
    payments.forEach(p => {
      const yr = p.year || 1;
      paidByYearFromPayments[yr] = (paidByYearFromPayments[yr] || 0) + parseFloat(p.amount_paid) || 0;
    });
    
    // Update fee for ALL existing years (1 to student.year)
    // Apply scholarship amount ONLY to the scholarshipYear, others get 0
    for (let year = 1; year <= student.year; year++) {
      const existingFee = allFees.find(f => f.year === year);
      if (existingFee) {
        const yearPaid = parseFloat(existingFee.paid_amount) || 0; // Use fee's paid_amount
        const yearTotalFee = parseFloat(existingFee.total_fee);
        const scholarshipForThisYear = (year === scholarshipYear) ? newScholarshipAmount : 0;
        existingFee.due_amount = Math.max(0, yearTotalFee - yearPaid - scholarshipForThisYear);
        await existingFee.save();
      }
    }
    const result = await Scholarship.findOne({ where: { student_id: studentId }, include: [{ model: Student, as: 'student', include: [{ model: User, as: 'user', attributes: ['name', 'email'] }, { model: Fee, as: 'fees' }] }] });
    res.json({ message: 'Scholarship updated successfully.', scholarship: result });
  } catch (error) {
    console.error('UpdateScholarship error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const getMyScholarship = async (req, res) => {
  try {
    const student = await Student.findOne({ where: { user_id: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student record not found.' });
    const scholarship = await Scholarship.findOne({ where: { student_id: student.id } });
    res.json({ scholarship: scholarship || { scholarship_amount: 0 } });
  } catch (error) {
    console.error('GetMyScholarship error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

module.exports = { getAllScholarships, updateScholarship, getMyScholarship };