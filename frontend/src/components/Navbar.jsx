import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div>
        <span className="brand">Gatehouse Ledger</span>
        {user && <span className="role-tag">{user.role}</span>}
      </div>
      {user && (
        <div className="right">
          <span>{user.name}</span>
          <button className="btn btn-ghost" onClick={handleLogout} style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
            Log out
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
