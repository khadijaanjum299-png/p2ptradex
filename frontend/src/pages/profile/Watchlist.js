import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiHeart, FiTrash2, FiShoppingCart } from 'react-icons/fi';

const mockWatchlist = [
  { id: 1, name: 'Cyber Punk #001', price: '2.5', change: '+5%', image: 'https://picsum.photos/300/200?random=1' },
  { id: 2, name: 'Neon Genesis #042', price: '1.8', change: '-2%', image: 'https://picsum.photos/300/200?random=2' },
  { id: 3, name: 'Digital Soul #007', price: '3.2', change: '+12%', image: 'https://picsum.photos/300/200?random=3' },
];

export default function Watchlist() {
  const [items, setItems] = useState(mockWatchlist);

  const removeItem = (id) => setItems(items.filter(i => i.id !== id));

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title gradient-text"><FiHeart style={{ display: 'inline', marginRight: '12px' }} />Watchlist</h1>
        <p className="page-subtitle">Assets you are tracking</p>
      </motion.div>

      {items.length === 0 ? (
        <div className="empty-state"><p>Your watchlist is empty. Browse the marketplace to add assets.</p></div>
      ) : (
        <div className="featured-grid">
          {items.map((item, i) => (
            <motion.div key={item.id} className="asset-card glass" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }} whileHover={{ y: -10 }}>
              <div className="asset-image-container">
                <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div style={{ padding: '16px' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '8px' }}>{item.name}</h3>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="carousel-price">{item.price} ETH</span>
                  <span style={{ color: item.change.startsWith('+') ? 'var(--accent-green)' : 'var(--accent-red)', fontWeight: 600 }}>{item.change}</span>
                </div>
                <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                  <button className="cta-primary" style={{ flex: 1, padding: '8px', fontSize: '13px' }}><FiShoppingCart /> Buy</button>
                  <button className="watchlist-btn active" onClick={() => removeItem(item.id)} style={{ padding: '8px 12px' }}><FiTrash2 /></button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
