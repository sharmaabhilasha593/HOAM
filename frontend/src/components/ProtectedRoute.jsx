import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Wraps a route. Redirects to /login if no one is logged in, or to a
// not-authorized message if the logged-in role isn't in `allow`.
// NOTE: this only hides UI. The real access control is the backend's
// roleMiddleware — this component can be bypassed by anyone reading the
// client bundle, so it must never be the only line of defense.
const ProtectedRoute = ({ allow, children }) => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (allow && !allow.includes(user.role)) {
    return (
      <div className="page">
        <div className="card">
          <h2>Not authorized</h2>
          <p className="help-text">Your role ({user.role}) doesn't have access to this page.</p>
        </div>
      </div>
    );
  }
  return children;
};

export default ProtectedRoute;