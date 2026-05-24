const nodemailer = require('nodemailer');
const logger = require('./logger');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const sendBookingConfirmation = async ({ to, name, bookingId, source, destination, journeyDate, totalFare }) => {
  try {
    const transporter = createTransporter();
    const mailOptions = {
      from: `"CloudPass" <${process.env.EMAIL_USER}>`,
      to,
      subject: `Booking Confirmed - ${bookingId} | CloudPass`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #f1f5f9; padding: 30px; border-radius: 12px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #60a5fa; font-size: 28px; margin: 0;">CloudPass</h1>
            <p style="color: #94a3b8; margin: 5px 0;">Smart Bus Ticket System</p>
          </div>
          <div style="background: #1e293b; padding: 25px; border-radius: 8px; margin-bottom: 20px;">
            <h2 style="color: #22c55e; margin-top: 0;">✅ Booking Confirmed!</h2>
            <p>Dear <strong>${name}</strong>,</p>
            <p>Your booking has been confirmed successfully.</p>
            <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
              <tr><td style="padding: 8px; color: #94a3b8;">Booking ID</td><td style="padding: 8px; color: #f1f5f9; font-weight: bold;">${bookingId}</td></tr>
              <tr><td style="padding: 8px; color: #94a3b8;">Route</td><td style="padding: 8px; color: #f1f5f9;">${source} → ${destination}</td></tr>
              <tr><td style="padding: 8px; color: #94a3b8;">Journey Date</td><td style="padding: 8px; color: #f1f5f9;">${new Date(journeyDate).toLocaleDateString('en-IN')}</td></tr>
              <tr><td style="padding: 8px; color: #94a3b8;">Total Fare</td><td style="padding: 8px; color: #60a5fa; font-weight: bold;">₹${totalFare}</td></tr>
            </table>
          </div>
          <p style="color: #64748b; font-size: 12px; text-align: center;">CloudPass © 2024 | This is an automated email, please do not reply.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    logger.info(`Booking confirmation email sent to ${to}`);
  } catch (error) {
    logger.error(`Email sending failed: ${error.message}`);
    // Don't throw - email failure shouldn't break the booking flow
  }
};

const sendWelcomeEmail = async ({ to, name }) => {
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"CloudPass" <${process.env.EMAIL_USER}>`,
      to,
      subject: 'Welcome to CloudPass!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #f1f5f9; padding: 30px; border-radius: 12px;">
          <h1 style="color: #60a5fa;">Welcome to CloudPass, ${name}!</h1>
          <p>Your account has been created successfully. Start booking your bus tickets today!</p>
          <p style="color: #64748b; font-size: 12px;">CloudPass © 2024</p>
        </div>
      `,
    });
    logger.info(`Welcome email sent to ${to}`);
  } catch (error) {
    logger.error(`Welcome email failed: ${error.message}`);
  }
};

module.exports = { sendBookingConfirmation, sendWelcomeEmail };
