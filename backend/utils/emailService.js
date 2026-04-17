const nodemailer = require('nodemailer');
require('dotenv').config({ path: __dirname + '/../.env' });

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

const sendEmail = async (to, subject, html, attachments = []) => {
  try {
    console.log(`📧 Attempting to send email to: ${to}`);
    console.log(`📧 From: ${process.env.EMAIL_USER}`);
    console.log(`📧 Attachments: ${attachments.length}`);
    
    const mailOptions = {
      from: `"University Fee Portal" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
      attachments: attachments.length > 0 ? attachments : undefined,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error('❌ Email send error:', error.message);
    console.error('❌ Error code:', error.code);
    console.error('❌ Error response:', error.response);
    throw error;
  }
};

module.exports = { sendEmail };