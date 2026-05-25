// Firebase Configuration for Frontend (Client-side)
// This file is used in the browser to initialize Firebase

const firebaseConfig = {
  apiKey: "AIzaSyDemoKey123456789_REPLACE_WITH_YOUR_KEY",
  authDomain: "invest-app-demo.firebaseapp.com",
  projectId: "invest-app-demo",
  storageBucket: "invest-app-demo.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890"
};

// Initialize Firebase (if using in browser)
if (typeof firebase !== 'undefined') {
  firebase.initializeApp(firebaseConfig);
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = firebaseConfig;
}
