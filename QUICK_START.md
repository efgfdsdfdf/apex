# Quick Start Guide - Firebase Auth & Email Notifications

## ⚡ 5-Minute Setup

### Step 1: Install Dependencies
```bash
cd /home/ubuntu/invest/invest
npm install
```

### Step 2: Configure Email (.env file)
The `.env` file is already created with your credentials:
```
EMAIL_USER=maduangel081@gmail.com
EMAIL_PASSWORD=maduka3sasa081
PORT=5000
```

### Step 3: Start the Backend Server
```bash
node server.js
```

You should see:
```
✅ Email service ready
🚀 Server running on http://localhost:5000
📧 Email notifications will be sent to: maduangel081@gmail.com
```

### Step 4: Test Email Notification
Open a new terminal and run:
```bash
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

### Step 5: Check Your Email
Open Gmail inbox at **maduangel081@gmail.com** and look for the test email.

---

## 📁 Files Added

| File | Purpose |
|------|---------|
| `server.js` | Backend server for notifications |
| `firebase-config.js` | Firebase configuration |
| `firebase-auth.js` | Frontend Firebase integration |
| `.env` | Email credentials (already configured) |
| `public/firebase-auth.js` | Firebase auth functions |
| `public/deposit-with-notifications.html` | Deposit page with notifications |
| `public/withdraw-with-notifications.html` | Withdrawal page with notifications |
| `SETUP_GUIDE.md` | Detailed setup instructions |
| `QUICK_START.md` | This file |

---

## 🔔 Notification Endpoints

### 1. Login Notification
```bash
curl -X POST http://localhost:5000/api/auth/login-notification \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "name": "John Doe",
    "timestamp": "2026-05-06 10:00:00"
  }'
```

### 2. Deposit Notification
```bash
curl -X POST http://localhost:5000/api/payments/deposit-notification \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "name": "John Doe",
    "amount": 500,
    "status": "Completed",
    "timestamp": "2026-05-06 10:00:00"
  }'
```

### 3. Withdrawal Notification
```bash
curl -X POST http://localhost:5000/api/payments/withdrawal-notification \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "name": "John Doe",
    "amount": 1000,
    "withdrawalType": "Bank Transfer",
    "status": "Pending",
    "timestamp": "2026-05-06 10:00:00"
  }'
```

---

## 🎯 Next Steps

1. **Firebase Setup** (see SETUP_GUIDE.md)
   - Create Firebase project
   - Get Firebase config
   - Download service account key

2. **Update Frontend**
   - Add Firebase library to your HTML pages
   - Update API URL in `firebase-auth.js`

3. **Deploy Backend**
   - Deploy `server.js` to a hosting service
   - Update API URL to your deployed server

4. **Test Everything**
   - Create test account
   - Make test deposit/withdrawal
   - Check emails

---

## 📧 Email Templates

### Login Email (to admin)
```
Subject: 🔐 User Login - user@example.com

User: John Doe
Email: user@example.com
Login Time: 2026-05-06 10:00:00
IP Address: 192.168.1.1
```

### Deposit Email (to admin)
```
Subject: 💰 New Deposit - $500

User: John Doe
Email: user@example.com
Amount: $500
Status: Completed
Date: 2026-05-06 10:00:00
```

### Withdrawal Email (to admin)
```
Subject: 💸 Withdrawal Request - $1000

User: John Doe
Email: user@example.com
Amount: $1000
Type: Bank Transfer
Status: Pending
Date: 2026-05-06 10:00:00
```

---

## ✅ Verification Checklist

- [ ] Server running on port 5000
- [ ] Email credentials in `.env` file
- [ ] Test email sent successfully
- [ ] Email received in inbox
- [ ] No errors in server logs
- [ ] Ready to integrate with frontend

---

## 🆘 Common Issues

**Issue:** "Email service not configured"
- **Solution:** Check `.env` file has correct email and password

**Issue:** "Cannot POST /api/..."
- **Solution:** Make sure server is running (`node server.js`)

**Issue:** "Connection refused"
- **Solution:** Check if port 5000 is available

**Issue:** "Email not received"
- **Solution:** Check spam folder, check server logs for errors

---

## 📞 Need Help?

1. Check server logs for error messages
2. Verify `.env` file is correct
3. Test with curl commands above
4. See SETUP_GUIDE.md for detailed instructions

---

**Ready to go!** 🚀
