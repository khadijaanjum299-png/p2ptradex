import React from 'react';
import { motion } from 'framer-motion';
import { FiShoppingCart, FiClock } from 'react-icons/fi';

const soldData = [
  { id: 101, name: 'Digital Dream #44', price: '1.2', buyer: '0x7a8b...9c0d', seller: '0x1a2b...3c4d', time: '2 min ago' },
  { id: 102, name: 'Crypto Gem #77', price: '3.5', buyer: '0x9e8f...7a6b', seller: '0x5c4d...3e2f', time: '5 min ago' },
  { id: 103, name: 'Pixel Art #21', price: '0.8', buyer: '0x3a4b...5c6d', seller: '0x7e8f...9a0b', time: '12 min ago' },
  { id: 104, name: 'Ether Crystal #09', price: '2.1', buyer: '0x1c2d...3e4f', seller: '0x5a6b...7c8d', time: '18 min ago' },
  { id: 105, name: 'Neon Fox #66', price: '4.5', buyer: '0x9a0b...1c2d', seller: '0x3e4f...5a6b', time: '25 min ago' },
  { id: 106, name: 'Data Fragment #33', price: '0.3', buyer: '0x7c8d...9e0f', seller: '0x1a2b...3c4d', time: '31 min ago' },
];

export default function RecentlySold() {
  return (
    <section className="homepage-section">
      <div className="section-header">
        <h2 className="gradient-text"><FiShoppingCart style={{ display: 'inline', marginRight: '12px' }} />Recently Sold</h2>
        <p>Latest transactions on the marketplace</p>
      </div>
      <div className="assets-list">
        {soldData.map((item, index) => (
          <motion.div
            key={item.id}
            className="asset-row glass"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            viewport={{ once: true }}
          >
            <div className="asset-row-info">
              <span className="asset-row-id">#{item.id}</span>
              <span style={{ fontWeight: 600 }}>{item.name}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                {item.seller.slice(0, 6)}... → {item.buyer.slice(0, 6)}...
              </span>
              <span style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>{item.price} ETH</span>
              <span style={{ color: 'var(--text-muted)', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <FiClock /> {item.time}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
