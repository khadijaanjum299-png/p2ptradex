import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiZap } from 'react-icons/fi';

export default function CTASection() {
  return (
    <section className="cta-section">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <h2 className="gradient-text">Ready to Start Trading?</h2>
        <p>Join thousands of traders on the most secure decentralized P2P marketplace.</p>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/marketplace">
            <motion.button
              className="cta-primary"
              whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(0, 240, 255, 0.4)' }}
              whileTap={{ scale: 0.95 }}
            >
              Explore Marketplace <FiArrowRight />
            </motion.button>
          </Link>
          <Link to="/create">
            <motion.button
              className="cta-secondary"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <FiZap /> List Asset
            </motion.button>
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
