import React from 'react';
import { Link } from 'react-router-dom';
import { FiTwitter, FiGithub, FiMail, FiSend } from 'react-icons/fi';
import { FaDiscord } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <div className="logo-text" style={{ marginBottom: '16px' }}>
            <span className="logo-icon">🔗</span> P2PTradeX
          </div>
          <p>The most secure decentralized peer-to-peer asset trading platform. Trade digital assets with trustless smart contract escrow.</p>
          <div className="footer-socials">
            <a href="#" aria-label="Twitter"><FiTwitter /></a>
            <a href="#" aria-label="GitHub"><FiGithub /></a>
            <a href="#" aria-label="Discord"><FaDiscord /></a>
            <a href="#" aria-label="Email"><FiMail /></a>
          </div>
        </div>

        <div className="footer-links">
          <h4>Platform</h4>
          <ul>
            <li><Link to="/marketplace">Marketplace</Link></li>
            <li><Link to="/create">Create Listing</Link></li>
            <li><Link to="/dashboard">Dashboard</Link></li>
            <li><Link to="/activity">Activity</Link></li>
          </ul>
        </div>

        <div className="footer-links">
          <h4>Resources</h4>
          <ul>
            <li><Link to="/docs">Documentation</Link></li>
            <li><Link to="/faq">FAQ</Link></li>
            <li><a href="#">Smart Contracts</a></li>
            <li><a href="#">IPFS Guide</a></li>
          </ul>
        </div>

        <div className="footer-links">
          <h4>Newsletter</h4>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '16px' }}>
            Get updates on new features and assets.
          </p>
          <div className="footer-newsletter">
            <input type="email" placeholder="Enter your email" />
            <button><FiSend style={{ display: 'inline', marginRight: '8px' }} />Subscribe</button>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 P2PTradeX. All rights reserved.</p>
        <div className="footer-bottom-links">
          <Link to="/terms">Terms of Service</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/contact">Contact</Link>
        </div>
      </div>
    </footer>
  );
}
