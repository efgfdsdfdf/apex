# Firebase Authentication & Email Notifications Setup Guide

## 📋 Overview

This guide will help you set up Firebase authentication and email notifications for your Apex Wealth investment app. The system will send email notifications to **maduangel081@gmail.com** whenever:
- A user logs in
- A user makes a deposit (payment)
- A user requests a withdrawal

## 🔧 What's New

### New Files Added:
1. **`server.js`** - Backend server that handles Firebase auth and email notifications
2. **`firebase-config.js`** - Firebase configuration
3. **`firebase-auth.js`** - Frontend Firebase integration
4. **`.env`** - Environment variables (email credentials)
5. **`deposit-with-notifications.html`** - Enhanced deposit page with notifications
6. **`withdraw-with-notifications.html`** - Enhanced withdrawal page with notifications
7. **`SETUP_GUIDE.md`** - This file

### Original Files (Unchanged):
All your existing HTML, CSS, and JavaScript files remain unchanged. The new files work alongside them.

---

## 🚀 Step 1: Firebase Project Setup

### 1.1 Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Create a project"**
3. Enter project name: `invest-app` (or your preferred name)
4. Click **Create project**

### 1.2 Enable Authentication
1. In Firebase Console, go to **Authentication** (left sidebar)
2. Click **Get started**
3. Select **Email/Password** as the sign-in method
4. Enable it and click **Save**

### 1.3 Get Your Firebase Config
1. In Firebase Console, click the **Settings icon** (⚙️) → **Project settings**
2. Scroll down to **Your apps** section
3. Click on the web app icon (or create one if needed)
4. Copy the Firebase config object
5. Replace the config in these files:
   - `firebase-config.js`
   - `public/firebase-auth.js`

**Example config:**
```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY_HERE",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890"
};
```

### 1.4 Get Service Account Key (for backend)
1. In Firebase Console, go to **Settings** → **Service accounts**
2. Click **Generate new private key**
3. A JSON file will download
4. Save it as `serviceAccountKey.json` in your project root directory
5. ⚠️ **Keep this file secret!** Never commit it to version control.

---

## 📧 Step 2: Email Configuration

### 2.1 Gmail Setup (Recommended)
Since you're using Gmail, follow these steps:

1. **Enable 2-Factor Authentication** on your Gmail account
2. Go to [Google Account Security](https://myaccount.google.com/security)
3. Scroll down to **App passwords**
4. Select **Mail** and **Windows Computer** (or your device)
5. Google will generate a 16-character app password
6. Copy this password

### 2.2 Update .env File
Edit the `.env` file in your project root:

```env
EMAIL_USER=maduangel081@gmail.com
EMAIL_PASSWORD=YOUR_16_CHARACTER_APP_PASSWORD_HERE

FIREBASE_PROJECT_ID=your-project-id

PORT=5000
```

⚠️ **Important:** Never share your `.env` file or app password!

---

## 🖥️ Step 3: Start the Backend Server

### 3.1 Install Dependencies
```bash
cd /home/ubuntu/invest/invest
npm install
```

### 3.2 Start the Server
```bash
node server.js
```

You should see:
```
✅ Firebase Admin initialized
✅ Email service ready
🚀 Server running on http://localhost:5000
📧 Email notifications will be sent to: maduangel081@gmail.com
```

### 3.3 Keep Server Running
The server must be running for notifications to work. You can:
- Keep the terminal open
- Use `pm2` to run it as a background service
- Deploy to a hosting service (Heroku, Railway, Render, etc.)

---

## 🌐 Step 4: Update Frontend

### 4.1 Update API URL
In `public/firebase-auth.js`, update the API URL:

```javascript
// Change this:
const API_BASE_URL = 'http://localhost:5000/api';

// To your deployed server URL (if deployed):
const API_BASE_URL = 'https://your-server-url.com/api';
```

### 4.2 Add Firebase Library to HTML Pages
Add this line to the `<head>` section of your login/signup pages:

```html
<script src="https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js"></script>
<script src="firebase-auth.js"></script>
```

### 4.3 Use Enhanced Pages (Optional)
You can use the new pages with notifications:
- `deposit-with-notifications.html` (instead of `deposit.html`)
- `withdraw-with-notifications.html` (instead of `withdraw.html`)

Or integrate the notification code into your existing pages.

---

## 📝 Step 5: Integration Examples

### Login Notification
```javascript
// In your login function:
await sendNotificationToBackend('/auth/login-notification', {
  email: user.email,
  name: user.name,
  timestamp: new Date().toLocaleString()
});
```

### Deposit Notification
```javascript
// After successful deposit:
await sendNotificationToBackend('/payments/deposit-notification', {
  email: user.email,
  name: user.name,
  amount: depositAmount,
  status: 'Completed',
  timestamp: new Date().toLocaleString()
});
```

### Withdrawal Notification
```javascript
// After successful withdrawal:
await sendNotificationToBackend('/payments/withdrawal-notification', {
  email: user.email,
  name: user.name,
  amount: withdrawalAmount,
  withdrawalType: 'Bank Transfer',
  status: 'Pending',
  timestamp: new Date().toLocaleString()
});
```

---

## 🧪 Testing

### Test Email Sending
```bash
# Make a test request to the server
curl -X POST http://localhost:5000/api/payments/deposit-notification \
  -H "Content-Type: application/json" \
  -d '{
    "email": "maduangel081@gmail.com",
    "name": "Test User",
    "amount": 500,
    "status": "Completed",
    "timestamp": "2026-05-06 10:00:00"
  }'
```

### Check Email
1. Open Gmail inbox at maduangel081@gmail.com
2. Look for emails with subjects like:
   - "🔐 User Login - user@example.com"
   - "💰 New Deposit - $500"
   - "💸 Withdrawal Request - $1000"

---

## 🚀 Deployment Options

### Option 1: Heroku (Free tier available)
```bash
heroku login
heroku create your-app-name
git push heroku main
```

### Option 2: Railway
1. Go to [Railway.app](https://railway.app/)
2. Connect your GitHub repo
3. Deploy automatically

### Option 3: Render
1. Go to [Render.com](https://render.com/)
2. Create new Web Service
3. Connect GitHub and deploy

### Option 4: Your Own Server
- Use a VPS (DigitalOcean, Linode, AWS EC2)
- Use `pm2` to keep the server running
- Set up SSL/HTTPS with Let's Encrypt

---

## 🔒 Security Best Practices

1. **Never commit `.env` file** to version control
2. **Keep `serviceAccountKey.json` secret** - don't share it
3. **Use environment variables** for sensitive data
4. **Enable CORS properly** - only allow your domain
5. **Validate all inputs** on the backend
6. **Use HTTPS** in production
7. **Rotate credentials regularly**

---

## ❓ Troubleshooting

### "Email service not configured"
- Check your `.env` file has correct email and password
- Make sure you're using an App Password (not your regular Gmail password)
- Check that 2-Factor Authentication is enabled on Gmail

### "Firebase Admin not initialized"
- Make sure `serviceAccountKey.json` is in the project root
- Check that the file path is correct in `server.js`

### "Notifications not being sent"
- Check that the backend server is running
- Check browser console for errors
- Check server logs for error messages
- Make sure the API URL is correct in `firebase-auth.js`

### "CORS errors"
- Update the CORS settings in `server.js` to allow your domain
- In production, change `cors()` to `cors({ origin: 'https://yourdomain.com' })`

### "Connection refused"
- Make sure the server is running on port 5000
- Check if port 5000 is available: `lsof -i :5000`
- Try a different port if 5000 is in use

---

## 📞 Support

If you need help:
1. Check the error messages in browser console (F12)
2. Check server logs in terminal
3. Review this guide again
4. Check Firebase documentation: https://firebase.google.com/docs
5. Check Nodemailer documentation: https://nodemailer.com/

---

## ✅ Checklist

- [ ] Firebase project created
- [ ] Authentication enabled in Firebase
- [ ] Firebase config updated in `firebase-config.js` and `firebase-auth.js`
- [ ] Service account key saved as `serviceAccountKey.json`
- [ ] Gmail 2FA enabled
- [ ] App password generated and added to `.env`
- [ ] Dependencies installed (`npm install`)
- [ ] Backend server running (`node server.js`)
- [ ] Test email sent successfully
- [ ] Notifications received in inbox
- [ ] Frontend pages updated with Firebase library
- [ ] API URL configured correctly
- [ ] Ready for deployment!

---

**Last Updated:** May 6, 2026
**Version:** 1.0
