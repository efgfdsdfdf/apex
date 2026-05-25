# Email Notification Integration Guide

## 📧 Overview

This guide explains how the email notification system works and how to integrate it into your existing pages.

---

## 🏗️ Architecture

```
User Action (Login/Deposit/Withdraw)
         ↓
Frontend (HTML/JS)
         ↓
Send HTTP POST to Backend
         ↓
Backend Server (Node.js/Express)
         ↓
Send Email via Gmail
         ↓
Admin Email (maduangel081@gmail.com)
```

---

## 🔌 Backend Endpoints

### 1. Login Notification
**Endpoint:** `POST /api/auth/login-notification`

**Request Body:**
```json
{
  "email": "user@example.com",
  "name": "John Doe",
  "timestamp": "2026-05-06 10:00:00"
}
```

**Response:**
```json
{
  "success": true,
  "messageId": "email-message-id"
}
```

**Email Sent To:** `maduangel081@gmail.com`

**Email Subject:** `🔐 User Login - user@example.com`

---

### 2. Deposit Notification
**Endpoint:** `POST /api/payments/deposit-notification`

**Request Body:**
```json
{
  "email": "user@example.com",
  "name": "John Doe",
  "amount": 500,
  "status": "Completed",
  "timestamp": "2026-05-06 10:00:00"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Deposit notification sent"
}
```

**Emails Sent To:**
- `maduangel081@gmail.com` (admin notification)
- `user@example.com` (user confirmation)

**Email Subjects:**
- Admin: `💰 New Deposit - $500`
- User: `Deposit Confirmation`

---

### 3. Withdrawal Notification
**Endpoint:** `POST /api/payments/withdrawal-notification`

**Request Body:**
```json
{
  "email": "user@example.com",
  "name": "John Doe",
  "amount": 1000,
  "withdrawalType": "Bank Transfer",
  "status": "Pending",
  "timestamp": "2026-05-06 10:00:00"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Withdrawal notification sent"
}
```

**Emails Sent To:**
- `maduangel081@gmail.com` (admin notification)
- `user@example.com` (user confirmation)

**Email Subjects:**
- Admin: `💸 Withdrawal Request - $1000`
- User: `Withdrawal Confirmation`

---

## 💻 Frontend Integration

### Method 1: Using Helper Function (Recommended)

Add this to your HTML pages:

```html
<!-- At the end of your page, before closing </body> -->
<script>
// Backend API URL
const API_BASE_URL = 'http://localhost:5000/api';

// Helper function to send notifications
async function sendNotificationToBackend(endpoint, data) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data)
    });
    
    const result = await response.json();
    console.log('✅ Notification sent:', result);
    return result;
  } catch (error) {
    console.error('⚠️ Error sending notification:', error);
  }
}
</script>
```

### Method 2: Direct Fetch Call

```javascript
// Send login notification
async function notifyLogin(email, name) {
  await fetch('http://localhost:5000/api/auth/login-notification', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: email,
      name: name,
      timestamp: new Date().toLocaleString()
    })
  });
}

// Send deposit notification
async function notifyDeposit(email, name, amount) {
  await fetch('http://localhost:5000/api/payments/deposit-notification', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: email,
      name: name,
      amount: amount,
      status: 'Completed',
      timestamp: new Date().toLocaleString()
    })
  });
}

// Send withdrawal notification
async function notifyWithdrawal(email, name, amount, type) {
  await fetch('http://localhost:5000/api/payments/withdrawal-notification', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: email,
      name: name,
      amount: amount,
      withdrawalType: type,
      status: 'Pending',
      timestamp: new Date().toLocaleString()
    })
  });
}
```

---

## 🔄 Integration Examples

### Example 1: Add Notification to Existing Login

**Original Code:**
```javascript
async function login(){
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  
  // ... login logic ...
  
  alert("Login successful ✅");
  window.location.href = "invest.html";
}
```

**Updated Code:**
```javascript
async function login(){
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  
  // ... login logic ...
  
  // Send login notification
  await sendNotificationToBackend('/auth/login-notification', {
    email: email,
    name: user.name,
    timestamp: new Date().toLocaleString()
  });
  
  alert("Login successful ✅");
  window.location.href = "invest.html";
}
```

### Example 2: Add Notification to Deposit

**Original Code (from deposit.html):**
```javascript
function startConfirm(){
  // ... validation ...
  
  let interval = setInterval(()=>{
    t--;
    if(t <= 0){
      clearInterval(interval);
      
      user.balance += amount;
      localStorage.setItem("currentUser", JSON.stringify(user));
      
      status.innerText = "Deposit successful ✔";
      
      setTimeout(()=>{
        window.location = "invest.html";
      },1500);
    }
  },1000);
}
```

**Updated Code:**
```javascript
function startConfirm(){
  // ... validation ...
  
  let interval = setInterval(()=>{
    t--;
    if(t <= 0){
      clearInterval(interval);
      
      user.balance += amount;
      localStorage.setItem("currentUser", JSON.stringify(user));
      
      status.innerText = "Deposit successful ✔";
      
      // Send deposit notification
      sendNotificationToBackend('/payments/deposit-notification', {
        email: user.email,
        name: user.name,
        amount: amount,
        status: 'Completed',
        timestamp: new Date().toLocaleString()
      });
      
      setTimeout(()=>{
        window.location = "invest.html";
      },1500);
    }
  },1000);
}
```

### Example 3: Add Notification to Withdrawal

**Original Code (from withdraw.html):**
```javascript
function submit(amount, type){
  // ... validation ...
  
  let x = setInterval(()=>{
    timer.innerText = "Processing request... " + t + "s";
    t--;
    
    if(t <= 0){
      clearInterval(x);
      
      document.getElementById("loader").style.display = "none";
      timer.innerText = "Completed ✔";
      
      user.balance -= amount;
      localStorage.setItem("currentUser", JSON.stringify(user));
      
      let history = JSON.parse(localStorage.getItem("history")) || [];
      history.push({
        amount,
        type,
        network: document.getElementById("network")?.value || "bank",
        status:"pending",
        date:new Date().toLocaleString()
      });
      
      localStorage.setItem("history", JSON.stringify(history));
      load();
    }
  },1000);
}
```

**Updated Code:**
```javascript
function submit(amount, type){
  // ... validation ...
  
  let x = setInterval(()=>{
    timer.innerText = "Processing request... " + t + "s";
    t--;
    
    if(t <= 0){
      clearInterval(x);
      
      document.getElementById("loader").style.display = "none";
      timer.innerText = "Completed ✔";
      
      user.balance -= amount;
      localStorage.setItem("currentUser", JSON.stringify(user));
      
      let history = JSON.parse(localStorage.getItem("history")) || [];
      history.push({
        amount,
        type,
        network: document.getElementById("network")?.value || "bank",
        status:"pending",
        date:new Date().toLocaleString()
      });
      
      localStorage.setItem("history", JSON.stringify(history));
      
      // Send withdrawal notification
      sendNotificationToBackend('/payments/withdrawal-notification', {
        email: user.email,
        name: user.name,
        amount: amount,
        withdrawalType: type === 'bank' ? 'Bank Transfer' : 'Cryptocurrency',
        status: 'Pending',
        timestamp: new Date().toLocaleString()
      });
      
      load();
    }
  },1000);
}
```

---

## 🧪 Testing Notifications

### Test 1: Using curl (Command Line)

```bash
# Test login notification
curl -X POST http://localhost:5000/api/auth/login-notification \
  -H "Content-Type: application/json" \
  -d '{
    "email": "maduangel081@gmail.com",
    "name": "Test User",
    "timestamp": "2026-05-06 10:00:00"
  }'

# Test deposit notification
curl -X POST http://localhost:5000/api/payments/deposit-notification \
  -H "Content-Type: application/json" \
  -d '{
    "email": "maduangel081@gmail.com",
    "name": "Test User",
    "amount": 500,
    "status": "Completed",
    "timestamp": "2026-05-06 10:00:00"
  }'

# Test withdrawal notification
curl -X POST http://localhost:5000/api/payments/withdrawal-notification \
  -H "Content-Type: application/json" \
  -d '{
    "email": "maduangel081@gmail.com",
    "name": "Test User",
    "amount": 1000,
    "withdrawalType": "Bank Transfer",
    "status": "Pending",
    "timestamp": "2026-05-06 10:00:00"
  }'
```

### Test 2: Using Browser Console

```javascript
// Open browser console (F12) and run:

// Test login notification
fetch('http://localhost:5000/api/auth/login-notification', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'maduangel081@gmail.com',
    name: 'Test User',
    timestamp: new Date().toLocaleString()
  })
}).then(r => r.json()).then(console.log);

// Test deposit notification
fetch('http://localhost:5000/api/payments/deposit-notification', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'maduangel081@gmail.com',
    name: 'Test User',
    amount: 500,
    status: 'Completed',
    timestamp: new Date().toLocaleString()
  })
}).then(r => r.json()).then(console.log);
```

### Test 3: Check Emails

1. Open Gmail inbox: https://mail.google.com
2. Login with: **maduangel081@gmail.com** / **maduka3sasa081**
3. Look for emails with subjects:
   - 🔐 User Login
   - 💰 New Deposit
   - 💸 Withdrawal Request

---

## 🔒 Security Considerations

1. **CORS Configuration**
   - Update `server.js` to allow only your domain
   - Change from `cors()` to `cors({ origin: 'https://yourdomain.com' })`

2. **Input Validation**
   - Backend validates all inputs
   - Frontend should also validate before sending

3. **Rate Limiting**
   - Consider adding rate limiting to prevent spam
   - Use packages like `express-rate-limit`

4. **Error Handling**
   - Wrap notification calls in try-catch
   - Don't expose backend errors to users

5. **Environment Variables**
   - Never hardcode credentials
   - Use `.env` file for sensitive data
   - Never commit `.env` to version control

---

## 📊 Email Content Examples

### Login Email (Admin)
```
Subject: 🔐 User Login - john@example.com

User: John Doe
Email: john@example.com
Login Time: 2026-05-06 10:00:00
IP Address: 192.168.1.100

This is an automated notification from Apex Wealth.
```

### Deposit Email (Admin)
```
Subject: 💰 New Deposit - $500

User: John Doe
Email: john@example.com
Amount: $500
Status: Completed
Date: 2026-05-06 10:00:00

A new deposit has been made to the account.
```

### Deposit Email (User)
```
Subject: Deposit Confirmation

Hi John Doe,

We have received your deposit of $500.

Status: Completed

Your account will be credited shortly.

Thank you for investing with Apex Wealth!
```

### Withdrawal Email (Admin)
```
Subject: 💸 Withdrawal Request - $1000

User: John Doe
Email: john@example.com
Amount: $1000
Type: Bank Transfer
Status: Pending
Date: 2026-05-06 10:00:00

A withdrawal request has been submitted.
```

### Withdrawal Email (User)
```
Subject: Withdrawal Confirmation

Hi John Doe,

We have received your withdrawal request for $1000.

Withdrawal Type: Bank Transfer
Status: Pending

Your funds will be transferred within 2-3 business days.

Thank you!
```

---

## 🚀 Next Steps

1. **Test the backend** with curl commands
2. **Check emails** in your inbox
3. **Integrate notifications** into your existing pages
4. **Deploy backend** to production
5. **Update API URL** to your deployed server
6. **Monitor logs** for any errors

---

## 📞 Troubleshooting

| Issue | Solution |
|-------|----------|
| "Connection refused" | Make sure backend server is running |
| "Email not received" | Check spam folder, verify email credentials |
| "CORS error" | Update CORS settings in server.js |
| "400 Bad Request" | Check request body format, validate all fields |
| "500 Internal Error" | Check server logs for detailed error message |

---

**Version:** 1.0
**Last Updated:** May 6, 2026
