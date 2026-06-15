import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiCheck, FiX, FiShoppingCart, FiTag, FiDollarSign } from 'react-icons/fi';

const mockNotifications = [
  { id: 1, type: 'success', title: 'Purchase Complete', message: 'You bought Asset #123 for 2.5 ETH', time: '2 min ago', read: false },
  { id: 2, type: 'info', title: 'New Listing', message: 'Asset #456 listed for 1.8 ETH', time: '15 min ago', read: false },
  { id: 3, type: 'warning', title: 'Price Drop', message: 'Asset #789 price dropped by 10%', time: '1 hour ago', read: true },
  { id: 4, type: 'success', title: 'Sale Complete', message: 'Your Asset #321 sold for 3.2 ETH', time: '2 hours ago', read: true },
  { id: 5, type: 'info', title: 'Escrow Released', message: 'Funds from sale #555 are available for withdrawal', time: '3 hours ago', read: true },
];

export default function Notifications() {
  const [notifs, setNotifs] = useState(mockNotifications);

  const markRead = (id) => setNotifs(notifs.map(n => n.id === id ? {...n, read: true} : n));
  const markAllRead = () => setNotifs(notifs.map(n => ({...n, read: true})));
  const clearAll = () => setNotifs([]);

  const getIcon = (type) => {
    switch(type) {
      case 'success': return <FiCheck />;
      case 'warning': return <FiDollarSign />;
      case 'info': return <FiTag />;
      default: return <FiShoppingCart />;
    }
  };

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h1 className="page-title gradient-text">Notifications</h1>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button onClick={markAllRead} style={{ background: 'none', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}>Mark All Read</button>
            <button onClick={clearAll} style={{ background: 'none', border: '1px solid var(--accent-red)', color: 'var(--accent-red)', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}><FiX /> Clear</button>
          </div>
        </div>
      </motion.div>

      {notifs.length === 0 ? (
        <div className="empty-state"><p>No notifications</p></div>
      ) : (
        <div>
          {notifs.map((n, i) => (
            <motion.div
              key={n.id}
              className="glass"
              style={{ 
                padding: '20px', 
                marginBottom: '12px', 
                display: 'flex', 
                gap: '16px', 
                alignItems: 'flex-start',
                opacity: n.read ? 0.7 : 1,
                borderLeft: n.read ? 'none' : '3px solid var(--accent-cyan)'
              }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <div className={`notification-icon ${n.type}`}>{getIcon(n.type)}</div>
              <div style={{ flex: 1 }}>
                <h4 style={{ marginBottom: '4px' }}>{n.title}</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>{n.message}</p>
                <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{n.time}</span>
              </div>
              {!n.read && (
                <button onClick={() => markRead(n.id)} style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', cursor: 'pointer', fontSize: '12px' }}>
                  Mark read
                </button>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
