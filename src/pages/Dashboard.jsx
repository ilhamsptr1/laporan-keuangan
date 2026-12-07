import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, query, where, onSnapshot, addDoc, deleteDoc, doc, setDoc, updateDoc } from 'firebase/firestore';
import TransactionForm from '../components/TransactionForm';
import TransactionList from '../components/TransactionList';
import { motion, AnimatePresence } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Download, Target, Edit2, Check, X, Search, TrendingDown, Flame, RotateCcw } from 'lucide-react';

const COLORS = ['#FFD500', '#FF90E8', '#23A094', '#90A8ED', '#B2FBA5', '#FF5C5C'];
const DEMO_TX_KEY = 'keuanganku_demo_tx_v1';
const DEMO_TARGET_KEY = 'keuanganku_demo_target_v1';

function buildDefaultDemoTx() {
  const now = new Date();
  const makeDate = (daysAgo) => new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate() - daysAgo)).toISOString();
  return [
    { id: 'demo-1', type: 'pemasukan', category: 'Gaji', amount: 6500000, note: 'Gaji Bulanan', date: makeDate(6) },
    { id: 'demo-2', type: 'pemasukan', category: 'Freelance', amount: 1850000, note: 'Proyek Landing Page Web', date: makeDate(4) },
    { id: 'demo-3', type: 'pengeluaran', category: 'Makanan', amount: 680000, note: 'Belanja mingguan & makan siang', date: makeDate(3) },
    { id: 'demo-4', type: 'pengeluaran', category: 'Tagihan', amount: 1150000, note: 'Kos, listrik & internet', date: makeDate(2) },
    { id: 'demo-5', type: 'pengeluaran', category: 'Transportasi', amount: 340000, note: 'BBM & KRL bulanan', date: makeDate(1) },
    { id: 'demo-6', type: 'pengeluaran', category: 'Hiburan', amount: 225000, note: 'Nonton bioskop & ngopi', date: makeDate(0) },
  ];
}

const DEFAULT_DEMO_TARGET = { name: 'Dana Darurat & Upgrade Laptop', amount: 10000000 };

const Dashboard = () => {
  const { user, isDemo } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterMonth, setFilterMonth] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Target Tabungan State
  const [savingsTarget, setSavingsTarget] = useState({ name: '', amount: 0 });
  const [isEditingTarget, setIsEditingTarget] = useState(false);
  const [newTargetName, setNewTargetName] = useState('');
  const [newTargetAmount, setNewTargetAmount] = useState('');

  useEffect(() => {
    if (!user) return;

    if (isDemo) {
      try {
        const rawTx = localStorage.getItem(DEMO_TX_KEY);
        const parsedTx = rawTx ? JSON.parse(rawTx) : buildDefaultDemoTx();
        setTransactions(Array.isArray(parsedTx) && parsedTx.length ? parsedTx : buildDefaultDemoTx());
        const rawTarget = localStorage.getItem(DEMO_TARGET_KEY);
        setSavingsTarget(rawTarget ? JSON.parse(rawTarget) : DEFAULT_DEMO_TARGET);
      } catch {
        setTransactions(buildDefaultDemoTx());
        setSavingsTarget(DEFAULT_DEMO_TARGET);
      }
      setLoading(false);
      return;
    }

    const qTransactions = query(
      collection(db, 'transactions'),
      where('userId', '==', user.uid)
    );

    const unsubTransactions = onSnapshot(qTransactions, (querySnapshot) => {
      const data = [];
      querySnapshot.forEach((d) => {
        data.push({ id: d.id, ...d.data() });
      });
      data.sort((a, b) => new Date(b.date) - new Date(a.date));
      setTransactions(data);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching transactions: ", error);
      setLoading(false);
    });

    const unsubSettings = onSnapshot(doc(db, 'userSettings', user.uid), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setSavingsTarget({
          name: data.targetName || '',
          amount: data.savingsTarget || 0
        });
      }
    });

    return () => {
      unsubTransactions();
      unsubSettings();
    };
  }, [user, isDemo]);

  const saveDemoTx = (next) => {
    const sorted = [...next].sort((a, b) => new Date(b.date) - new Date(a.date));
    setTransactions(sorted);
    try {
      localStorage.setItem(DEMO_TX_KEY, JSON.stringify(sorted));
    } catch {
      // Ignore storage error
    }
  };

  const resetDemoData = () => {
    const fresh = buildDefaultDemoTx();
    saveDemoTx(fresh);
    setSavingsTarget(DEFAULT_DEMO_TARGET);
    try {
      localStorage.setItem(DEMO_TARGET_KEY, JSON.stringify(DEFAULT_DEMO_TARGET));
    } catch {
      // Ignore
    }
  };

  const handleAddTransaction = async (transaction) => {
    if (!user) return;
    if (isDemo) {
      saveDemoTx([{ ...transaction, id: `demo-${Date.now()}` }, ...transactions]);
      return;
    }
    try {
      await addDoc(collection(db, 'transactions'), {
        ...transaction,
        userId: user.uid
      });
    } catch (error) {
      console.error("Error adding document: ", error);
      alert("Gagal menambah transaksi.");
    }
  };

  const handleDeleteTransaction = async (id) => {
    if (isDemo) {
      saveDemoTx(transactions.filter((t) => t.id !== id));
      return;
    }
    try {
      await deleteDoc(doc(db, 'transactions', id));
    } catch (error) {
      console.error("Error deleting document: ", error);
    }
  };

  const handleEditTransaction = async (id, updatedData) => {
    const dataToSave = { ...updatedData, amount: parseFloat(updatedData.amount) };
    if (updatedData.date && !updatedData.date.includes('T')) {
      dataToSave.date = new Date(updatedData.date).toISOString();
    }
    if (isDemo) {
      saveDemoTx(transactions.map((t) => (t.id === id ? { ...t, ...dataToSave } : t)));
      return;
    }
    try {
      await updateDoc(doc(db, 'transactions', id), dataToSave);
    } catch (error) {
      console.error("Error updating document: ", error);
    }
  };

  const handleSaveTarget = async () => {
    if (!user) return;
    const val = parseFloat(newTargetAmount);
    if (isNaN(val) || val <= 0) return setIsEditingTarget(false);

    if (isDemo) {
      const nextTarget = { name: newTargetName || 'Tabungan Saya', amount: val };
      setSavingsTarget(nextTarget);
      try {
        localStorage.setItem(DEMO_TARGET_KEY, JSON.stringify(nextTarget));
      } catch {
        // Ignore
      }
      setIsEditingTarget(false);
      return;
    }
    
    try {
      await setDoc(doc(db, 'userSettings', user.uid), {
        savingsTarget: val,
        targetName: newTargetName || 'Tabungan Saya'
      }, { merge: true });
      setIsEditingTarget(false);
    } catch (error) {
      console.error("Error saving target: ", error);
    }
  };

  // --- DATA CALCULATIONS ---

  // Filter by month
  const filteredTransactions = transactions.filter(t => {
    if (filterMonth === 'all') return true;
    const tDate = new Date(t.date);
    const monthString = `${tDate.getFullYear()}-${String(tDate.getMonth() + 1).padStart(2, '0')}`;
    return monthString === filterMonth;
  });

  // Search filter (applied on top of month filter)
  const searchedTransactions = filteredTransactions.filter(t => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (t.category && t.category.toLowerCase().includes(q)) ||
      (t.note && t.note.toLowerCase().includes(q)) ||
      (t.type && t.type.toLowerCase().includes(q))
    );
  });

  const totalIncome = filteredTransactions
    .filter(t => t.type === 'pemasukan')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalExpense = filteredTransactions
    .filter(t => t.type === 'pengeluaran')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const balance = totalIncome - totalExpense;

  // All-time balance for savings target
  const allTimeIncome = transactions
    .filter(t => t.type === 'pemasukan')
    .reduce((acc, curr) => acc + curr.amount, 0);
  const allTimeExpense = transactions
    .filter(t => t.type === 'pengeluaran')
    .reduce((acc, curr) => acc + curr.amount, 0);
  const allTimeBalance = allTimeIncome - allTimeExpense;

  // Savings target progress
  const progressPercent = savingsTarget.amount > 0 ? Math.min(100, Math.max(0, (allTimeBalance / savingsTarget.amount) * 100)) : 0;

  // Estimation: how long to reach target
  let estimationText = '';
  if (savingsTarget.amount > 0 && allTimeBalance < savingsTarget.amount && transactions.length > 0) {
    const sortedDates = transactions.map(t => new Date(t.date)).sort((a, b) => a - b);
    const firstDate = sortedDates[0];
    const now = new Date();
    const monthsActive = Math.max(1, (now.getFullYear() - firstDate.getFullYear()) * 12 + (now.getMonth() - firstDate.getMonth()));
    const avgMonthlySaving = allTimeBalance / monthsActive;
    
    if (avgMonthlySaving > 0) {
      const remaining = savingsTarget.amount - allTimeBalance;
      const monthsLeft = Math.ceil(remaining / avgMonthlySaving);
      if (monthsLeft <= 1) {
        estimationText = `Estimasi tercapai dalam kurang dari 1 bulan! (Rata-rata tabungan: Rp ${Math.round(avgMonthlySaving).toLocaleString('id-ID')}/bulan)`;
      } else {
        estimationText = `Estimasi tercapai dalam ${monthsLeft} bulan (Rata-rata tabungan: Rp ${Math.round(avgMonthlySaving).toLocaleString('id-ID')}/bulan)`;
      }
    } else {
      estimationText = 'Rata-rata tabungan Anda masih negatif. Coba kurangi pengeluaran!';
    }
  } else if (savingsTarget.amount > 0 && allTimeBalance >= savingsTarget.amount) {
    estimationText = 'Selamat! Target tabungan Anda sudah tercapai!';
  }

  // Biggest Expense This Month
  const currentMonth = new Date();
  const currentMonthStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}`;
  const thisMonthExpenses = transactions
    .filter(t => {
      if (t.type !== 'pengeluaran') return false;
      const tDate = new Date(t.date);
      const ms = `${tDate.getFullYear()}-${String(tDate.getMonth() + 1).padStart(2, '0')}`;
      return ms === currentMonthStr;
    })
    .sort((a, b) => b.amount - a.amount);
  const biggestExpense = thisMonthExpenses.length > 0 ? thisMonthExpenses[0] : null;

  // Prepare Data for Pie Chart
  const expenseDataMap = {};
  filteredTransactions.forEach(t => {
    if (t.type === 'pengeluaran') {
      expenseDataMap[t.category] = (expenseDataMap[t.category] || 0) + t.amount;
    }
  });
  
  const pieChartData = Object.keys(expenseDataMap).map(category => ({
    name: category,
    value: expenseDataMap[category]
  }));

  // Prepare Data for Bar Chart
  const barChartData = [
    {
      name: filterMonth === 'all' ? 'Semua Waktu' : new Date(filterMonth + '-01').toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }),
      Pemasukan: totalIncome,
      Pengeluaran: totalExpense
    }
  ];

  // CSV Export Utility
  const exportToCSV = () => {
    if (filteredTransactions.length === 0) return alert("Tidak ada data untuk diunduh");
    
    const headers = ['Tanggal', 'Tipe', 'Kategori', 'Jumlah (Rp)', 'Catatan'];
    const csvRows = [headers.join(',')];

    filteredTransactions.forEach(t => {
      const date = new Date(t.date).toLocaleDateString('id-ID');
      const row = [date, t.type, t.category, t.amount, `"${t.note || ''}"`];
      csvRows.push(row.join(','));
    });

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Laporan_Keuangan_${filterMonth === 'all' ? 'Semua' : filterMonth}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', marginTop: '4rem' }}>
        <motion.h2 
          animate={{ opacity: [0.5, 1, 0.5] }} 
          transition={{ repeat: Infinity, duration: 1.5 }}
        >
          Memuat data...
        </motion.h2>
      </div>
    );
  }

  return (
    <div style={{ marginTop: '1rem' }}>
      {isDemo && (
        <div
          className="neu-box"
          style={{
            marginBottom: '1.25rem',
            padding: '0.85rem 1rem',
            backgroundColor: 'var(--primary)',
            color: '#1a1a1a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div style={{ fontSize: '0.9rem', fontWeight: '600' }}>
            Mode Demo Aktif: coba tambah, edit, hapus transaksi &amp; unduh CSV langsung. Data tersimpan di browser Anda.
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="neu-button"
              onClick={resetDemoData}
              style={{ padding: '0.4rem 0.75rem', fontSize: '0.82rem', backgroundColor: '#fff', color: '#1a1a1a' }}
            >
              <RotateCcw size={14} /> Reset Demo
            </button>
            <Link
              to="/login"
              className="neu-button"
              style={{ padding: '0.4rem 0.75rem', fontSize: '0.82rem', backgroundColor: '#1a1a1a', color: '#fff' }}
            >
              Masuk / Daftar
            </Link>
          </div>
        </div>
      )}
      
      {/* Top Bar: Filter & Export */}
      <div className="dashboard-top-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: '1 1 auto', minWidth: 0 }}>
          <label className="neu-label" style={{ marginBottom: 0, flexShrink: 0 }}>Bulan:</label>
          <select 
            className="neu-input" 
            style={{ width: 'auto', padding: '0.5rem 0.75rem', minWidth: 0, flex: '1 1 auto', maxWidth: '220px' }}
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
          >
            <option value="all">Semua Waktu</option>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => {
              const d = new Date();
              d.setMonth(d.getMonth() - i);
              const val = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
              const label = d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
              return <option key={val} value={val}>{label}</option>;
            })}
          </select>
        </div>
        
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="neu-button" 
          onClick={exportToCSV}
          style={{ backgroundColor: 'var(--panel-bg)', color: 'var(--text-color)', flexShrink: 0 }}
        >
          <Download size={18} /> <span className="hide-mobile">Download</span> CSV
        </motion.button>
      </div>

      {/* Target Tabungan Card */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="neu-box"
        style={{ marginBottom: '2rem', backgroundColor: 'var(--panel-bg)' }}
      >
        <div className="target-tabungan-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Target size={28} color="var(--primary)" />
            <div>
              <h2 style={{ margin: 0 }}>Target Tabungan</h2>
              {savingsTarget.name && !isEditingTarget && (
                <p style={{ margin: '0.25rem 0 0 0', fontWeight: 'bold', opacity: 0.7 }}>{savingsTarget.name}</p>
              )}
            </div>
          </div>
          
          {isEditingTarget ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '100%', maxWidth: '400px' }}>
              <input 
                type="text" 
                className="neu-input"
                style={{ padding: '0.5rem' }}
                placeholder="Menabung untuk apa? (misal: Beli Laptop)"
                value={newTargetName}
                onChange={(e) => setNewTargetName(e.target.value)}
                autoFocus
              />
              <input 
                type="number" 
                className="neu-input"
                style={{ padding: '0.5rem' }}
                placeholder="Target nominal (Rp)"
                value={newTargetAmount}
                onChange={(e) => setNewTargetAmount(e.target.value)}
              />
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="neu-button" style={{ padding: '0.5rem 1rem', backgroundColor: 'var(--success)', flex: 1 }} onClick={handleSaveTarget}><Check size={18} /> Simpan</button>
                <button className="neu-button" style={{ padding: '0.5rem 1rem', backgroundColor: 'var(--danger)', flex: 1 }} onClick={() => setIsEditingTarget(false)}><X size={18} /> Batal</button>
              </div>
            </div>
          ) : (
            <div className="target-actions" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <h3 style={{ margin: 0 }}>Rp {savingsTarget.amount.toLocaleString('id-ID')}</h3>
              <button 
                className="neu-button" 
                style={{ padding: '0.5rem 0.75rem', backgroundColor: 'var(--accent)' }}
                onClick={() => {
                  setNewTargetName(savingsTarget.name);
                  setNewTargetAmount(savingsTarget.amount);
                  setIsEditingTarget(true);
                }}
              >
                <Edit2 size={16} /> Edit
              </button>
            </div>
          )}
        </div>
        
        {/* Progress Bar */}
        <div style={{ width: '100%', height: '28px', backgroundColor: '#e0e0e0', borderRadius: '14px', border: '2px solid var(--border-color)', overflow: 'hidden', position: 'relative' }}>
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            style={{ 
              height: '100%', 
              background: progressPercent >= 100 
                ? 'linear-gradient(90deg, var(--success), var(--tertiary))' 
                : 'linear-gradient(90deg, var(--primary), var(--secondary))',
              borderRight: progressPercent > 0 && progressPercent < 100 ? '2px solid var(--border-color)' : 'none'
            }}
          />
          <span style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontWeight: 'bold', fontSize: '0.7rem', color: '#1a1a1a', whiteSpace: 'nowrap' }}>
            {progressPercent.toFixed(1)}% Tercapai
          </span>
        </div>

        {/* Estimation */}
        {estimationText && (
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ marginTop: '0.75rem', fontWeight: '600', fontSize: '0.9rem', opacity: 0.8 }}
          >
            {estimationText}
          </motion.p>
        )}
      </motion.div>

      {/* Summary Cards */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}
      >
        <div className="neu-box neu-bright" style={{ backgroundColor: 'var(--primary)', color: '#1a1a1a' }}>
          <h3 style={{ margin: 0, opacity: 0.85 }}>Total Saldo</h3>
          <h1 style={{ margin: '0.5rem 0 0 0', fontSize: 'clamp(1.35rem, 3.5vw, 1.85rem)', wordBreak: 'break-word' }}>Rp {balance.toLocaleString('id-ID')}</h1>
        </div>
        
        <div className="neu-box neu-bright" style={{ backgroundColor: 'var(--success)', color: '#1a1a1a' }}>
          <h3 style={{ margin: 0, opacity: 0.85 }}>Pemasukan</h3>
          <h2 style={{ margin: '0.5rem 0 0 0', fontSize: 'clamp(1.25rem, 3vw, 1.65rem)', wordBreak: 'break-word' }}>Rp {totalIncome.toLocaleString('id-ID')}</h2>
        </div>
        
        <div className="neu-box neu-bright" style={{ backgroundColor: 'var(--secondary)', color: '#1a1a1a' }}>
          <h3 style={{ margin: 0, opacity: 0.85 }}>Pengeluaran</h3>
          <h2 style={{ margin: '0.5rem 0 0 0', fontSize: 'clamp(1.25rem, 3vw, 1.65rem)', wordBreak: 'break-word' }}>Rp {totalExpense.toLocaleString('id-ID')}</h2>
        </div>

        {/* Pengeluaran Terbesar Bulan Ini */}
        <div className="neu-box neu-bright" style={{ backgroundColor: 'var(--danger)', color: '#1a1a1a' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Flame size={20} />
            <h3 style={{ margin: 0, opacity: 0.85 }}>Terbesar Bulan Ini</h3>
          </div>
          {biggestExpense ? (
            <div>
              <h2 style={{ margin: '0 0 0.25rem 0', fontSize: 'clamp(1.25rem, 3vw, 1.65rem)', wordBreak: 'break-word' }}>Rp {biggestExpense.amount.toLocaleString('id-ID')}</h2>
              <p style={{ margin: 0, fontWeight: 'bold', opacity: 0.85, fontSize: '0.88rem' }}>
                {biggestExpense.category} {biggestExpense.note ? `• ${biggestExpense.note}` : ''}
              </p>
            </div>
          ) : (
            <p style={{ margin: 0, fontWeight: 'bold' }}>Belum ada pengeluaran</p>
          )}
        </div>
      </motion.div>

      {/* Chart & Form Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }} className="responsive-grid">
        <style>{`
          @media (max-width: 900px) {
            .responsive-grid {
              grid-template-columns: 1fr !important;
            }
          }
          @media (max-width: 768px) {
            .hide-mobile { display: none !important; }
          }
        `}</style>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Income vs Expense Bar Chart */}
          <div className="neu-box" style={{ backgroundColor: 'var(--panel-bg)' }}>
            <h3 style={{ marginBottom: '1rem', textAlign: 'center' }}>Pemasukan vs Pengeluaran</h3>
            <div style={{ height: '250px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" opacity={0.2} />
                  <XAxis dataKey="name" stroke="var(--text-color)" style={{ fontWeight: 'bold', fontSize: '0.85rem' }} />
                  <YAxis stroke="var(--text-color)" tickFormatter={(v) => {
                    if (v >= 1000000000) return `${(v / 1000000000).toFixed(1)}M`;
                    if (v >= 1000000) return `${(v / 1000000).toFixed(1)}jt`;
                    if (v >= 1000) return `${(v / 1000).toFixed(0)}k`;
                    return v;
                  }} />
                  <RechartsTooltip 
                    formatter={(value) => `Rp ${value.toLocaleString('id-ID')}`} 
                    contentStyle={{ border: '3px solid #1a1a1a', borderRadius: '8px', boxShadow: '4px 4px 0px #1a1a1a', backgroundColor: '#fff', color: '#1a1a1a' }}
                  />
                  <Legend />
                  <Bar dataKey="Pemasukan" fill="#B2FBA5" stroke="#1a1a1a" strokeWidth={2} radius={[4, 4, 0, 0]} minPointSize={5} />
                  <Bar dataKey="Pengeluaran" fill="#FF90E8" stroke="#1a1a1a" strokeWidth={2} radius={[4, 4, 0, 0]} minPointSize={5} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Expense Pie Chart */}
          <div className="neu-box" style={{ backgroundColor: 'var(--panel-bg)' }}>
            <h3 style={{ marginBottom: '1rem', textAlign: 'center' }}>Detail Pengeluaran</h3>
            {pieChartData.length > 0 ? (
              <div style={{ height: '250px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="#1a1a1a"
                      strokeWidth={2}
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      formatter={(value) => `Rp ${value.toLocaleString('id-ID')}`} 
                      contentStyle={{ border: '3px solid #1a1a1a', borderRadius: '8px', boxShadow: '4px 4px 0px #1a1a1a', backgroundColor: '#fff', color: '#1a1a1a' }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div style={{ display: 'flex', height: '250px', alignItems: 'center', justifyContent: 'center', opacity: 0.5 }}>
                <p>Belum ada data pengeluaran</p>
              </div>
            )}
          </div>
        </div>

        <div>
          <TransactionForm onAddTransaction={handleAddTransaction} />
        </div>
      </div>

      {/* Transaction List with Search */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <h2 style={{ marginBottom: 0 }}>Riwayat Transaksi</h2>
          <div style={{ position: 'relative', width: '100%', maxWidth: '300px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5, color: 'var(--text-color)' }} />
            <input 
              type="text"
              className="neu-input"
              style={{ paddingLeft: '2.5rem' }}
              placeholder="Cari kategori atau catatan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <TransactionList 
          transactions={searchedTransactions} 
          onDeleteTransaction={handleDeleteTransaction} 
          onEditTransaction={handleEditTransaction}
        />
      </div>
    </div>
  );
};

export default Dashboard;
