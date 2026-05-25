-- Create the 'users' table to store user profiles
CREATE TABLE public.users (
  id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL PRIMARY KEY,
  full_name text,
  email text UNIQUE,
  balance numeric DEFAULT 0.00,
  invested numeric DEFAULT 0.00,
  growth numeric DEFAULT 0.00,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Enable Row Level Security (RLS) for the 'users' table
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Policy for users to view their own profile
CREATE POLICY "Users can view their own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

-- Policy for users to update their own profile
CREATE POLICY "Users can update their own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- Create the 'transactions' table to store deposit and withdrawal records
CREATE TABLE public.transactions (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  user_id uuid REFERENCES public.users ON DELETE CASCADE NOT NULL,
  type text NOT NULL, -- e.g., 'deposit', 'withdrawal', 'investment'
  amount numeric NOT NULL,
  status text DEFAULT 'completed' NOT NULL,
  details jsonb, -- Store additional transaction details (e.g., payment method, plan_type for investments)
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Enable Row Level Security (RLS) for the 'transactions' table
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Policy for users to view their own transactions
CREATE POLICY "Users can view their own transactions" ON public.transactions
  FOR SELECT USING (auth.uid() = user_id);

-- Policy for users to create their own transactions
CREATE POLICY "Users can create their own transactions" ON public.transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create the 'investments' table to store investment plan details
CREATE TABLE public.investments (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  user_id uuid REFERENCES public.users ON DELETE CASCADE NOT NULL,
  plan_type text NOT NULL, -- e.g., 'standard', 'premium', 'elite'
  amount numeric NOT NULL,
  status text DEFAULT 'active' NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Enable Row Level Security (RLS) for the 'investments' table
ALTER TABLE public.investments ENABLE ROW LEVEL SECURITY;

-- Policy for users to view their own investments
CREATE POLICY "Users can view their own investments" ON public.investments
  FOR SELECT USING (auth.uid() = user_id);

-- Policy for users to create their own investments
CREATE POLICY "Users can create their own investments" ON public.investments
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Set up authentication triggers for new user sign-ups
-- This function will create a new entry in the public.users table when a new user signs up via auth.users
CREATE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, full_name, email)
  VALUES (NEW.id, NEW.raw_user_meta_data->>
'full_name', NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a trigger that fires after a new user is inserted into auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Optional: Add indexes for performance
CREATE INDEX ON public.users (email);
CREATE INDEX ON public.transactions (user_id, created_at);
CREATE INDEX ON public.investments (user_id, created_at);
