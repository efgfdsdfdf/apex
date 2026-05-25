# Apex Wealth - Supabase Integration Setup Guide

This guide will help you set up the Apex Wealth investment app with Supabase authentication and database.

## Prerequisites

- A Supabase account (free at https://app.supabase.com)
- Node.js and npm installed
- A code editor (VS Code recommended)

## Step 1: Create a Supabase Project

1. Go to https://app.supabase.com and sign in
2. Click "New Project"
3. Enter a project name (e.g., "apex-wealth")
4. Set a strong database password
5. Select your region
6. Click "Create new project" and wait for it to initialize

## Step 2: Get Your Supabase Credentials

1. Once your project is created, go to **Settings > API**
2. Copy your **Project URL** (looks like: `https://your-project.supabase.co`)
3. Copy your **anon/public key** (starts with `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)

## Step 3: Set Up the Database Schema

1. In your Supabase project, go to **SQL Editor**
2. Click "New Query"
3. Copy and paste the entire contents of `supabase_schema.sql` from this project
4. Click "Run" to execute the SQL script
5. Wait for the script to complete (you should see success messages)

## Step 4: Configure Environment Variables

1. Open the `.env` file in the project root
2. Replace the placeholder values with your actual Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

Example:
```env
VITE_SUPABASE_URL=https://qlhsczhwzcvpdlcpmgyg.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFsaHNjemh3emN2cGRsY3BtZ3lnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MDAwMDAwMDAsImV4cCI6MTkwMDAwMDAwMH0.PLACEHOLDER
```

## Step 5: Install Dependencies

```bash
npm install
```

## Step 6: Run the Application

### Option A: Using a Local Server (Recommended)

```bash
node server.js
```

The app will be available at `http://localhost:5000`

### Option B: Using Live Server (VS Code)

1. Install the "Live Server" extension in VS Code
2. Right-click on `public/index.html`
3. Select "Open with Live Server"

## Step 7: Test the Application

1. Open your browser and go to `http://localhost:5000` (or the Live Server URL)
2. Click "Sign Up" to create a new account
3. Fill in your details and create an account
4. Check your email for a confirmation link (if email is configured)
5. Log in with your credentials
6. You should now see the dashboard!

## Project Structure

```
invest_v2/
├── public/                    # Frontend HTML files
│   ├── index.html            # Landing page
│   ├── login.html            # Login page
│   ├── signup.html           # Sign up page
│   ├── invest.html           # Dashboard
│   ├── portfolio.html        # Portfolio view
│   ├── analytics.html        # Analytics page
│   ├── settings.html         # Account settings
│   ├── deposit.html          # Deposit funds
│   └── withdraw.html         # Withdraw funds
├── supabaseAuth.js           # Supabase authentication utilities
├── server.js                 # Express backend server
├── .env                      # Environment variables (UPDATE WITH YOUR CREDENTIALS)
├── .env.example              # Example environment file
└── supabase_schema.sql       # Database schema
```

## Database Schema Overview

### users table
Stores user profile information:
- `id` - User ID (from auth.users)
- `full_name` - User's full name
- `email` - User's email
- `balance` - Available balance
- `invested` - Total invested amount
- `growth` - Total earnings/growth
- `created_at` - Account creation date

### transactions table
Stores all financial transactions:
- `id` - Transaction ID
- `user_id` - User who made the transaction
- `type` - Transaction type (deposit, withdrawal, investment)
- `amount` - Transaction amount
- `status` - Transaction status (completed, pending, failed)
- `details` - Additional details (JSON)
- `created_at` - Transaction date

### investments table
Stores investment records:
- `id` - Investment ID
- `user_id` - User who made the investment
- `plan_type` - Investment plan (standard, premium, elite)
- `amount` - Investment amount
- `status` - Investment status (active, completed)
- `created_at` - Investment date

## Key Features

✅ **User Authentication** - Secure sign up and login with Supabase Auth
✅ **Real-time Database** - All data synced with Supabase
✅ **Investment Plans** - Three tiers: Standard, Premium, Elite
✅ **Portfolio Tracking** - View all investments and transactions
✅ **Analytics Dashboard** - Charts and growth visualization
✅ **Secure Transactions** - Deposit and withdrawal functionality
✅ **Row Level Security** - Users can only see their own data

## Troubleshooting

### "Missing Supabase credentials" error
- Make sure you've updated the `.env` file with your actual Supabase URL and key
- Restart your server after updating `.env`

### "Connection refused" error
- Make sure the server is running: `node server.js`
- Check that port 5000 is not in use

### "Authentication failed" error
- Verify your Supabase credentials are correct
- Check that the database schema has been created
- Make sure Row Level Security policies are enabled

### Users can't sign up
- Check that the `users` table exists in your Supabase project
- Verify that email confirmation is enabled in Supabase Auth settings
- Check the browser console for specific error messages

## Security Notes

🔒 **Never commit your `.env` file to version control**
🔒 **Keep your Supabase keys private**
🔒 **Use Row Level Security policies (already configured)**
🔒 **Regularly update dependencies**

## Next Steps

1. Customize the app branding and colors
2. Add more investment plans or features
3. Integrate a payment gateway for real deposits
4. Set up email notifications
5. Deploy to production (Vercel, Netlify, or your own server)

## Support

For issues or questions:
- Check the Supabase documentation: https://supabase.com/docs
- Review the browser console for error messages
- Check the server logs for backend issues

## License

This project is provided as-is for educational purposes.
