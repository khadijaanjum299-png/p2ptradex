import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiActivity, FiZap } from 'react-icons/fi';

const mockActivities = [
  { type: 'buy', asset: 'Cyber Punk #001', price: '2.5', user: '0x7a8b...', time: 'Now' },
  { type: 'list', asset: 'Neon Genesis #042', price: '1.8', user: '0x9c0d...', time: 'Now' },
  { type: 'sell', asset: 'Digital Soul #007', price: '3.2', user: '0x1e2f...', time: '1m ago' },
  { type: 'buy', asset: 'Matrix Token #099', price: '0.9', user: '0x3a4b...', time: '1m ago' },
  { type: 'list', asset: 'Quantum Bit #015', price: '4.1', user: '0x5c6d...', time: '2m ago' },
  { type: 'sell', asset: 'Ether Wave #077', price: '1.5', user: '0x7e8f...', time: '2m ago' },
  { type: 'buy', asset: 'Void Entity #12', price: '8.9', user: '0x9a0b...', time: '3m ago' },
  { type: 'list', asset: 'Pixel Warrior #55', price: '0.45', user: '0x1c2d...', time: '3m ago' },
];

export default function LiveActivity() {
  const [activities, setActivities] = useState(mockActivities);

  useEffect(() => {
    const interval = setInterval(() => {
      setActivities(prev => {
        const newActivity = {
          type: ['buy', 'sell', 'list'][Math.floor(Math.random() * 3)],
          asset: `Asset #${Math.floor(Math.random() * 999)}`,
          price: (Math.random() * 5).toFixed(2),
          user: `0x${Math.random().toString(16).slice(2, 6)}...`,
          time: 'Now'
        };
        return [newActivity, ...prev.slice(0, 7)];
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="homepage-section">
      <div className="section-header">
        <h2 className="gradient-text"><FiActivity style={{ display: 'inline', marginRight: '12px' }} />Live Market Activity</h2>
        <p>Real-time transactions happening now</p>
      </div>

      {/* Ticker */}
      <div className="ticker-container">
        <div className="ticker-track">
          {[...activities, ...activities].map((act, i) => (
            <div key={i} className="ticker-item">
              <span className="ticker-type">{act.type.toUpperCase()}</span>
              <span>{act.asset}</span>
              <span className="ticker-amount">{act.price} ETH</span>
              <span style={{ color: 'var(--text-muted)' }}>by {act.user}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Activity List */}
      <div style={{ marginTop: '32px' }}>
        {activities.slice(0, 6).map((act, index) => (
          <motion.div
            key={`${act.asset}-${index}`}
            className="activity-row glass"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            style={{ marginBottom: '8px' }}
          >
            <div className="activity-icon" style={{ 
              color: act.type === 'buy' ? 'var(--accent-green)' : act.type === 'sell' ? 'var(--accent-cyan)' : 'var(--accent-orange)'
            }}>
              <FiZap />
            </div>
            <div className="activity-content">
              <div className="activity-type">
                <span className={`type-badge ${act.type}`} style={{ 
                  borderColor: act.type === 'buy' ? 'var(--accent-green)' : act.type === 'sell' ? 'var(--accent-cyan)' : 'var(--accent-orange)',
                  color: act.type === 'buy' ? 'var(--accent-green)' : act.type === 'sell' ? 'var(--accent-cyan)' : 'var(--accent-orange)'
                }}>
                  {act.type.toUpperCase()}
                </span>
                <span className="activity-id">{act.asset}</span>
              </div>
            </div>
            <div className="activity-meta">
              <span className="activity-time">{act.time}</span>
              <span style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>{act.price} ETH</span>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
