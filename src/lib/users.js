// Hardcoded users, as allowed by the brief. No real auth system.
// ids match the rows in the `employees` table (see supabase/seed.sql).
export const DEMO_PASSWORD = 'crystal123';

export const MANAGER = {
  id: 'mgr-01',
  role: 'manager',
  name: 'Priya Raghavan',
  email: 'priya@crystal.demo',
  title: 'Engineering & Operations Manager',
  department: 'Leadership',
};

export const EMPLOYEES = [
  { id: 'emp-01', name: 'Aarav Sharma', email: 'aarav@crystal.demo', title: 'Frontend Developer', department: 'Engineering' },
  { id: 'emp-02', name: 'Ananya Iyer', email: 'ananya@crystal.demo', title: 'UI/UX Designer', department: 'Design' },
  { id: 'emp-03', name: 'Rohan Mehta', email: 'rohan@crystal.demo', title: 'Backend Developer', department: 'Engineering' },
  { id: 'emp-04', name: 'Sneha Kulkarni', email: 'sneha@crystal.demo', title: 'QA Engineer', department: 'Engineering' },
  { id: 'emp-05', name: 'Karthik Reddy', email: 'karthik@crystal.demo', title: 'DevOps Engineer', department: 'Engineering' },
  { id: 'emp-06', name: 'Divya Nair', email: 'divya@crystal.demo', title: 'Product Analyst', department: 'Product' },
  { id: 'emp-07', name: 'Arjun Patel', email: 'arjun@crystal.demo', title: 'Full-Stack Developer', department: 'Engineering' },
  { id: 'emp-08', name: 'Meera Joshi', email: 'meera@crystal.demo', title: 'Content Strategist', department: 'Marketing' },
  { id: 'emp-09', name: 'Vikram Singh', email: 'vikram@crystal.demo', title: 'Sales Executive', department: 'Sales' },
  { id: 'emp-10', name: 'Pooja Desai', email: 'pooja@crystal.demo', title: 'HR Executive', department: 'People' },
  { id: 'emp-11', name: 'Rahul Verma', email: 'rahul@crystal.demo', title: 'Mobile Developer', department: 'Engineering' },
  { id: 'emp-12', name: 'Neha Gupta', email: 'neha@crystal.demo', title: 'Data Analyst', department: 'Product' },
  { id: 'emp-13', name: 'Siddharth Rao', email: 'siddharth@crystal.demo', title: 'Solutions Architect', department: 'Engineering' },
  { id: 'emp-14', name: 'Kavya Menon', email: 'kavya@crystal.demo', title: 'Customer Success Lead', department: 'Support' },
  { id: 'emp-15', name: 'Aditya Kapoor', email: 'aditya@crystal.demo', title: 'Business Analyst', department: 'Product' },
  { id: 'emp-16', name: 'Ishita Bose', email: 'ishita@crystal.demo', title: 'Marketing Executive', department: 'Marketing' },
  { id: 'emp-17', name: 'Manish Yadav', email: 'manish@crystal.demo', title: 'Support Engineer', department: 'Support' },
  { id: 'emp-18', name: 'Lakshmi Narayanan', email: 'lakshmi@crystal.demo', title: 'Finance Associate', department: 'Finance' },
  { id: 'emp-19', name: 'Farhan Qureshi', email: 'farhan@crystal.demo', title: 'Security Engineer', department: 'Engineering' },
  { id: 'emp-20', name: 'Tanvi Shetty', email: 'tanvi@crystal.demo', title: 'Operations Coordinator', department: 'Operations' },
];

export const USERS = [
  MANAGER,
  ...EMPLOYEES.map((e) => ({ ...e, role: 'employee' })),
].map((u) => ({ ...u, password: DEMO_PASSWORD }));

export function authenticate(email, password) {
  const e = (email || '').trim().toLowerCase();
  return USERS.find((u) => u.email === e && u.password === password) || null;
}

export const findUser = (id) => USERS.find((u) => u.id === id) || null;
