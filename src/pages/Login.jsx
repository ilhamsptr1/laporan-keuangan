import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, enterDemo } = useAuth();
  const navigate = useNavigate();

  const handleDemo = () => {
    enterDemo();
    navigate('/');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError('Gagal masuk. Periksa email dan password Anda.');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="neu-box auth-box"
      style={{ maxWidth: '400px', margin: '4rem auto', backgroundColor: 'var(--success)' }}
    >
      <h2 className="text-center" style={{ color: '#1a1a1a' }}>Masuk</h2>
      {error && (
        <div className="neu-box" style={{ backgroundColor: 'var(--danger)', color: 'white', padding: '0.75rem', marginBottom: '1rem', border: '2px solid #1a1a1a' }}>
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label className="neu-label" style={{ color: '#1a1a1a' }}>Email</label>
          <input 
            type="email" 
            className="neu-input" 
            style={{ backgroundColor: '#fff', color: '#1a1a1a', borderColor: '#1a1a1a' }}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required 
          />
        </div>
        <div>
          <label className="neu-label" style={{ color: '#1a1a1a' }}>Password</label>
          <input 
            type="password" 
            className="neu-input" 
            style={{ backgroundColor: '#fff', color: '#1a1a1a', borderColor: '#1a1a1a' }}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required 
          />
        </div>
        <motion.button 
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit" 
          className="neu-button mt-4" 
          style={{ width: '100%' }}
        >
          Masuk Sekarang
        </motion.button>
      </form>
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="button"
        onClick={handleDemo}
        className="neu-button"
        style={{ width: '100%', marginTop: '0.75rem', backgroundColor: '#fff', color: '#1a1a1a' }}
      >
        Coba Mode Demo (Tanpa Daftar)
      </motion.button>
      <div className="text-center mt-4" style={{ fontWeight: '600', color: '#1a1a1a' }}>
        Belum punya akun? <Link to="/register" style={{ color: '#1a1a1a' }}>Daftar di sini</Link>
      </div>
    </motion.div>
  );
};

export default Login;
