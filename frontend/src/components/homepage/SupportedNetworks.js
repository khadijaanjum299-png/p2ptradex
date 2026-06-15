import React from 'react';
import { motion } from 'framer-motion';

const networks = [
  { name: 'Ethereum', status: 'active', icon: '⬡' },
  { name: 'Polygon', status: 'active', icon: '◈' },
  { name: 'Arbitrum', status: 'active', icon: '◇' },
  { name: 'Optimism', status: 'active', icon: '○' },
  { name: 'Base', status: 'active', icon: '◯' },
  { name: 'Avalanche', status: 'coming', icon: '▲' },
];

export default function SupportedNetworks() {
  return (
    <section className="homepage-section">
      <div className="section-header">
        <h2 className="gradient-text">Supported Networks</h2>
        <p>Multi-chain trading infrastructure</p>
      </div>
      <div className="networks-grid">
        {networks.map((net, index) => (
          <motion.div
            key={net.name}
            className={`network-item ${net.status}`}
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            viewport={{ once: true }}
            whileHover={{ scale: 1.05 }}
          >
            <span style={{ fontSize: '24px' }}>{net.icon}</span>
            <span>{net.name}</span>
            {net.status === 'coming' && (
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: '4px' }}>(Soon)</span>
            )}
          </motion.div>
        ))}
      </div>
    </section>
  );
}
