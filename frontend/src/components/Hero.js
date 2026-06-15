import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiTrendingUp, FiShield, FiZap } from 'react-icons/fi';
import BlockchainBackground from './BlockchainBackground';

export default function Hero() {
  return (
    <div className="hero-section">
      <BlockchainBackground />

      <div className="hero-content">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{ width: '100%' }}
        >
          <h1 className="hero-title">
            <span className="gradient-text">Decentralized</span>
            <br />
            <span className="outline-text">P2P Trading</span>
          </h1>

          <p className="hero-subtitle">
            Trade digital assets peer-to-peer with trustless smart contract escrow.
            No intermediaries. Full ownership. Zero compromise.
          </p>

          <div className="hero-cta">
            <Link to="/marketplace">
              <motion.button
                className="cta-primary"
                whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(0, 240, 255, 0.4)' }}
                whileTap={{ scale: 0.95 }}
              >
                Explore Marketplace
                <FiArrowRight />
              </motion.button>
            </Link>
            <Link to="/create">
              <motion.button
                className="cta-secondary"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                List Asset
              </motion.button>
            </Link>
          </div>
        </motion.div>

        <motion.div 
          className="hero-stats"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          <div className="stat-card glass">
            <FiTrendingUp className="stat-icon" />
            <h3>10K+</h3>
            <p>Assets Traded</p>
          </div>
          <div className="stat-card glass">
            <FiShield className="stat-icon" />
            <h3>100%</h3>
            <p>Secure Escrow</p>
          </div>
          <div className="stat-card glass">
            <FiZap className="stat-icon" />
            <h3>&lt;2s</h3>
            <p>Settlement</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
