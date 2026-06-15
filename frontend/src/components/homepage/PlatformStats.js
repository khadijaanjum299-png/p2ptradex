import React from 'react';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { FiUsers, FiPackage, FiDollarSign, FiActivity } from 'react-icons/fi';

const stats = [
  { icon: FiUsers, value: 15420, suffix: '+', label: 'Active Users', color: '#00f0ff' },
  { icon: FiPackage, value: 89300, suffix: '+', label: 'Assets Listed', color: '#ff00ff' },
  { icon: FiDollarSign, value: 2450000, suffix: '+', label: 'Volume (ETH)', color: '#00ff88' },
  { icon: FiActivity, value: 456000, suffix: '+', label: 'Transactions', color: '#ff6600' },
];

export default function PlatformStats() {
  return (
    <section className="homepage-section">
      <div className="section-header">
        <h2 className="gradient-text">Platform Statistics</h2>
        <p>Growing ecosystem metrics</p>
      </div>
      <div className="stats-grid-large">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            className="stat-card-large glass"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            viewport={{ once: true }}
          >
            <stat.icon style={{ fontSize: '32px', color: stat.color, marginBottom: '16px' }} />
            <div className="stat-number">
              <CountUp end={stat.value} duration={2.5} separator="," />
              {stat.suffix}
            </div>
            <div className="stat-label">{stat.label}</div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
