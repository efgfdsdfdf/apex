import { supabase, initClient } from './supabaseClient.js';

/**
 * Supabase Authentication Utility
 * Handles user authentication, session management, and database operations
 */

/**
 * Ensure the Supabase client is initialized
 */
async function getClient() {
  if (supabase) return supabase;
  return await initClient();
}

/**
 * Get current authenticated user
 */
async function getCurrentUser() {
  const client = await getClient();
  if (!client) return null;
  const { data: { user }, error } = await client.auth.getUser();
  if (error) return null;
  return user;
}

/**
 * Get current session
 */
async function getCurrentSession() {
  const client = await getClient();
  if (!client) return null;
  const { data: { session }, error } = await client.auth.getSession();
  if (error) return null;
  return session;
}

/**
 * Sign up a new user
 */
async function signUp(email, password, fullName) {
  try {
    const client = await getClient();
    if (!client) return { data: null, error: { message: 'Supabase client not initialized' } };
    
    return await client.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        }
      }
    });
  } catch (err) {
    return { data: null, error: err };
  }
}

/**
 * Sign in with email and password
 */
async function signIn(email, password) {
  console.log('🔑 Attempting login for:', email);
  try {
    const client = await getClient();
    if (!client) {
      console.error('❌ Cannot login: Supabase client not initialized');
      return { data: null, error: { message: 'Supabase client not initialized' } };
    }
    
    const { data, error } = await client.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error('❌ Login error:', error.message);
    } else {
      console.log('✅ Login successful for:', data.user.email);
    }

    return { data, error };
  } catch (err) {
    console.error('❌ Unexpected login error:', err);
    return { data: null, error: err };
  }
}

/**
 * Sign out the current user
 */
async function signOut() {
  try {
    const client = await getClient();
    if (!client) return { error: { message: 'Supabase client not initialized' } };
    
    const { error } = await client.auth.signOut();
    
    // Clear local storage
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userProfile');
    
    return { error };
  } catch (err) {
    return { error: err };
  }
}

/**
 * Get user profile from database
 */
async function getUserProfile(userId) {
  const client = await getClient();
  if (!client) throw new Error('Supabase client not initialized');
  
  const { data, error } = await client
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  if (error && error.code === 'PGRST116') {
    // Profile missing - create default
    console.log('📝 Profile missing for user, creating default...');
    const user = await getCurrentUser();
    
    // Check if this user should be an admin
    const adminEmails = window.ENV?.ADMIN_EMAILS || [];
    const isAdmin = adminEmails.some(e => e.toLowerCase().trim() === user?.email?.toLowerCase()?.trim());

    const newProfile = {
      id: userId,
      email: user?.email || '',
      full_name: user?.user_metadata?.full_name || 'New User',
      balance: 0,
      invested: 0,
      growth: 0,
      role: isAdmin ? 'admin' : 'user'
    };
    
    const { data: created, error: createErr } = await client
      .from('users')
      .insert(newProfile)
      .select()
      .single();
      
    if (createErr) {
      console.error('❌ Failed to create profile:', createErr.message);
      return newProfile; // Return local object at least
    }
    return created;
  }

  if (error) throw new Error(error.message);

  // Sync role for existing users if they were added to admin list later
  const adminEmails = window.ENV?.ADMIN_EMAILS || [];
  const isAdmin = adminEmails.some(e => e.toLowerCase().trim() === data?.email?.toLowerCase()?.trim());
  
  if (isAdmin && data.role !== 'admin') {
    console.log('🆙 Promoting user to admin in database...');
    const { data: updated } = await client
      .from('users')
      .update({ role: 'admin' })
      .eq('id', userId)
      .select()
      .single();
    return updated || data;
  }

  return data;
}

/**
 * Update user profile
 */
async function updateUserProfile(userId, updates) {
  const client = await getClient();
  if (!client) throw new Error('Supabase client not initialized');
  
  const { data, error } = await client
    .from('users')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

/**
 * Check if user is authenticated
 */
async function isAuthenticated() {
  console.log('🔍 Checking authentication status...');
  const session = await getCurrentSession();
  const isAuth = !!session;
  console.log('👤 Authenticated:', isAuth, isAuth ? `(${session.user.email})` : '');
  return isAuth;
}

/**
 * Protect a page - redirect to login if not authenticated
 */
async function protectPage() {
  const isAuth = await isAuthenticated();
  if (!isAuth) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

/**
 * Initialize auth state listener
 */
async function initAuthListener(callback) {
  const client = await getClient();
  if (!client) return null;
  
  const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
    if (callback) {
      callback(event, session);
    }
    
    // Store session info
    if (session) {
      localStorage.setItem('currentUser', JSON.stringify({
        id: session.user.id,
        email: session.user.email,
        name: session.user.user_metadata?.full_name || 'User',
      }));
    } else {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('userProfile');
    }
  });

  return subscription;
}

/**
 * Create a transaction record
 */
async function createTransaction(userId, type, amount, details = {}) {
  const client = await getClient();
  if (!client) throw new Error('Supabase client not initialized');
  
  const { data, error } = await client
    .from('transactions')
    .insert({
      user_id: userId,
      type, // 'deposit', 'withdrawal', 'investment'
      amount,
      status: 'completed',
      details,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

/**
 * Get user transactions
 */
async function getUserTransactions(userId, limit = 50) {
  const client = await getClient();
  if (!client) throw new Error('Supabase client not initialized');
  
  const { data, error } = await client
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return data;
}

/**
 * Create investment record
 */
async function createInvestment(userId, planType, amount) {
  const client = await getClient();
  if (!client) throw new Error('Supabase client not initialized');
  
  const { data, error } = await client
    .from('investments')
    .insert({
      user_id: userId,
      plan_type: planType, // 'standard', 'premium', 'elite'
      amount,
      status: 'active',
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

/**
 * Get user investments
 */
async function getUserInvestments(userId) {
  const client = await getClient();
  if (!client) throw new Error('Supabase client not initialized');
  
  const { data, error } = await client
    .from('investments')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

/**
 * Update user balance
 */
async function updateBalance(userId, newBalance) {
  const client = await getClient();
  if (!client) throw new Error('Supabase client not initialized');
  
  const { data, error } = await client
    .from('users')
    .update({ balance: newBalance })
    .eq('id', userId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

/**
 * Send notification to the backend
 */
async function sendNotification(endpoint, body) {
  try {
    const baseUrl = window.ENV?.VITE_API_BASE_URL || '/api';
    const response = await fetch(`${baseUrl}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    return await response.json();
  } catch (err) {
    console.warn('Notification failed:', err);
    return { error: err.message };
  }
}

// Export functions for use in HTML pages or other JS files
export const auth = {
  getClient,
  getCurrentUser,
  getCurrentSession,
  signUp,
  signIn,
  signOut,
  getUserProfile,
  updateUserProfile,
  isAuthenticated,
  protectPage,
  initAuthListener,
  createTransaction,
  getUserTransactions,
  createInvestment,
  getUserInvestments,
  updateBalance,
  sendNotification,
};

// Also expose to window for legacy support in HTML scripts
window.supabaseAuth = auth;


