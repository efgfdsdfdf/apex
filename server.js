const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
require('dotenv').config();
const fs = require('fs');
const path = require('path');


const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static('public'));

// ============================================
// EMAIL SETUP (Gmail or your email service)
// ============================================
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'maduangel081@gmail.com',
    pass: process.env.EMAIL_PASSWORD || 'maduka3sasa081' // Use App Password for Gmail
  }
});

// ============================================
// ADMIN SETUP
// ============================================
function getAdminEmails() {
  let emails = [process.env.ADMIN_EMAIL, process.env.EMAIL_USER, 'maduangel081@gmail.com'].filter(Boolean);
  try {
    const adminFilePath = path.join(__dirname, 'admin.txt');
    if (fs.existsSync(adminFilePath)) {
      const content = fs.readFileSync(adminFilePath, 'utf8');
      const fileEmails = content
        .split(/[\r\n,;]+/)
        .map(e => e.trim())
        .filter(e => e.length > 5)
        .map(e => e.toLowerCase());
        
      if (fileEmails.length > 0) emails = fileEmails;
    }
  } catch (e) {
    console.error('❌ Error reading admin.txt:', e.message);
  }
  return emails;
}

// Initial load for logs
console.log('👮 Initial Admins:', getAdminEmails().join(', '));

// Test email connection
transporter.verify((error, success) => {
  if (error) {
    console.warn('⚠️ Email service not configured:', error.message);
  } else {
    console.log('✅ Email service ready');
  }
});

// ============================================
// HELPER: Send Email Notification
// ============================================
async function sendNotificationEmail(subject, htmlContent, recipientEmail = adminEmail) {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER || 'maduangel081@gmail.com',
      to: recipientEmail,
      subject: subject,
      html: htmlContent
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent:', info.response);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email error:', error);
    return { success: false, error: error.message };
  }
}

// ============================================
// ENDPOINT: User Login Notification
// ============================================
app.post('/api/auth/login-notification', async (req, res) => {
  try {
    const { email, name, timestamp } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const loginHTML = `
      <h2>User Login Notification 🔐</h2>
      <p><strong>User:</strong> ${name || email}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Login Time:</strong> ${timestamp || new Date().toLocaleString()}</p>
      <p><strong>IP Address:</strong> ${req.ip}</p>
      <hr>
      <p>This is an automated notification from Apex Wealth.</p>
    `;

    const result = await sendNotificationEmail(
      `🔐 User Login - ${email}`,
      loginHTML,
      adminEmail
    );

    res.json(result);
  } catch (error) {
    console.error('Login notification error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// ENDPOINT: Payment/Deposit Notification
// ============================================
app.post('/api/payments/deposit-notification', async (req, res) => {
  try {
    const { email, name, amount, status, timestamp } = req.body;

    if (!email || !amount) {
      return res.status(400).json({ error: 'Email and amount are required' });
    }

    const depositHTML = `
      <h2>Payment Received 💰</h2>
      <p><strong>User:</strong> ${name || email}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Amount:</strong> $${amount}</p>
      <p><strong>Status:</strong> ${status || 'Pending'}</p>
      <p><strong>Date:</strong> ${timestamp || new Date().toLocaleString()}</p>
      <hr>
      <p>A new deposit has been made to the account.</p>
    `;

    const userHTML = `
      <h2>Deposit Confirmation ✅</h2>
      <p>Hi ${name || 'User'},</p>
      <p>We have received your deposit of <strong>$${amount}</strong>.</p>
      <p><strong>Status:</strong> ${status || 'Processing'}</p>
      <p>Your account will be credited shortly.</p>
      <p>Thank you for investing with Apex Wealth!</p>
    `;

    const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER;
    await sendNotificationEmail(
      `💰 New Deposit - $${amount}`,
      depositHTML,
      adminEmail
    );

    await sendNotificationEmail(
      'Deposit Confirmation',
      userHTML,
      email
    );

    res.json({ success: true, message: 'Deposit notification sent' });
  } catch (error) {
    console.error('Deposit notification error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// ENDPOINT: Withdrawal Notification
// ============================================
app.post('/api/payments/withdrawal-notification', async (req, res) => {
  try {
    const { email, name, amount, withdrawalType, status, timestamp } = req.body;

    if (!email || !amount) {
      return res.status(400).json({ error: 'Email and amount are required' });
    }

    const withdrawalHTML = `
      <h2>Withdrawal Request 💸</h2>
      <p><strong>User:</strong> ${name || email}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Amount:</strong> $${amount}</p>
      <p><strong>Type:</strong> ${withdrawalType || 'Bank Transfer'}</p>
      <p><strong>Status:</strong> ${status || 'Pending'}</p>
      <p><strong>Date:</strong> ${timestamp || new Date().toLocaleString()}</p>
      <hr>
      <p>A withdrawal request has been submitted.</p>
    `;

    const userHTML = `
      <h2>Withdrawal Request Received ✅</h2>
      <p>Hi ${name || 'User'},</p>
      <p>We have received your withdrawal request for <strong>$${amount}</strong>.</p>
      <p><strong>Withdrawal Type:</strong> ${withdrawalType || 'Bank Transfer'}</p>
      <p><strong>Status:</strong> ${status || 'Processing'}</p>
      <p>Your funds will be transferred within 2-3 business days.</p>
      <p>Thank you!</p>
    `;

    await sendNotificationEmail(
      `💸 Withdrawal Request - $${amount}`,
      withdrawalHTML,
      adminEmail
    );

    await sendNotificationEmail(
      'Withdrawal Confirmation',
      userHTML,
      email
    );

    res.json({ success: true, message: 'Withdrawal notification sent' });
  } catch (error) {
    console.error('Withdrawal notification error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// ENDPOINT: Get Environment Variables
// ============================================
app.get('/api/env', (req, res) => {
  const currentAdmins = getAdminEmails();
  
  const config = {
    VITE_SUPABASE_URL: process.env.VITE_SUPABASE_URL,
    VITE_SUPABASE_ANON_KEY: process.env.VITE_SUPABASE_ANON_KEY,
    VITE_API_BASE_URL: process.env.VITE_API_BASE_URL || `/api`,
    ADMIN_EMAILS: currentAdmins
  };
  
  // Prevent any browser caching
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  console.log('📡 [API/ENV] Sending authorized admins:', currentAdmins.join(', '));
  res.json(config);
});

// ============================================
// ENDPOINT: Health Check
// ============================================
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

// Export the Express app for serverless platforms like Vercel
module.exports = app;

// Start a local server only when running directly with Node
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📂 Project Root: ${__dirname}`);
    console.log(`📧 Supabase Integration Active`);
    console.log(`👮 Global Admins: ${getAdminEmails().join(', ')}`);
  });
}
