import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import EmployeeDashboard from './pages/EmployeeDashboard';
import COIForm from './pages/COIForm';
import LegalDashboard from './pages/LegalDashboard';

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-500 text-sm">Loading...</p>
      </div>
    </div>
  );
}

function ProtectedRoute({ children, requiredRole }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to={user.role === 'LEGAL' ? '/legal' : '/dashboard'} replace />;
  }
  return children;
}

function AppRoutes() {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;

  const home = user?.role === 'LEGAL' ? '/legal' : '/dashboard';

  return (
    <>
      {user && <Navbar />}
      <Routes>
        <Route path="/login" element={user ? <Navigate to={home} replace /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to={home} replace /> : <Register />} />
        <Route
          path="/dashboard"
          element={<ProtectedRoute requiredRole="EMPLOYEE"><EmployeeDashboard /></ProtectedRoute>}
        />
        <Route
          path="/disclose"
          element={<ProtectedRoute requiredRole="EMPLOYEE"><COIForm /></ProtectedRoute>}
        />
        <Route
          path="/legal"
          element={<ProtectedRoute requiredRole="LEGAL"><LegalDashboard /></ProtectedRoute>}
        />
        <Route path="*" element={<Navigate to={user ? home : '/login'} replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
