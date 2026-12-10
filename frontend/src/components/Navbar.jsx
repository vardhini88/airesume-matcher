import { Link, useNavigate } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.navContainer}>
        <Link to="/" style={styles.brand}>
          AI Resume Matcher
        </Link>

        <div style={styles.links}>
          {token ? (
            <>
              <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
                Hi, {user?.name || 'User'}
              </span>
              <Link to="/dashboard" style={styles.link}>Dashboard</Link>
              <Link to="/history" style={styles.link}>History</Link>
              <button onClick={handleLogout} style={styles.logoutBtn}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={styles.link}>Login</Link>
              <Link to="/register" style={styles.link}>Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    backgroundColor: '#0f172a',
    padding: '1rem 0',
    color: '#ffffff',
  },
  navContainer: {
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '0 1.25rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brand: {
    color: '#ffffff',
    fontSize: '1.25rem',
    fontWeight: '700',
    textDecoration: 'none',
  },
  links: {
    display: 'flex',
    gap: '1.25rem',
    alignItems: 'center',
  },
  link: {
    color: '#e2e8f0',
    textDecoration: 'none',
    fontSize: '0.95rem',
    fontWeight: '500',
  },
  logoutBtn: {
    backgroundColor: '#ef4444',
    color: '#ffffff',
    border: 'none',
    padding: '0.4rem 0.85rem',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: '600',
  },
};

export default Navbar;