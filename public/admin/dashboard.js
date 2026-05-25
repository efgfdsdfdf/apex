import { auth } from '../js/supabaseAuth.js';
import { supabase } from '../js/supabaseClient.js';

let allUsers = [];
let allTransactions = [];
let allInvestments = [];
let selectedUserId = null;

/**
 * Initialize Dashboard
 */
async function initDashboard() {
    // Check if admin is logged in
    const user = await auth.getCurrentUser();
    console.log('👑 Admin Panel: Checking session...', user?.email);
    
    // Ensure config is ready
    if (!window.ENV) {
        console.log('📡 Admin Panel: Fetching fresh config...');
        const resp = await fetch(`/api/env?t=${Date.now()}`);
        window.ENV = await resp.json();
    }
    
    const adminEmails = window.ENV.ADMIN_EMAILS || [];
    console.log('👑 Admin Panel: Authorized emails are:', adminEmails);

    const isAuthorized = adminEmails.some(email => email.toLowerCase() === user.email.toLowerCase());

    if (!user || !isAuthorized) {
        console.error('🚫 Unauthorized access attempt');
        alert('Unauthorized access. Redirecting...');
        window.location.href = '../login.html';
        return;
    }

    console.log('✅ Admin authorized:', user.email);
    await refreshData();
}

/**
 * Refresh All Data
 */
async function refreshData() {
    console.log('🔄 Fetching global data...');
    
    try {
        // Fetch Users
        const { data: users, error: userError } = await supabase
            .from('users')
            .select('*')
            .order('created_at', { ascending: false });
        
        if (userError) {
            console.error('Error fetching users:', userError.message);
        } else {
            allUsers = users || [];
        }

        // Fetch Transactions
        const { data: transactions, error: transError } = await supabase
            .from('transactions')
            .select('*, users(full_name, email)')
            .order('created_at', { ascending: false });
        
        if (transError) console.error('Error fetching transactions:', transError.message);
        allTransactions = transactions || [];

        // Fetch Investments
        const { data: investments, error: investError } = await supabase
            .from('investments')
            .select('*');
        
        if (investError) console.error('Error fetching investments:', investError.message);
        allInvestments = investments || [];

        updateStats();
        renderUserList();
        renderActivityList();
    } catch (err) {
        console.error('Dashboard refresh failed:', err);
    }
}

/**
 * Update Stats Overview
 */
function updateStats() {
    const totalBalance = allUsers.reduce((sum, u) => sum + (parseFloat(u.balance) || 0), 0);
    const activeInvestments = allInvestments.filter(i => i.status === 'active').length;

    document.getElementById('statTotalUsers').textContent = allUsers.length;
    document.getElementById('statTotalBalance').textContent = `$${totalBalance.toLocaleString()}`;
    document.getElementById('statTotalInvestments').textContent = activeInvestments;
    document.getElementById('statPending').textContent = allTransactions.filter(t => t.status === 'pending').length;
}

/**
 * Render Recent Activity List
 */
function renderActivityList() {
    const list = document.getElementById('recentActivityList');
    list.innerHTML = '';

    if (allTransactions.length === 0) {
        list.innerHTML = '<tr><td colspan="5" class="px-6 py-12 text-center text-slate-500">No activity found. Make sure RLS is configured for admin access.</td></tr>';
        return;
    }

    allTransactions.slice(0, 10).forEach(t => {
        const date = new Date(t.created_at).toLocaleDateString();
        const userName = t.users?.full_name || t.users?.email || 'Unknown';
        
        const typeClass = t.type === 'deposit' ? 'text-green-500' : (t.type === 'withdrawal' ? 'text-red-500' : 'text-blue-500');
        const statusClass = t.status === 'completed' ? 'bg-green-500/10 text-green-500' : 'bg-amber-500/10 text-amber-500';

        list.innerHTML += `
            <tr class="border-b border-white/5 hover:bg-white/5 transition">
                <td class="px-6 py-4">
                    <div class="font-medium">${userName}</div>
                    <div class="text-xs text-slate-500">${t.users?.email || ''}</div>
                </td>
                <td class="px-6 py-4 capitalize font-medium ${typeClass}">${t.type}</td>
                <td class="px-6 py-4 font-bold">$${parseFloat(t.amount).toLocaleString()}</td>
                <td class="px-6 py-4">
                    <span class="px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusClass}">
                        ${t.status}
                    </span>
                </td>
                <td class="px-6 py-4 text-right text-slate-500 text-sm">${date}</td>
            </tr>
        `;
    });
}

/**
 * Render User List
 */
function renderUserList() {
    const list = document.getElementById('userList');
    const search = document.getElementById('userSearch').value.toLowerCase();
    list.innerHTML = '';

    const filteredUsers = allUsers.filter(u => 
        (u.full_name?.toLowerCase().includes(search)) || 
        (u.email?.toLowerCase().includes(search))
    );

    filteredUsers.forEach(u => {
        const date = new Date(u.created_at).toLocaleDateString();
        
        list.innerHTML += `
            <tr class="border-b border-white/5 hover:bg-white/5 transition">
                <td class="px-6 py-4">
                    <div class="font-medium">${u.full_name || 'No Name'}</div>
                    <div class="text-xs text-slate-500">${u.email}</div>
                </td>
                <td class="px-6 py-4 text-right font-bold text-green-500">$${parseFloat(u.balance).toLocaleString()}</td>
                <td class="px-6 py-4 text-right font-bold text-amber-500">$${parseFloat(u.invested).toLocaleString()}</td>
                <td class="px-6 py-4 text-center text-slate-500 text-sm">${date}</td>
                <td class="px-6 py-4 text-right">
                    <button onclick="window.editUser('${u.id}', '${u.email}', ${u.balance}, ${u.invested})" 
                            class="p-2 hover:bg-amber-500/10 rounded-lg text-amber-500 transition">
                        <i class="fas fa-edit"></i>
                    </button>
                </td>
            </tr>
        `;
    });
}

/**
 * Edit User (Opens Modal)
 */
window.editUser = (id, email, balance, invested) => {
    selectedUserId = id;
    document.getElementById('editUserEmail').textContent = email;
    document.getElementById('editBalance').value = balance;
    document.getElementById('editInvested').value = invested;
    document.getElementById('editUserModal').classList.remove('hidden');
};

/**
 * Save User Changes
 */
window.saveUserChanges = async () => {
    const newBalance = parseFloat(document.getElementById('editBalance').value);
    const newInvested = parseFloat(document.getElementById('editInvested').value);

    try {
        const { error } = await supabase
            .from('users')
            .update({ balance: newBalance, invested: newInvested })
            .eq('id', selectedUserId);

        if (error) throw error;

        alert('User updated successfully!');
        document.getElementById('editUserModal').classList.add('hidden');
        refreshData();
    } catch (err) {
        alert('Error updating user: ' + err.message);
    }
};

/**
 * Logout
 */
window.logout = async () => {
    await auth.signOut();
    window.location.href = '../login.html';
};

// Expose refresh to window
window.refreshData = refreshData;

// Handle search
document.getElementById('userSearch').addEventListener('input', renderUserList);

// Initialize on load
initDashboard();
