import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useWeb3 } from '../../hooks/useWeb3';
import { ethers } from 'ethers';
import { FiEdit3, FiCopy, FiExternalLink, FiPackage, FiShoppingCart, FiDollarSign, FiActivity } from 'react-icons/fi';

export default function Profile() {
  const { account, balance, contract, isConnected } = useWeb3();
  const [userAssets, setUserAssets] = useState([]);
  const [stats, setStats] = useState({ bought: 0, sold: 0, volume: 0, trades: 0 });
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [profile, setProfile] = useState({ name: '', bio: '', email: '' });

  useEffect(() => {
    if (isConnected && contract) loadData();
  }, [isConnected, contract, account]);

  const loadData = async () => {
    try {
      const assets = await contract.getUserAssets(account);
      const assetDetails = await Promise.all(
        assets.map(async (id) => {
          const asset = await contract.getAsset(id);
          return { id: id.toNumber(), ...asset };
        })
      );
      setUserAssets(assetDetails);

      // Calculate stats from events
      const purchasedFilter = contract.filters.AssetPurchased(null, null, account);
      const soldFilter = contract.filters.AssetPurchased(null, account);
      const purchased = await contract.queryFilter(purchasedFilter);
      const sold = await contract.queryFilter(soldFilter);

      const vol = [...purchased, ...sold].reduce((acc, e) => acc + parseFloat(ethers.utils.formatEther(e.args.price)), 0);

      setStats({
        bought: purchased.length,
        sold: sold.length,
        volume: vol.toFixed(2),
        trades: purchased.length + sold.length
      });
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(account);
    alert('Address copied!');
  };

  if (!isConnected) {
    return (
      <div className="page-container">
        <div className="connect-prompt glass">
          <h2>Connect Your Wallet</h2>
          <p>View and manage your profile</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title gradient-text">Profile</h1>
      </motion.div>

      <div className="profile-header">
        <div className="profile-avatar">{account ? account[2].toUpperCase() : '?'}</div>
        <div className="profile-info">
          {editMode ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '400px' }}>
              <input 
                value={profile.name} 
                onChange={e => setProfile({...profile, name: e.target.value})}
                placeholder="Display Name"
                style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.05)', color: 'white' }}
              />
              <textarea 
                value={profile.bio} 
                onChange={e => setProfile({...profile, bio: e.target.value})}
                placeholder="Bio"
                rows={2}
                style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.05)', color: 'white' }}
              />
              <div style={{ display: 'flex', gap: '12px' }}>
                <button className="cta-primary" onClick={() => setEditMode(false)}>Save</button>
                <button className="cta-secondary" onClick={() => setEditMode(false)}>Cancel</button>
              </div>
            </div>
          ) : (
            <>
              <h2>{profile.name || 'Anonymous Trader'}</h2>
              <p style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                {account}
                <FiCopy style={{ cursor: 'pointer' }} onClick={copyAddress} />
                <a href={`https://etherscan.io/address/${account}`} target="_blank" rel="noreferrer">
                  <FiExternalLink style={{ color: 'var(--accent-cyan)' }} />
                </a>
              </p>
              <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>{profile.bio || 'No bio yet'}</p>
              <button 
                onClick={() => setEditMode(true)}
                style={{ marginTop: '12px', background: 'none', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <FiEdit3 /> Edit Profile
              </button>
            </>
          )}

          <div className="profile-stats-row">
            <div className="profile-stat">
              <div className="value">{stats.bought}</div>
              <div className="label"><FiShoppingCart /> Bought</div>
            </div>
            <div className="profile-stat">
              <div className="value">{stats.sold}</div>
              <div className="label"><FiPackage /> Sold</div>
            </div>
            <div className="profile-stat">
              <div className="value">{stats.volume}</div>
              <div className="label"><FiDollarSign /> Volume</div>
            </div>
            <div className="profile-stat">
              <div className="value">{stats.trades}</div>
              <div className="label"><FiActivity /> Trades</div>
            </div>
          </div>
        </div>
      </div>

      <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '20px' }}>My Assets</h3>
      {loading ? (
        <div className="loading-list">{[1,2,3].map(i => <div key={i} className="asset-row skeleton" />)}</div>
      ) : userAssets.length > 0 ? (
        <div className="assets-list">
          {userAssets.map((asset, i) => (
            <motion.div key={asset.id} className="asset-row glass" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}>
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
        <div className="empty-state"><p>No assets yet. Start trading!</p></div>
      )}
    </div>
  );
}
