import React from 'react';
import { motion } from 'framer-motion';
import { FiLock, FiShield, FiEye, FiServer, FiCode, FiKey } from 'react-icons/fi';

const features = [
  { icon: FiLock, title: 'Smart Contract Escrow', desc: 'All trades use audited Solidity contracts with reentrancy protection and checks-effects-interactions pattern.' },
  { icon: FiShield, title: 'Non-Custodial Design', desc: 'Platform never holds your private keys. You maintain full ownership of your wallet and assets at all times.' },
  { icon: FiEye, title: 'Transparent Operations', desc: 'Every transaction is recorded on-chain and verifiable. No hidden fees or manual interventions.' },
  { icon: FiServer, title: 'Decentralized Storage', desc: 'Asset metadata stored on IPFS for permanent, censorship-resistant access worldwide.' },
  { icon: FiCode, title: 'Open Source Contracts', desc: 'Smart contracts are verified on Etherscan. Anyone can audit the code and verify functionality.' },
  { icon: FiKey, title: 'Secure Key Management', desc: 'Integration with MetaMask and hardware wallets ensures enterprise-grade key security.' },
];

export default function SecuritySection() {
  return (
    <section className="homepage-section">
      <div className="section-header">
        <h2 className="gradient-text">Security & Escrow</h2>
        <p>Enterprise-grade protection for every trade</p>
      </div>
      <div className="security-grid">
        {features.map((item, index) => (
          <motion.div
            key={item.title}
            className="security-card glass"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            viewport={{ once: true }}
            whileHover={{ y: -5 }}
          >
            <div className="security-icon">
              <item.icon />
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', marginBottom: '12px' }}>{item.title}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6' }}>{item.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
