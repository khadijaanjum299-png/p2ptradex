import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useWeb3 } from '../hooks/useWeb3';
import { ethers } from 'ethers';
import { FiShoppingCart, FiTag, FiX, FiClock } from 'react-icons/fi';

export default function ActivityFeed() {
  const { contract, isConnected } = useWeb3();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (contract) {
      loadActivities();
    }
  }, [contract]);

  const loadActivities = async () => {
    try {
      const listedFilter = contract.filters.AssetListed();
      const purchasedFilter = contract.filters.AssetPurchased();
      const cancelledFilter = contract.filters.AssetCancelled();

      const listedEvents = await contract.queryFilter(listedFilter);
      const purchasedEvents = await contract.queryFilter(purchasedFilter);
      const cancelledEvents = await contract.queryFilter(cancelledFilter);

      const allEvents = [
        ...listedEvents.map(e => ({ ...e, type: 'listed' })),
        ...purchasedEvents.map(e => ({ ...e, type: 'purchased' })),
        ...cancelledEvents.map(e => ({ ...e, type: 'cancelled' })),
      ].sort((a, b) => b.blockNumber - a.blockNumber);

      const formattedActivities = await Promise.all(
        allEvents.slice(0, 50).map(async (event) => {
          const block = await event.getBlock();
          return {
            type: event.type,
            id: event.args.id.toString(),
            owner: event.args.owner || event.args.seller,
            buyer: event.args.buyer,
            price: event.args.price ? ethers.utils.formatEther(event.args.price) : null,
            timestamp: new Date(block.timestamp * 1000).toLocaleString(),
            txHash: event.transactionHash,
          };
        })
      );

      setActivities(formattedActivities);
    } catch (error) {
      console.error('Error loading activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'listed': return <FiTag />;
      case 'purchased': return <FiShoppingCart />;
      case 'cancelled': return <FiX />;
      default: return <FiClock />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'listed': return '#00f0ff';
      case 'purchased': return '#00ff88';
      case 'cancelled': return '#ff3366';
      default: return '#ffffff';
    }
  };

  return (
    <div className="page-container">
      <motion.div
        className="page-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="page-title gradient-text">Activity Feed</h1>
        <p className="page-subtitle">Real-time blockchain events</p>
      </motion.div>

      {!isConnected && (
        <div className="connect-prompt glass">
          <p>Connect your wallet to view activity feed</p>
        </div>
      )}

      {loading ? (
        <div className="activity-loading">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="activity-row skeleton glass" />
          ))}
        </div>
      ) : (
        <div className="activity-list">
          {activities.length > 0 ? (
            activities.map((activity, index) => (
              <motion.div
                key={`${activity.txHash}-${index}`}
                className="activity-row glass"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <div 
                  className="activity-icon"
                  style={{ color: getActivityColor(activity.type) }}
                >
                  {getActivityIcon(activity.type)}
                </div>

                <div className="activity-content">
                  <div className="activity-type">
                    <span 
                      className={`type-badge ${activity.type}`}
                      style={{ borderColor: getActivityColor(activity.type) }}
                    >
                      {activity.type.toUpperCase()}
                    </span>
                    <span className="activity-id">Asset #{activity.id}</span>
                  </div>

                  <div className="activity-details">
                    {activity.type === 'purchased' && (
                      <span className="detail-text">
                        {activity.buyer.slice(0, 6)}...{activity.buyer.slice(-4)} bought from{' '}
                        {activity.owner.slice(0, 6)}...{activity.owner.slice(-4)}
                      </span>
                    )}
                    {activity.type === 'listed' && (
                      <span className="detail-text">
                        Listed by {activity.owner.slice(0, 6)}...{activity.owner.slice(-4)}
                        {activity.price && ` for ${activity.price} ETH`}
                      </span>
                    )}
                    {activity.type === 'cancelled' && (
                      <span className="detail-text">
                        Cancelled by {activity.owner.slice(0, 6)}...{activity.owner.slice(-4)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="activity-meta">
                  <span className="activity-time">
                    <FiClock /> {activity.timestamp}
                  </span>
                  <a 
                    href={`https://etherscan.io/tx/${activity.txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tx-link"
                  >
                    {activity.txHash.slice(0, 10)}...
                  </a>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="empty-state">
              <p>No activity yet. Start trading to see events here!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
