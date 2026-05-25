// Firebase Authentication Integration for Frontend
// This file integrates Firebase Auth with your existing app

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyDemoKey123456789_REPLACE_WITH_YOUR_KEY",
  authDomain: "invest-app-demo.firebaseapp.com",
  projectId: "invest-app-demo",
  storageBucket: "invest-app-demo.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();

// Backend server URL (deployed server uses relative API path)
const API_BASE_URL = window.ENV?.VITE_API_BASE_URL || '/api';

// ============================================
// HELPER: Send Notification to Backend
// ============================================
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
    console.log('Notification sent:', result);
    return result;
  } catch (error) {
    console.error('Error sending notification:', error);
  }
}

// ============================================
// FIREBASE LOGIN
// ============================================
async function firebaseLogin(email, password, name) {
  try {
    const userCredential = await auth.signInWithEmailAndPassword(email, password);
    const user = userCredential.user;

    // Save user to localStorage (for compatibility with existing code)
    const userObj = {
      uid: user.uid,
      email: user.email,
      name: name || user.displayName || 'User',
      balance: 0,
      invested: 0,
      growth: 0
    };

    localStorage.setItem('currentUser', JSON.stringify(userObj));

    // Send login notification to backend
    await sendNotificationToBackend('/auth/login-notification', {
      email: user.email,
      name: name || user.displayName,
      timestamp: new Date().toLocaleString()
    });

    return { success: true, user: userObj };
  } catch (error) {
    console.error('Login error:', error);
    return { success: false, error: error.message };
  }
}

// ============================================
// FIREBASE SIGNUP
// ============================================
async function firebaseSignup(email, password, name) {
  try {
    const userCredential = await auth.createUserWithEmailAndPassword(email, password);
    const user = userCredential.user;

    // Update profile
    await user.updateProfile({
      displayName: name
    });

    // Send signup notification to backend
    await sendNotificationToBackend('/auth/signup', {
      email: user.email,
      name: name,
      timestamp: new Date().toLocaleString()
    });

    return { success: true, user: user };
  } catch (error) {
    console.error('Signup error:', error);
    return { success: false, error: error.message };
  }
}

// ============================================
// FIREBASE LOGOUT
// ============================================
async function firebaseLogout() {
  try {
    await auth.signOut();
    localStorage.removeItem('currentUser');
    return { success: true };
  } catch (error) {
    console.error('Logout error:', error);
    return { success: false, error: error.message };
  }
}

// ============================================
// SEND DEPOSIT NOTIFICATION
// ============================================
async function sendDepositNotification(amount) {
  const user = JSON.parse(localStorage.getItem('currentUser'));
  
  if (!user) {
    console.error('No user found');
    return;
  }

  await sendNotificationToBackend('/payments/deposit-notification', {
    email: user.email,
    name: user.name,
    amount: amount,
    status: 'Completed',
    timestamp: new Date().toLocaleString()
  });
}

// ============================================
// SEND WITHDRAWAL NOTIFICATION
// ============================================
async function sendWithdrawalNotification(amount, withdrawalType = 'Bank Transfer') {
  const user = JSON.parse(localStorage.getItem('currentUser'));
  
  if (!user) {
    console.error('No user found');
    return;
  }

  await sendNotificationToBackend('/payments/withdrawal-notification', {
    email: user.email,
    name: user.name,
    amount: amount,
    withdrawalType: withdrawalType,
    status: 'Pending',
    timestamp: new Date().toLocaleString()
  });
}

// ============================================
// MONITOR AUTH STATE
// ============================================
auth.onAuthStateChanged((user) => {
  if (user) {
    console.log('✅ User logged in:', user.email);
  } else {
    console.log('❌ User logged out');
  }
});
