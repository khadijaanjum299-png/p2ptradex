import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useWeb3 } from '../hooks/useWeb3';
import { FiMenu, FiX, FiSun, FiMoon, FiCreditCard, FiCheck, FiBell, FiHeart, FiUser, FiAlertTriangle } from 'react-icons/fi';
import { useTheme } from '../hooks/useTheme';

export default function Navbar() {
  const { account, balance, isConnected, isWrongNetwork, connectWallet, disconnectWallet, switchToHardhat } = useWeb3();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const location = useLocation();

const navLinks = [
  { path: '/', label: 'Home' },
  { path: '/marketplace', label: 'Marketplace' },
  { path: '/create', label: 'Create' },
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/activity', label: 'Activity' },
];

  const formatAddress = (addr) => addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : '';

  return (
    <>
      {/* Network Warning Banner */}
      {isConnected && isWrongNetwork && (
        <motion.div
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            background: 'linear-gradient(90deg, #dc2626, #b91c1c)',
            color: 'white',
            padding: '10px 20px',
            textAlign: 'center',
            fontSize: '14px',
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            zIndex: 9999,
          }}
        >
          <FiAlertTriangle />
          <span>Wrong Network detected! Please switch to Hardhat Local (Chain ID: 1337)</span>
          <button
            onClick={switchToHardhat}
            style={{
              background: 'white',
              color: '#dc2626',
              border: 'none',
              padding: '4px 14px',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              marginLeft: '8px',
            }}
          >
            Switch Network
          </button>
        </motion.div>
      )}

      <motion.nav 
        className="navbar"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
      >
        <div className="nav-container">
          <Link to="/" className="nav-logo">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <span className="logo-icon">🔗</span>
              <span className="logo-text">P2PTradeX</span>
            </motion.div>
          </Link>

          <div className="nav-links desktop-only">
            {navLinks.map((link) => (
              <Link 
                key={link.path} 
                to={link.path}
                className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
              >
                <motion.span whileHover={{ y: -2 }} transition={{ type: 'spring', stiffness: 300 }}>
                  {link.label}
                </motion.span>
              </Link>
            ))}
          </div>

          <div className="nav-actions">
            <motion.button
              className="theme-toggle"
              onClick={toggleTheme}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              {theme === 'dark' ? <FiSun /> : <FiMoon />}
            </motion.button>

            {isConnected && (
              <>
                <Link to="/watchlist" className="theme-toggle" style={{ textDecoration: 'none' }}>
                  <FiHeart />
                </Link>
                <div style={{ position: 'relative' }}>
                  <button 
                    className="theme-toggle"
                    onClick={() => setNotifOpen(!notifOpen)}
                    style={{ position: 'relative' }}
                  >
                    <FiBell />
                    <span style={{
                      position: 'absolute', top: '-2px', right: '-2px',
                      width: '8px', height: '8px', background: 'var(--accent-red)',
                      borderRadius: '50%', border: '2px solid var(--bg-primary)'
                    }} />
                  </button>
                  <AnimatePresence>
                    {notifOpen && (
                      <motion.div
                        className="notification-panel"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                      >
                        <div style={{ padding: '16px', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontWeight: 600 }}>Notifications</span>
                          <Link to="/notifications" style={{ fontSize: '12px', color: 'var(--accent-cyan)' }} onClick={() => setNotifOpen(false)}>View All</Link>
                        </div>
                        <div className="notification-item">
                          <div className="notification-icon success"><FiCheck /></div>
                          <div>
                            <div style={{ fontSize: '14px', fontWeight: 600 }}>Purchase Complete</div>
                            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Asset #123 bought for 2.5 ETH</div>
                          </div>
                        </div>
                        <div className="notification-item">
                          <div className="notification-icon info"><FiBell /></div>
                          <div>
                            <div style={{ fontSize: '14px', fontWeight: 600 }}>Price Alert</div>
                            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Asset #456 dropped 10%</div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            )}

            {isConnected ? (
              <motion.div 
                className="wallet-info"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <Link to="/profile" style={{ textDecoration: 'none' }}>
                  <div className="wallet-badge">
                    <FiUser style={{ marginRight: '8px' }} />
                    <span className="wallet-address">{formatAddress(account)}</span>
                    <span className="wallet-balance">{parseFloat(balance).toFixed(4)} ETH</span>
                  </div>
                </Link>
                <motion.button
                  className="disconnect-btn"
                  onClick={disconnectWallet}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Disconnect
                </motion.button>
              </motion.div>
            ) : (
              <motion.button
                className="connect-btn"
                onClick={connectWallet}
                whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(0, 240, 255, 0.5)' }}
                whileTap={{ scale: 0.95 }}
              >
                <FiCreditCard />
                Connect Wallet
              </motion.button>
            )}

            <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <FiX /> : <FiMenu />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              className="mobile-menu"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              {navLinks.map((link) => (
                <Link key={link.path} to={link.path} className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
                  {link.label}
                </Link>
              ))}
              {isConnected && (
                <>
                  <Link to="/profile" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>Profile</Link>
                  <Link to="/reports" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>Reports</Link>
                  <Link to="/watchlist" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>Watchlist</Link>
                  <Link to="/notifications" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>Notifications</Link>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </>
  );
}