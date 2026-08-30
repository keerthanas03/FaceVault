-- Supabase SQL Schema for FaceVault

-- 1. Customers Table
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_no TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  segment TEXT CHECK (segment IN ('Regular', 'VIP', 'HNW', 'Irritated')) DEFAULT 'Regular',
  last_visit TEXT DEFAULT 'Never',
  status TEXT CHECK (status IN ('In Branch', 'Follow-up', 'Closed', 'Escalated')) DEFAULT 'In Branch',
  branch TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  assigned_employee_id UUID REFERENCES employees(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Customer Notes Table
CREATE TABLE customer_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  added_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Issues Table
CREATE TABLE issues (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  customer_name TEXT,
  account_no TEXT,
  department TEXT,
  owner TEXT,
  priority TEXT CHECK (priority IN ('Critical', 'High', 'Medium', 'Low')) DEFAULT 'Medium',
  status TEXT CHECK (status IN ('Open', 'In Progress', 'Resolved', 'Closed')) DEFAULT 'Open',
  description TEXT,
  branch TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Pending Requests Table
CREATE TABLE pending_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer TEXT NOT NULL,
  department TEXT CHECK (department IN ('KYC', 'Priority Banking', 'Corporate')) DEFAULT 'KYC',
  priority TEXT CHECK (priority IN ('critical', 'high', 'medium', 'low')) DEFAULT 'medium',
  status TEXT CHECK (status IN ('Review', 'Pending Docs', 'Awaiting RM')) DEFAULT 'Review',
  description TEXT,
  branch TEXT,
  updated TEXT DEFAULT 'Just now',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Notifications Table
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT CHECK (type IN ('alert', 'info', 'warning', 'success')) DEFAULT 'info',
  recipient TEXT, -- Branch name or User ID
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Employees/Profiles Table
CREATE TABLE employees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT,
  branch TEXT,
  preferences JSONB DEFAULT '{
    "emailNotifications": true,
    "pushNotifications": true,
    "smsAlerts": true,
    "darkMode": false,
    "compactView": false,
    "showTooltips": true
  }',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
