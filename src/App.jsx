import { Suspense, lazy } from 'react';
import { motion } from 'framer-motion';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import { isConfigured } from './lib/supabase.js';
import CrystalCursor from './components/CrystalCursor.jsx';
import { ConfigMissing } from './components/Notices.jsx';
import Login from './pages/Login.jsx';
const ManagerDashboard = lazy(() => import('./pages/ManagerDashboard.jsx'));
const EmployeeDashboard = lazy(() => import('./pages/EmployeeDashboard.jsx'));

const Loading = () => (
  <div className="flex min-h-screen items-center justify-center">
    <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-brand-200 border-t-brand-600" role="status" aria-label="Loading" />
  </div>
);

function Page({ children }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
      {children}
    </motion.div>
  );
}

function Protected({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={user.role === 'manager' ? '/manager' : '/employee'} replace />;
  return <Page><Suspense fallback={<Loading />}>{children}</Suspense></Page>;
}

export default function App() {
  const location = useLocation();
  const { user } = useAuth();
  if (!isConfigured) return <ConfigMissing />;

  return (
    // No exit animation on routes: on sign-out the old page cannot re-render (the user is gone),
    // and waiting for it to animate out left a blank screen instead of the login page.
    <>
      <CrystalCursor />
      <Routes location={location}>
        <Route path="/login" element={<Page><Login /></Page>} />
        <Route path="/manager" element={<Protected role="manager"><ManagerDashboard /></Protected>} />
        <Route path="/employee" element={<Protected role="employee"><EmployeeDashboard /></Protected>} />
        <Route path="*" element={<Navigate to={user ? (user.role === 'manager' ? '/manager' : '/employee') : '/login'} replace />} />
      </Routes>
    </>
  );
}