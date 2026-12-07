import { useState } from 'react';
import { motion } from 'framer-motion';

const TransactionForm = ({ onAddTransaction }) => {
  const [type, setType] = useState('pengeluaran');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const categories = {
    pemasukan: ['Gaji', 'Freelance', 'Bonus', 'Investasi', 'Lainnya'],
    pengeluaran: ['Makanan', 'Transportasi', 'Hiburan', 'Tagihan', 'Belanja', 'Lainnya']
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || !category) return;
    
    onAddTransaction({
      type,
      amount: parseFloat(amount),
      category,
      note,
      date: new Date(date).toISOString()
    });

    setAmount('');
    setCategory('');
    setNote('');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="neu-box neu-bright"
      style={{ backgroundColor: 'var(--accent)', color: '#1a1a1a' }}
    >
      <h3>Tambah Transaksi Baru</h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold' }}>
            <input 
              type="radio" 
              name="type" 
              value="pemasukan" 
              checked={type === 'pemasukan'}
              onChange={() => setType('pemasukan')}
            /> Pemasukan
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold' }}>
            <input 
              type="radio" 
              name="type" 
              value="pengeluaran" 
              checked={type === 'pengeluaran'}
              onChange={() => setType('pengeluaran')}
            /> Pengeluaran
          </label>
        </div>

        <div>
          <label className="neu-label">Jumlah (Rp)</label>
          <input 
            type="number" 
            className="neu-input" 
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0"
            required 
          />
        </div>

        <div>
          <label className="neu-label">Kategori</label>
          <select 
            className="neu-input" 
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
            style={{ appearance: 'none' }}
          >
            <option value="" disabled>Pilih Kategori</option>
            {categories[type].map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="neu-label">Tanggal Transaksi</label>
          <input 
            type="date" 
            className="neu-input" 
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="neu-label">Catatan (Opsional)</label>
          <input 
            type="text" 
            className="neu-input" 
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Keterangan..."
          />
        </div>

        <motion.button 
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit" 
          className="neu-button" 
        >
          Simpan Transaksi
        </motion.button>
      </form>
    </motion.div>
  );
};

export default TransactionForm;
