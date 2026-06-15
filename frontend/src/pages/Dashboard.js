import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useWeb3 } from '../hooks/useWeb3';
import { ethers } from 'ethers';
import { FiPackage, FiDollarSign, FiActivity, FiLogOut, FiFileText, FiHeart, FiBell, FiTrendingUp, FiClock } from 'react-icons/fi';

export default function Dashboard() {
  const { account, balance, contract, isConnected, refreshBalance } = useWeb3();
  const [userAssets, setUserAssets] = useState([]);
  const [pendingWithdrawal, setPendingWithdrawal] = useState('0');
  const [withdrawing, setWithdrawing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [recentTx, setRecentTx] = useState([]);

  useEffect(() => {
    if (isConnected && contract) {
      loadUserData();
      loadRecentTransactions();
    }
  }, [isConnected, contract, account]);

  const loadUserData = async () => {
    try {
      const assets = await contract.getUserAssets(account);
      const assetDetails = await Promise.all(
        assets.map(async (id) => {
          const asset = await contract.getAsset(id);
          return { id: id.toNumber(), ...asset };
        })
      );
      setUserAssets(assetDetails);

      const withdrawal = await contract.getPendingWithdrawal(account);
      setPendingWithdrawal(ethers.utils.formatEther(withdrawal));
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRecentTransactions = async () => {
    try {
      const purchased = await contract.queryFilter(contract.filters.AssetPurchased());
      const userTx = purchased.filter(e => 
        e.args.buyer.toLowerCase() === account.toLowerCase() || 
        e.args.seller.toLowerCase() === account.toLowerCase()
      ).slice(-5);

      const formatted = await Promise.all(userTx.map(async (e) => {
        const block = await e.getBlock();
        return {
          type: e.args.buyer.toLowerCase() === account.toLowerCase() ? 'buy' : 'sell',
          assetId: e.args.id.toString(),
          price: ethers.utils.formatEther(e.args.price),
          timestamp: new Date(block.timestamp * 1000).toLocaleDateString(),
        };
      }));
      setRecentTx(formatted.reverse());
    } catch (e) { console.error(e); }
  };

  const handleWithdraw = async () => {
    if (!contract || parseFloat(pendingWithdrawal) === 0) return;
    try {
      setWithdrawing(true);
      const tx = await contract.withdraw();
      await tx.wait();
      alert('Withdrawal successful!');
      await loadUserData();
      await refreshBalance();
    } catch (error) {
      console.error('Withdraw error:', error);
      alert('Withdrawal failed: ' + error.message);
    } finally {
      setWithdrawing(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="page-container">
        <div className="connect-prompt glass">
          <h2>Connect Your Wallet</h2>
          <p>View your assets, balances, and trading history</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <motion.div className="page-header" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title gradient-text">Dashboard</h1>
        <p className="page-subtitle">Your portfolio overview</p>
      </motion.div>

      <div className="dashboard-grid">
        <motion.div className="dashboard-card glass wallet-card" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
          <div className="card-header"><FiDollarSign className="card-icon" /><h3>Wallet</h3></div>
          <div className="wallet-details">
            <div className="wallet-address-display">
              <span className="label">Address</span>
              <span className="value">{account}</span>
            </div>
            <div className="wallet-balance-display">
              <span className="label">Balance</span>
              <span className="value large">{parseFloat(balance).toFixed(4)} ETH</span>
            </div>
          </div>
        </motion.div>

        <motion.div className="dashboard-card glass" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
          <div className="card-header"><FiPackage className="card-icon" /><h3>My Assets</h3></div>
          <div className="asset-count">
            <span className="count-value">{userAssets.length}</span>
            <span className="count-label">Total Assets</span>
          </div>
          <div className="asset-breakdown">
            <div className="breakdown-item"><span className="dot listed"></span><span>Listed: {userAssets.filter(a => a.isListed).length}</span></div>
            <div className="breakdown-item"><span className="dot unlisted"></span><span>Unlisted: {userAssets.filter(a => !a.isListed).length}</span></div>
          </div>
        </motion.div>

        <motion.div className="dashboard-card glass" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div className="card-header"><FiActivity className="card-icon" /><h3>Pending Withdrawals</h3></div>
          <div className="withdrawal-amount">
            <span className="amount-value">{parseFloat(pendingWithdrawal).toFixed(4)}</span>
            <span className="amount-unit">ETH</span>
          </div>
          {parseFloat(pendingWithdrawal) > 0 && (
            <motion.button className="withdraw-btn" onClick={handleWithdraw} disabled={withdrawing} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <FiLogOut />{withdrawing ? 'Processing...' : 'Withdraw'}
            </motion.button>
          )}
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div className="dashboard-grid" style={{ marginTop: '24px' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
        <Link to="/reports" style={{ textDecoration: 'none' }}>
          <div className="dashboard-card glass" style={{ cursor: 'pointer', transition: 'all 0.2s' }}>
            <div className="card-header"><FiFileText className="card-icon" style={{ color: 'var(--accent-pink)' }} /><h3>Reports</h3></div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Download transaction statements</p>
          </div>
        </Link>
        <Link to="/watchlist" style={{ textDecoration: 'none' }}>
          <div className="dashboard-card glass" style={{ cursor: 'pointer' }}>
            <div className="card-header"><FiHeart className="card-icon" style={{ color: 'var(--accent-red)' }} /><h3>Watchlist</h3></div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Track your favorite assets</p>
          </div>
        </Link>
        <Link to="/notifications" style={{ textDecoration: 'none' }}>
          <div className="dashboard-card glass" style={{ cursor: 'pointer' }}>
            <div className="card-header"><FiBell className="card-icon" style={{ color: 'var(--accent-orange)' }} /><h3>Notifications</h3></div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Alerts and updates</p>
          </div>
        </Link>
      </motion.div>

      {/* Recent Transactions */}
      <motion.div className="assets-section" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
        <h2 className="section-title"><FiTrendingUp style={{ display: 'inline', marginRight: '8px' }} />Recent Transactions</h2>
        {recentTx.length > 0 ? (
          <div className="assets-list">
            {recentTx.map((tx, i) => (
              <motion.div key={i} className="asset-row glass" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}>
                <div className="asset-row-info">
                  <span className={`asset-row-status ${tx.type}`}>{tx.type.toUpperCase()}</span>
                  <span>Asset #{tx.assetId}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <span style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>{tx.price} ETH</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <FiClock /> {tx.timestamp}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="empty-state"><p>No recent transactions</p></div>
        )}
      </motion.div>

      {/* My Assets */}
      <motion.div className="assets-section" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
        <h2 className="section-title">Your Assets</h2>
        {loading ? (
          <div className="loading-list">{[1,2,3].map(i => <div key={i} className="asset-row skeleton" />)}</div>
        ) : userAssets.length > 0 ? (
          <div className="assets-list">
            {userAssets.map((asset, index) => (
              <motion.div key={asset.id} className="asset-row glass" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.1 }}>
                <div className="asset-row-info">
                  <span className="asset-row-id">#{asset.id}</span>
                  <span className={`asset-row-status ${asset.isListed ? 'listed' : 'owned'}`}>{asset.isListed ? 'Listed' : 'Owned'}</span>
                </div>
                <div className="asset-row-price">{ethers.utils.formatEther(asset.price)} ETH</div>
                <div className="asset-row-hash">{asset.metadataHash.slice(0, 10)}...</div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="empty-state"><p>You don't own any assets yet. Start trading!</p></div>
        )}
      </motion.div>
    </div>
  );
}
