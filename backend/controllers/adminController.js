const { Student, User, Fee, FeeSettings, Payment, Scholarship, Query } = require('../models');
const { sendEmail } = require('../utils/emailService');
const PDFDocument = require('pdfkit');

const generateFeePDF = (student, fees, scholarshipAmount, payments = []) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ 
        margin: 50,
        size: 'A4',
        info: {
          Title: 'Fee Statement',
          Author: 'RGUKT RK Valley - Fee Management'
        }
      });
      const chunks = [];
      
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', (err) => reject(err));
      
      // Header with University info
      doc.fontSize(18).fillColor('#AA0000').text('RAJIV GANDHI UNIVERSITY OF KNOWLEDGE TECHNOLOGIES', { align: 'center' });
      doc.fontSize(14).fillColor('#004466').text('RK VALLEY CAMPUS', { align: 'center' });
      doc.fontSize(10).fillColor('#666').text('(Established by the Govt. of Andhra Pradesh)', { align: 'center' });
      doc.fontSize(10).fillColor('#666').text('Recognized as per Section 2(f), 12(B) of UGC Act, 1956', { align: 'center' });
    
    doc.moveDown();
    doc.strokeColor('#f39c12').lineWidth(2).moveTo(50, doc.y()).lineTo(560, doc.y()).stroke();
    doc.moveDown(0.5);
    
    // Fee Statement Title
    doc.fontSize(14).fillColor('#1e3a8a').text('FEE STATEMENT', { align: 'center' });
    doc.moveDown(0.5);
    
    // Reference Number and Date
    const refNo = `RKV/FEE/${Date.now().toString().slice(-8)}`;
    doc.fontSize(10).fillColor('#666');
    doc.text(`Ref No: ${refNo}`, 50);
    doc.text(`Date: ${new Date().toLocaleDateString('en-IN')}`, 400, doc.y() - 10, { align: 'right' });
    doc.moveDown();
    
    // To Section
    doc.fontSize(11).fillColor('#333');
    doc.text('To,');
    doc.moveDown(0.3);
    doc.fontSize(12).fillColor('#000').text(student.user.name);
    doc.fontSize(10).fillColor('#666').text(student.user.email);
    if (student.course) doc.text(`Course: ${student.course}`);
    if (student.year) doc.text(`Year: ${student.year}`);
    doc.moveDown(2);
    
    // Fee Details Table Header
    const tableTop = doc.y();
    const colWidths = [50, 80, 80, 80, 80, 80];
    const rowHeight = 25;
    
    // Table header background
    doc.fillColor('#1e3a8a').rect(50, tableTop, 510, rowHeight).fill();
    doc.fillColor('#ffffff').fontSize(10);
    
    let xPos = 55;
    doc.text('Year', xPos, tableTop + 8); xPos += colWidths[0];
    doc.text('Tuition', xPos, tableTop + 8); xPos += colWidths[1];
    doc.text('Hostel', xPos, tableTop + 8); xPos += colWidths[2];
    doc.text('Total', xPos, tableTop + 8); xPos += colWidths[3];
    doc.text('Paid', xPos, tableTop + 8); xPos += colWidths[4];
    doc.text('Due', xPos, tableTop + 8);
    
    doc.moveDown();
    
    // Table rows
    let totalFee = 0;
    let totalPaid = 0;
    let rowIndex = 0;
    
    // Sort fees by year
    const sortedFees = [...fees].sort((a, b) => (a.year || 1) - (b.year || 1));
    
    for (const fee of sortedFees) {
      const tuition = parseFloat(fee.tuition_fee) || 0;
      const hostel = parseFloat(fee.hostel_fee) || 0;
      const feeTotal = tuition + hostel;
      const feePaid = parseFloat(fee.paid_amount) || 0;
      const due = Math.max(0, feeTotal - feePaid);
      
      totalFee += feeTotal;
      totalPaid += feePaid;
      
      const rowY = tableTop + rowHeight + (rowIndex * rowHeight);
      
      // Alternate row colors
      if (rowIndex % 2 === 0) {
        doc.fillColor('#f8f9fa').rect(50, rowY, 510, rowHeight).fill();
      }
      
      doc.fillColor('#333').fontSize(9);
      xPos = 55;
      doc.text(`Year ${fee.year || rowIndex + 1}`, xPos, rowY + 8); xPos += colWidths[0];
      doc.text(`₹${tuition.toLocaleString('en-IN')}`, xPos, rowY + 8); xPos += colWidths[1];
      doc.text(`₹${hostel.toLocaleString('en-IN')}`, xPos, rowY + 8); xPos += colWidths[2];
      doc.text(`₹${feeTotal.toLocaleString('en-IN')}`, xPos, rowY + 8); xPos += colWidths[3];
      doc.text(`₹${feePaid.toLocaleString('en-IN')}`, xPos, rowY + 8); xPos += colWidths[4];
      doc.fillColor(due > 0 ? '#c62828' : '#43a047').text(`₹${due.toLocaleString('en-IN')}`, xPos, rowY + 8);
      
      rowIndex++;
    }
    
    doc.moveDown(rowIndex + 1);
    
    // Summary Box
    const summaryY = doc.y();
    doc.fillColor('#e8f5e9').rect(50, summaryY, 510, 60).fill();
    doc.strokeColor('#4caf50').lineWidth(2).rect(50, summaryY, 510, 60).stroke();
    
    doc.fontSize(11).fillColor('#333').text('Total Fee', 60, summaryY + 10);
    doc.fontSize(12).fillColor('#000').text(`₹${totalFee.toLocaleString('en-IN')}`, 60, summaryY + 28);
    
    doc.fontSize(11).fillColor('#333').text('Amount Paid', 200, summaryY + 10);
    doc.fontSize(12).fillColor('#000').text(`₹${totalPaid.toLocaleString('en-IN')}`, 200, summaryY + 28);
    
    doc.fontSize(11).fillColor('#333').text('Scholarship', 350, summaryY + 10);
    doc.fontSize(12).fillColor('#000').text(`₹${scholarshipAmount.toLocaleString('en-IN')}`, 350, summaryY + 28);
    
    const totalDue = Math.max(0, totalFee - totalPaid - scholarshipAmount);
    doc.fontSize(11).fillColor(totalDue > 0 ? '#c62828' : '#43a047').text(totalDue > 0 ? 'Total Due' : 'Amount Refund', 60, summaryY + 45);
    doc.fontSize(14).fillColor(totalDue > 0 ? '#c62828' : '#43a047').text(`₹${totalDue.toLocaleString('en-IN')}`, 200, summaryY + 42);
    
    doc.moveDown(3);
    
    // Payment History Section
    if (payments && payments.length > 0) {
      doc.fontSize(12).fillColor('#1e3a8a').text('PAYMENT HISTORY');
      doc.moveDown(0.5);
      
      const payTableTop = doc.y();
      doc.fillColor('#1e3a8a').rect(50, payTableTop, 510, rowHeight).fill();
      doc.fillColor('#ffffff').fontSize(10);
      
      xPos = 55;
      doc.text('Date', xPos, payTableTop + 8); xPos += 120;
      doc.text('Year', xPos, payTableTop + 8); xPos += 80;
      doc.text('Amount', xPos, payTableTop + 8); xPos += 150;
      doc.text('Mode', xPos, payTableTop + 8);
      
      doc.moveDown();
      
      let payRowIndex = 0;
      const sortedPayments = [...payments].sort((a, b) => new Date(b.payment_date) - new Date(a.payment_date));
      
      for (const payment of sortedPayments.slice(0, 10)) { // Show last 10 payments
        const payRowY = payTableTop + rowHeight + (payRowIndex * rowHeight);
        
        if (payRowIndex % 2 === 0) {
          doc.fillColor('#f8f9fa').rect(50, payRowY, 510, rowHeight).fill();
        }
        
        doc.fillColor('#333').fontSize(9);
        xPos = 55;
        const payDate = new Date(payment.payment_date).toLocaleDateString('en-IN');
        doc.text(payDate, xPos, payRowY + 8); xPos += 120;
        doc.text(`Year ${payment.year || '-'}`, xPos, payRowY + 8); xPos += 80;
        doc.text(`₹${parseFloat(payment.amount_paid).toLocaleString('en-IN')}`, xPos, payRowY + 8);
        
        payRowIndex++;
        
        if (payRowIndex >= 10) break;
      }
      
      doc.moveDown(payRowIndex + 1);
    }
    
    // Footer
    doc.moveDown();
    doc.fontSize(9).fillColor('#666').text('This is a system-generated document. No signature required.', { align: 'center' });
    doc.text('For any clarifications, contact: Finance Officer, RGUKT RK Valley Campus', { align: 'center' });
    doc.text('Email: finance@rguktrkv.ac.in | Phone: 08654-234555', { align: 'center' });
    
    doc.end();
    
    } catch (error) {
      console.error('PDF Generation error:', error);
      reject(error);
    }
  });
};

const updateWorkingDays = async (req, res) => {
  try {
    const { working_days, year } = req.body;
    
    // Update global fee settings
    await FeeSettings.upsert({
      year,
      working_days,
      tuition_fee: 50500,
      hostel_fee_per_day: 110,
    });
    
    // Update all student fee records for this year
    const fees = await Fee.findAll({ where: { year } });
    for (const fee of fees) {
      const hostelFeePerDay = 110;
      fee.hostel_fee = hostelFeePerDay * working_days;
      fee.total_fee = parseFloat(fee.tuition_fee) + fee.hostel_fee;
      fee.working_days = working_days;
      await fee.save();
    }
    res.json({ message: `Working days updated to ${working_days} for Year ${year}.` });
  } catch (error) {
    console.error('UpdateWorkingDays error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    // Get total students
    const totalStudents = await Student.count();

    // Get total payments count and sum
    const payments = await Payment.findAll();
    const totalPayments = payments.length;
    const totalCollected = payments.reduce((sum, p) => sum + parseFloat(p.amount_paid || 0), 0);

    // Get total scholarships
    const scholarships = await Scholarship.findAll();
    const totalScholarships = scholarships.reduce((sum, s) => sum + parseFloat(s.scholarship_amount || 0), 0);

    // Get query stats
    const pendingQueries = await Query.count({ where: { status: 'pending' } });
    const resolvedQueries = await Query.count({ where: { status: 'answered' } });
    const totalQueries = pendingQueries + resolvedQueries;

    // Calculate total due and total fees properly
    const allStudents = await Student.findAll({
      include: [
        { model: User, as: 'user', attributes: ['name', 'email'] },
        { model: Fee, as: 'fees' },
        { model: Scholarship, as: 'scholarship' },
      ],
    });

    let totalDue = 0;
    let totalFees = 0;
    for (const student of allStudents) {
      const scholarship = student.scholarship;
      const scholarshipAmount = scholarship ? parseFloat(scholarship.scholarship_amount) || 0 : 0;
      const scholarshipYear = scholarship ? (scholarship.year || 1) : null;
      for (const fee of student.fees || []) {
        const feeTotal = parseFloat(fee.total_fee) || 0;
        const paid = parseFloat(fee.paid_amount) || 0;
        totalFees += feeTotal;
        const scholarshipForFee = (fee.year === scholarshipYear) ? scholarshipAmount : 0;
        const yearDue = Math.max(0, feeTotal - paid - scholarshipForFee);
        totalDue += yearDue;
      }
    }

    res.json({ 
      totalStudents, 
      totalPayments, 
      totalCollected,
      totalScholarships, 
      totalDue,
      totalFees,
      pendingQueries,
      resolvedQueries,
      totalQueries,
    });
  } catch (error) {
    console.error('GetDashboardStats error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const getFeeSettings = async (req, res) => {
  try {
    const allSettings = await FeeSettings.findAll();
    const settings = {};
    const defaultSettings = {
      tuition_fee: 50500,
      hostel_fee_per_day: 110,
      working_days: 200,
    };
    for (let year = 1; year <= 6; year++) {
      const found = allSettings.find(s => s.year === year);
      if (found) {
        settings[year] = {
          tuitionFee: parseFloat(found.tuition_fee),
          hostelFeePerDay: parseFloat(found.hostel_fee_per_day),
          workingDays: parseInt(found.working_days),
        };
      } else {
        settings[year] = defaultSettings;
      }
    }
    res.json({ settings });
  } catch (error) {
    console.error('GetFeeSettings error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const updateBatchFeeSettings = async (req, res) => {
  try {
    const { year, tuition_fee, hostel_fee_per_day, working_days } = req.body;
    
    // Save global fee settings
    await FeeSettings.upsert({
      year,
      tuition_fee: tuition_fee || 50500,
      hostel_fee_per_day: hostel_fee_per_day || 110,
      working_days: working_days || 200,
    });
    
    // Update all student fee records for this year
    const students = await Student.findAll({ where: { year } });
    const totalHostelFee = (hostel_fee_per_day || 110) * (working_days || 200);
    const totalFee = (tuition_fee || 50500) + totalHostelFee;
    
    for (const student of students) {
      let fee = await Fee.findOne({ where: { student_id: student.id, year } });
      if (fee) {
        fee.tuition_fee = tuition_fee || fee.tuition_fee;
        fee.hostel_fee = totalHostelFee;
        fee.total_fee = totalFee;
        fee.working_days = working_days || 200;
        await fee.save();
      } else {
        await Fee.create({
          student_id: student.id,
          year,
          tuition_fee: tuition_fee || 50500,
          hostel_fee: totalHostelFee,
          total_fee: totalFee,
          paid_amount: 0,
          due_amount: totalFee,
          working_days: working_days || 200,
        });
      }
    }
    res.json({ message: `Fee settings updated for Year ${year}.` });
  } catch (error) {
    console.error('UpdateBatchFeeSettings error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const sendFeeDueEmails = async (req, res) => {
  try {
    const { sendAll } = req.body;
    const students = await Student.findAll({
      include: [
        { model: User, as: 'user', attributes: ['name', 'email'] },
        { model: Fee, as: 'fees' },
        { model: Scholarship, as: 'scholarship' },
        { model: Payment, as: 'payments' },
      ]
    });
    
    let sent = 0;
    let failed = 0;
    const errors = [];
    
    for (const student of students) {
      if (!student.user) {
        failed++;
        continue;
      }
      
      try {
        const fees = student.fees || [];
        const payments = student.payments || [];
        const scholarship = student.scholarship;
        const scholarshipAmount = scholarship ? parseFloat(scholarship.scholarship_amount) || 0 : 0;
        const scholarshipYear = scholarship ? (scholarship.year || 1) : null;

        // Calculate total due across all years
        let totalDue = 0;
        let totalFee = 0;
        let totalPaid = 0;

        for (const fee of fees) {
          const feeTotal = parseFloat(fee.total_fee) || 0;
          const feePaid = parseFloat(fee.paid_amount) || 0;
          totalFee += feeTotal;
          totalPaid += feePaid;
          const scholarshipForFee = (fee.year === scholarshipYear) ? scholarshipAmount : 0;
          totalDue += Math.max(0, feeTotal - feePaid - scholarshipForFee);
        }

        // Send email only if sendAll is true or there's due
        if (sendAll || totalDue > 0) {
          let pdfBuffer = null;
          try {
            console.log('Generating PDF for:', student.user.email);
            pdfBuffer = await generateFeePDF(student, fees, scholarshipAmount, payments);
            console.log('PDF generated, size:', pdfBuffer ? pdfBuffer.length : 0);
          } catch (pdfError) {
            console.error('PDF generation failed:', pdfError.message);
          }
          
          const emailHtml = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #1e3a8a;">Fee Statement - RGUKT RK Valley</h2>
              <p>Dear <strong>${student.user.name}</strong>,</p>
              <p>Please find your fee statement for the current academic year. A detailed PDF is attached to this email.</p>
              <div style="background: #f4f4f4; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <h3>Fee Summary:</h3>
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px; border: 1px solid #ddd;"><strong>Total Fee</strong></td>
                    <td style="padding: 8px; border: 1px solid #ddd;">₹${totalFee.toLocaleString()}</td>
                  </tr>
                  <tr style="background: #f9f9f9;">
                    <td style="padding: 8px; border: 1px solid #ddd;"><strong>Amount Paid</strong></td>
                    <td style="padding: 8px; border: 1px solid #ddd;">₹${totalPaid.toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px; border: 1px solid #ddd;"><strong>Scholarship</strong></td>
                    <td style="padding: 8px; border: 1px solid #ddd;">₹${scholarshipAmount.toLocaleString()}</td>
                  </tr>
                  <tr style="background: ${totalDue > 0 ? '#fff3cd' : '#d4edda'};">
                    <td style="padding: 8px; border: 1px solid #ddd;"><strong>Total Due</strong></td>
                    <td style="padding: 8px; border: 1px solid #ddd; color: ${totalDue > 0 ? '#c62828' : '#10B981'}; font-weight: bold;">₹${totalDue.toLocaleString()}</td>
                  </tr>
                </table>
              </div>
              ${totalDue > 0 ? '<p style="color: #c62828;">Please clear your pending dues at the earliest.</p>' : '<p style="color: #10B981;">You have no pending dues. Thank you!</p>'}
              <p>Best regards,<br/>RGUKT RK Valley - Fee Management System</p>
            </div>
          `;
          
          const attachments = [];
          if (pdfBuffer && pdfBuffer.length > 0) {
            attachments.push({
              filename: `FeeStatement_${student.user.name.replace(/\s+/g, '_')}.pdf`,
              content: pdfBuffer,
              contentType: 'application/pdf',
            });
          }
          
          try {
            await sendEmail(
              student.user.email, 
              'Fee Statement - RGUKT RK Valley', 
              emailHtml,
              attachments
            );
            sent++;
          } catch (emailError) {
            console.error(`Failed to send email to ${student.user.email}:`, emailError.message);
            errors.push({ student: student.user.email, error: emailError.message });
            failed++;
          }
        }
      } catch (err) {
        console.error(`Failed to send email to ${student.user.email}:`, err.message);
        errors.push({ student: student.user.email, error: err.message });
        failed++;
      }
    }
    
    const message = `Sent to ${sent} student${sent !== 1 ? 's' : ''}.`;
    res.status(200).json({ 
      message,
      sent,
      failed,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error('SendFeeDueEmails error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

module.exports = { updateWorkingDays, getDashboardStats, getFeeSettings, updateBatchFeeSettings, sendFeeDueEmails };