import React from 'react';
import { motion } from 'framer-motion';
import { FiCreditCard, FiUpload, FiSearch, FiShoppingCart, FiCheck } from 'react-icons/fi';

const steps = [
  { icon: FiCreditCard, title: 'Connect Wallet', desc: 'Link your MetaMask or Web3 wallet securely to the platform.' },
  { icon: FiUpload, title: 'List Your Asset', desc: 'Upload your digital asset with metadata and set your price.' },
  { icon: FiSearch, title: 'Discover Assets', desc: 'Browse the marketplace for unique digital collectibles.' },
  { icon: FiShoppingCart, title: 'Buy Instantly', desc: 'Purchase assets with ETH. Funds held in smart contract escrow.' },
  { icon: FiCheck, title: 'Withdraw Funds', desc: 'Sellers withdraw proceeds. Buyers receive their new asset.' },
];

export default function HowItWorks() {
  return (
    <section className="homepage-section">
      <div className="section-header">
        <h2 className="gradient-text">How It Works</h2>
        <p>Simple steps to start trading</p>
      </div>
      <div className="timeline">
        {steps.map((step, index) => (
          <motion.div
            key={step.title}
            className="timeline-item"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.15 }}
            viewport={{ once: true }}
          >
            <div className="timeline-number">{index + 1}</div>
            <div className="timeline-content">
              <step.icon style={{ fontSize: '28px', color: 'var(--accent-cyan)', marginBottom: '12px' }} />
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', marginBottom: '8px' }}>{step.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6' }}>{step.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
