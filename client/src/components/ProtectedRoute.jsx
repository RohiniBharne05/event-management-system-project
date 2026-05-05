import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, organizer = false }) {
  const { isAuthenticated, isOrganizer, loading } = useAuth();
  if (loading) return <div className="loader-wrap"><div className="spinner"></div></div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (organizer && !isOrganizer) return <Navigate to="/" replace />;
  return children;
}
