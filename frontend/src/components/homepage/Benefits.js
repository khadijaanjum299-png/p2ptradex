import React from 'react';
import { motion } from 'framer-motion';
import { FiShield, FiZap, FiGlobe, FiLock, FiSliders, FiDollarSign } from 'react-icons/fi';

const benefits = [
  { icon: FiShield, title: 'Trustless Escrow', desc: 'Smart contracts hold funds securely until both parties confirm the trade.' },
  { icon: FiZap, title: 'Instant Settlement', desc: 'Transactions complete in seconds with automatic ownership transfer.' },
  { icon: FiGlobe, title: 'Global Access', desc: 'Trade with anyone, anywhere in the world without restrictions.' },
  { icon: FiLock, title: 'Non-Custodial', desc: 'You always maintain full control of your assets and private keys.' },
  { icon: FiSliders, title: 'Low Fees', desc: 'Only 2.5% platform fee. No hidden charges or withdrawal fees.' },
  { icon: FiDollarSign, title: 'Multi-Token Support', desc: 'Trade ETH, ERC-20 tokens, and NFTs all in one platform.' },
];

export default function Benefits() {
  return (
    <section className="homepage-section">
      <div className="section-header">
        <h2 className="gradient-text">Why Choose P2PTradeX</h2>
        <p>Built for traders, by traders</p>
      </div>
      <div className="benefits-grid">
        {benefits.map((item, index) => (
          <motion.div
            key={item.title}
            className="benefit-card glass"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            viewport={{ once: true }}
            whileHover={{ y: -5 }}
          >
            <div className="benefit-icon">
              <item.icon />
            </div>
            <h3>{item.title}</h3>
            <p>{item.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
