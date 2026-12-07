import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Wallet, LogOut, Sun, Moon, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

const Navbar = ({ theme, toggleTheme }) => {
  const { user, isDemo, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      setMobileMenuOpen(false);
      navigate('/login');
    } catch (error) {
      console.error("Failed to log out", error);
    }
  };

  return (
    <nav style={{ 
      borderBottom: 'var(--border-width) solid var(--border-color)',
      backgroundColor: 'var(--panel-bg)',
      padding: '0.75rem 0',
      transition: 'background-color 0.3s ease',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div className="neu-container" style={{ padding: '0 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none', color: 'var(--text-color)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <motion.div whileHover={{ rotate: 20 }} transition={{ type: "spring", stiffness: 300 }}>
            <Wallet size={28} />
          </motion.div>
          <h2 style={{ marginBottom: 0, fontSize: '1.5rem' }}>KeuanganKu</h2>
        </Link>
        
        {/* Desktop Menu */}
        <div className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <motion.button 
            whileHover={{ scale: 1.1, rotate: 15 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleTheme}
            className="neu-button"
            style={{ padding: '0.5rem 0.75rem', backgroundColor: theme === 'dark' ? 'var(--primary)' : '#1a1a1a' }}
          >
            {theme === 'dark' ? <Sun size={20} color="#1a1a1a" /> : <Moon size={20} color="#fff" />}
          </motion.button>

          {user && !isDemo ? (
            <>
              <span style={{ fontWeight: '600', color: 'var(--text-color)', fontSize: '0.9rem', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</span>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleLogout} 
                className="neu-button danger"
                style={{ padding: '0.5rem 1rem' }}
              >
                <LogOut size={18} /> Keluar
              </motion.button>
            </>
          ) : (
            <>
              {isDemo && (
                <span style={{ fontWeight: '700', fontSize: '0.8rem', padding: '0.3rem 0.65rem', borderRadius: '6px', border: '2px solid var(--border-color)', backgroundColor: 'var(--primary)', color: '#1a1a1a' }}>
                  Mode Demo
                </span>
              )}
              <Link to="/login" className="neu-button" style={{ backgroundColor: 'var(--panel-bg)', color: 'var(--text-color)' }}>Login</Link>
              <Link to="/register" className="neu-button">Daftar</Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <div className="mobile-nav-toggle" style={{ display: 'none' }}>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <motion.button 
              whileTap={{ scale: 0.9 }}
              onClick={toggleTheme}
              className="neu-button"
              style={{ padding: '0.4rem 0.6rem', backgroundColor: theme === 'dark' ? 'var(--primary)' : '#1a1a1a' }}
            >
              {theme === 'dark' ? <Sun size={18} color="#1a1a1a" /> : <Moon size={18} color="#fff" />}
            </motion.button>
            <motion.button 
              whileTap={{ scale: 0.9 }}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="neu-button"
              style={{ padding: '0.4rem 0.6rem', backgroundColor: 'var(--panel-bg)' }}
            >
              {mobileMenuOpen ? <X size={22} color="var(--text-color)" /> : <Menu size={22} color="var(--text-color)" />}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="mobile-menu-dropdown"
            style={{ 
              overflow: 'hidden',
              borderTop: '2px solid var(--border-color)',
              backgroundColor: 'var(--panel-bg)',
              padding: '0 1.5rem'
            }}
          >
            <div style={{ padding: '1rem 0', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {user && !isDemo ? (
                <>
                  <span style={{ fontWeight: '600', color: 'var(--text-color)', fontSize: '0.85rem', wordBreak: 'break-all' }}>{user.email}</span>
                  <motion.button 
                    whileTap={{ scale: 0.95 }}
                    onClick={handleLogout} 
                    className="neu-button danger"
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    <LogOut size={18} /> Keluar
                  </motion.button>
                </>
              ) : (
                <>
                  <Link to="/login" className="neu-button" style={{ backgroundColor: 'var(--panel-bg)', color: 'var(--text-color)', width: '100%', justifyContent: 'center' }} onClick={() => setMobileMenuOpen(false)}>Login</Link>
                  <Link to="/register" className="neu-button" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setMobileMenuOpen(false)}>Daftar</Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Media Query Styles */}
      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-nav-toggle { display: flex !important; }
        }
        @media (min-width: 769px) {
          .mobile-menu-dropdown { display: none !important; }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
