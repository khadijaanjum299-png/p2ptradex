import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useWeb3 } from '../hooks/useWeb3';
import { FiSearch, FiFilter, FiShoppingCart, FiTag } from 'react-icons/fi';
import { ethers } from 'ethers';
import { getIPFSUrl, fetchMetadataImage } from '../services/ipfs';

function AssetCard({ asset, id, cidMap }) {
  const { account, contract } = useWeb3();
  const [isHovered, setIsHovered] = useState(false);
  const [buying, setBuying] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleBuy = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!contract || !account) return;

    try {
      setBuying(true);
      const tx = await contract.buyAsset(id, { value: asset.price });
      await tx.wait();
      alert('Purchase successful!');
      window.location.reload();
    } catch (error) {
      console.error('Buy error:', error);
      alert('Transaction failed: ' + error.message);
    } finally {
      setBuying(false);
    }
  };

  const isOwner = asset.owner.toLowerCase() === account?.toLowerCase();
  const priceEth = ethers.utils.formatEther(asset.price);
  
  // Get image URL from CID map
  const cid = cidMap?.get(asset.metadataHash);
  const imageUrl = cid ? getIPFSUrl(cid) : null;

  return (
    <motion.div
      className="asset-card glass"
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -10, scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/asset/${id}`} className="asset-card-link">
        <div className="asset-image-container">
          {/* Show IPFS image if available, else show hash placeholder */}
          {imageUrl && !imageError ? (
            <img
              src={imageUrl}
              alt={`Asset #${id}`}
              loading="lazy"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                borderRadius: 'var(--radius-md)',
              }}
              onError={() => {
                console.error('Failed to load image:', imageUrl);
                setImageError(true);
              }}
            />
          ) : (
            <div className="asset-image-placeholder">
              <span className="asset-hash">
                {asset.metadataHash.slice(0, 6)}...{asset.metadataHash.slice(-4)}
              </span>
            </div>
          )}

          <motion.div 
            className="asset-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
          >
            <span className="view-details">View Details →</span>
          </motion.div>
        </div>

        <div className="asset-info">
          <div className="asset-header">
            <h3 className="asset-id">Asset #{id}</h3>
            <span className={`asset-status ${asset.isListed ? 'listed' : 'sold'}`}>
              {asset.isListed ? <FiTag /> : <FiShoppingCart />}
              {asset.isListed ? 'Listed' : 'Sold'}
            </span>
          </div>

          <div className="asset-owner">
            <span className="owner-label">Owner</span>
            <span className="owner-address">{asset.owner.slice(0, 6)}...{asset.owner.slice(-4)}</span>
          </div>

          <div className="asset-price-row">
            <div className="asset-price">
              <span className="price-value">{priceEth}</span>
              <span className="price-unit">ETH</span>
            </div>

            {asset.isListed && !isOwner && (
              <motion.button
                className="buy-btn-small"
                onClick={handleBuy}
                disabled={buying}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                {buying ? '...' : 'Buy'}
              </motion.button>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function Marketplace() {
  const { contract, isConnected } = useWeb3();
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterListed, setFilterListed] = useState(false);
  const [cidMap, setCidMap] = useState(new Map());

  useEffect(() => {
    if (contract) {
      loadAssets();
      loadCidMap();
    }
  }, [contract]);

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:5000');
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'new_listing') {
        loadAssets();
        loadCidMap();
      }
    };
    ws.onerror = (err) => console.error('WebSocket error:', err);
    return () => ws.close();
  }, []);

  const loadAssets = async () => {
    if (!contract) {
      setLoading(false);
      return;
    }

    try {
      const counter = await contract.assetCounter();
      const assetList = [];

      for (let i = 1; i <= counter; i++) {
        try {
          const asset = await contract.getAsset(i);
          assetList.push({ id: i, ...asset });
        } catch (e) {
          console.log(`Asset ${i} not found`);
        }
      }

      setAssets(assetList.reverse());
    } catch (error) {
      console.error('Error loading assets:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCidMap = async () => {
  if (!contract) return;

  try {
    const events = await contract.queryFilter(contract.filters.AssetListed());
    const map = new Map();
    
    for (const event of events) {
      const { metadataHash, cid: metadataCid } = event.args;
      if (metadataHash && metadataCid) {
        const imageCid = await fetchMetadataImage(metadataCid);
        console.log('Metadata CID:', metadataCid, '→ Image CID:', imageCid);
        map.set(metadataHash, imageCid || metadataCid);
      }
    }
    
    console.log('Image CID map loaded:', map.size, 'entries');
    setCidMap(map);
  } catch (error) {
    console.error('Error loading CID map:', error);
  }
};


  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.id.toString().includes(searchTerm) || 
                         asset.metadataHash.includes(searchTerm) ||
                         asset.owner.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterListed ? asset.isListed : true;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="page-container">
      <motion.div
        className="page-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="page-title gradient-text">Marketplace</h1>
        <p className="page-subtitle">Discover and trade unique digital assets</p>
      </motion.div>

      <div className="marketplace-controls">
        <div className="search-bar glass">
          <FiSearch />
          <input 
            type="text" 
            placeholder="Search assets..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <motion.button
          className={`filter-btn glass ${filterListed ? 'active' : ''}`}
          onClick={() => setFilterListed(!filterListed)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <FiFilter />
          {filterListed ? 'Show All' : 'Listed Only'}
        </motion.button>
      </div>

      {!isConnected && (
        <motion.div 
          className="connect-prompt glass"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <p>Connect your wallet to view and trade assets</p>
        </motion.div>
      )}

      {loading ? (
        <div className="loading-grid">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="asset-card skeleton glass" />
          ))}
        </div>
      ) : (
        <motion.div 
          className="assets-grid"
          layout
        >
          <AnimatePresence>
            {filteredAssets.map((asset) => (
              <AssetCard 
                key={asset.id} 
                asset={asset} 
                id={asset.id} 
                cidMap={cidMap} 
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {!loading && filteredAssets.length === 0 && (
        <motion.div 
          className="empty-state"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <p>No assets found. Be the first to list one!</p>
          <Link to="/create">
            <motion.button
              className="cta-primary"
              whileHover={{ scale: 1.05 }}
            >
              Create Listing
            </motion.button>
          </Link>
        </motion.div>
      )}
    </div>
  );
}