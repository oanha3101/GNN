import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAppStore } from './store/useAppStore';
import LoginPage from './components/pages/LoginPage';
import Dashboard from './components/pages/Dashboard';
import LandingPage from './components/pages/LandingPage';
import AdminLayout from './components/admin/AdminLayout';

/**
 * GNN Vision — Main App Component
 * Implementing Routing based on GNN_VISION_SYSTEM_DESIGN.md
 */
export default function App() {
  const { isAuthenticated } = useAppStore();

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={isAuthenticated ? <Navigate to="/app" /> : <LoginPage />} />
        
        {/* Protected App Routes */}
        <Route 
          path="/app/*" 
          element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} 
        />
        
        {/* Admin Routes (Super Admin only in production) */}
        <Route 
          path="/admin/*" 
          element={isAuthenticated ? <AdminLayout /> : <Navigate to="/login" />} 
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

