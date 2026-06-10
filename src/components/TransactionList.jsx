import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Trash2, Calendar, Edit2, Check, X } from 'lucide-react';

const TransactionList = ({ transactions, onDeleteTransaction, onEditTransaction }) => {
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ amount: '', category: '', note: '', date: '' });

  const startEdit = (t) => {
    setEditingId(t.id);
    setEditForm({
      amount: t.amount,
      category: t.category,
      note: t.note || '',
      date: t.date ? t.date.split('T')[0] : ''
    });
  };

  const handleSave = (id) => {
    if (onEditTransaction) onEditTransaction(id, editForm);
    setEditingId(null);
  };
  if (transactions.length === 0) {
    return (
      <div className="neu-box" style={{ backgroundColor: 'var(--panel-bg)', textAlign: 'center', padding: '3rem' }}>
        <p style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>Belum ada transaksi.</p>
      </div>
    );
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08
      }
    }
  };

  const item = {
    hidden: { opacity: 0, x: -20 },
    show: { opacity: 1, x: 0 }
  };

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
    >
      {transactions.map((t) => {
        if (editingId === t.id) {
          return (
            <motion.div key={t.id} variants={item} className="neu-box transaction-item" style={{ backgroundColor: 'var(--panel-bg)', display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <input type="number" className="neu-input" style={{ flex: '1 1 120px', padding: '0.5rem' }} value={editForm.amount} onChange={e => setEditForm({...editForm, amount: e.target.value})} placeholder="Jumlah (Rp)" />
                <input type="text" className="neu-input" style={{ flex: '1 1 120px', padding: '0.5rem' }} value={editForm.category} onChange={e => setEditForm({...editForm, category: e.target.value})} placeholder="Kategori" />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <input type="text" className="neu-input" style={{ flex: '2 1 150px', padding: '0.5rem' }} value={editForm.note} onChange={e => setEditForm({...editForm, note: e.target.value})} placeholder="Catatan" />
                <input type="date" className="neu-input" style={{ flex: '1 1 130px', padding: '0.5rem' }} value={editForm.date} onChange={e => setEditForm({...editForm, date: e.target.value})} />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button className="neu-button" style={{ backgroundColor: 'var(--success)', padding: '0.5rem 1rem' }} onClick={() => handleSave(t.id)}><Check size={18}/> Simpan</button>
                <button className="neu-button danger" style={{ padding: '0.5rem 1rem' }} onClick={() => setEditingId(null)}><X size={18}/> Batal</button>
              </div>
            </motion.div>
          );
        }

        return (
        <motion.div 
          key={t.id} 
          variants={item}
          whileHover={{ translateX: 4, translateY: -2 }}
          className="neu-box transaction-item"
          style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            backgroundColor: t.type === 'pemasukan' ? 'var(--success)' : 'var(--secondary)',
            flexWrap: 'wrap',
            gap: '0.75rem',
            padding: '1rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ 
              backgroundColor: '#fff', 
              padding: '0.5rem', 
              borderRadius: 'var(--radius)',
              border: '2px solid #1a1a1a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {t.type === 'pemasukan' ? <ArrowUpRight size={24} color="#1a1a1a" /> : <ArrowDownRight size={24} color="#1a1a1a" />}
            </div>
            <div>
              <h4 style={{ margin: 0, marginBottom: '0.25rem', color: '#1a1a1a' }}>{t.category}</h4>
              <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 'bold', opacity: 0.7, color: '#1a1a1a' }}>{t.note || t.type}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.25rem' }}>
                <Calendar size={12} color="#1a1a1a" opacity={0.6} />
                <span style={{ fontSize: '0.75rem', fontWeight: '600', opacity: 0.6, color: '#1a1a1a' }}>
                  {new Date(t.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
            </div>
          </div>
          <div className="transaction-actions" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <h3 style={{ margin: 0, color: '#1a1a1a' }}>
              {t.type === 'pemasukan' ? '+' : '-'} Rp {t.amount.toLocaleString('id-ID')}
            </h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => startEdit(t)}
                style={{ 
                  background: 'var(--primary)', 
                  color: '#1a1a1a', 
                  border: '2px solid #1a1a1a', 
                  borderRadius: '8px',
                  padding: '0.5rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Edit2 size={18} />
              </motion.button>
              <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => onDeleteTransaction(t.id)}
                style={{ 
                  background: 'var(--danger)', 
                  color: 'white', 
                  border: '2px solid #1a1a1a', 
                  borderRadius: '8px',
                  padding: '0.5rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Trash2 size={18} />
              </motion.button>
            </div>
          </div>
        </motion.div>
        );
      })}
    </motion.div>
  );
};

export default TransactionList;
