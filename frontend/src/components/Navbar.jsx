import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logoutUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  return (
    <nav style={{
      background: '#1a56db',
      color: 'white',
      padding: '1rem 0',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <Link to="/" style={{
          fontSize: '1.5rem',
          fontWeight: 'bold',
          color: 'white',
          textDecoration: 'none'
        }}>
          🚂 IRCTC Booking
        </Link>

        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          {user ? (
            <>
              <Link to="/" style={{ color: 'white', textDecoration: 'none', fontWeight: '500' }}>
                Home
              </Link>
              <Link to="/bookings" style={{ color: 'white', textDecoration: 'none', fontWeight: '500' }}>
                My Bookings
              </Link>
              <Link to="/profile" style={{ color: 'white', textDecoration: 'none', fontWeight: '500' }}>
                Profile
              </Link>
              
              {/* Show Admin link only for admin users */}
              {user.role === 'admin' && (
                <Link to="/admin" style={{ 
                  color: 'white', 
                  textDecoration: 'none',
                  background: '#dc2626',
                  padding: '0.5rem 1rem',
                  borderRadius: '4px',
                  fontWeight: 'bold'
                }}>
                  Admin Panel
                </Link>
              )}
              
              <span style={{ 
                color: 'white',
                background: user.role === 'admin' ? '#dc2626' : '#059669',
                padding: '0.4rem 0.8rem',
                borderRadius: '20px',
                fontSize: '0.9rem',
                fontWeight: '600'
              }}>
                {user.name} ({user.role})
              </span>
              
              <button 
                onClick={handleLogout}
                style={{
                  background: 'white',
                  color: '#1a56db',
                  border: 'none',
                  padding: '0.5rem 1.5rem',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '1rem'
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={{ color: 'white', textDecoration: 'none', fontWeight: '500' }}>
                Login
              </Link>
              <Link to="/signup" style={{ 
                color: '#1a56db',
                background: 'white',
                textDecoration: 'none',
                padding: '0.5rem 1.5rem',
                borderRadius: '4px',
                fontWeight: 'bold'
              }}>
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;