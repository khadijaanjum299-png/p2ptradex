import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useWeb3 } from '../hooks/useWeb3';
import { ethers } from 'ethers';
import { FiArrowLeft, FiShoppingCart, FiTag, FiX } from 'react-icons/fi';
import { getIPFSUrl, fetchMetadataImage } from '../services/ipfs';

export default function AssetDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { account, contract, isConnected } = useWeb3();
  const [asset, setAsset] = useState(null);
  const [assetCid, setAssetCid] = useState(null);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    loadAsset();
  }, [contract, id]);

  const loadAsset = async () => {
  if (!contract) {
    setLoading(false);
    return;
  }

  try {
    const assetData = await contract.getAsset(id);
    setAsset(assetData);

    const events = await contract.queryFilter(
      contract.filters.AssetListed(id)
    );
    
    if (events.length > 0) {
      const metadataCid = events[0].args.cid;
      console.log('Metadata CID:', metadataCid);
      
      const imageCid = await fetchMetadataImage(metadataCid);
      console.log('Image CID:', imageCid);
      
      setAssetCid(imageCid || metadataCid);
    }
  } catch (error) {
    console.error('Error loading asset:', error);
  } finally {
    setLoading(false);
  }
};

  const handleBuy = async () => {
    if (!contract || !asset) return;
    try {
      setBuying(true);
      const tx = await contract.buyAsset(id, { value: asset.price });
      await tx.wait();
      alert('Purchase successful!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Buy error:', error);
      alert('Transaction failed: ' + error.message);
    } finally {
      setBuying(false);
    }
  };

  const handleCancel = async () => {
    if (!contract) return;
    try {
      setCancelling(true);
      const tx = await contract.cancelListing(id);
      await tx.wait();
      alert('Listing cancelled!');
      navigate('/marketplace');
    } catch (error) {
      console.error('Cancel error:', error);
      alert('Cancel failed: ' + error.message);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="asset-detail-skeleton glass" />
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="page-container">
        <div className="error-state glass">
          <h2>Asset Not Found</h2>
          <button onClick={() => navigate('/marketplace')} className="cta-primary">
            <FiArrowLeft /> Back to Marketplace
          </button>
        </div>
      </div>
    );
  }

  const priceEth = ethers.utils.formatEther(asset.price);
  const isOwner = asset.owner.toLowerCase() === account?.toLowerCase();
  const canBuy = asset.isListed && !isOwner && isConnected;
  const canCancel = asset.isListed && isOwner;

  // Build image URL from CID
  const imageUrl = assetCid ? getIPFSUrl(assetCid) : null;

  return (
    <div className="page-container">
      <motion.button
        className="back-btn"
        onClick={() => navigate('/marketplace')}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        whileHover={{ x: -5 }}
      >
        <FiArrowLeft /> Back
      </motion.button>

      <motion.div 
        className="asset-detail-container"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="asset-detail-image glass">
          <div className="asset-image-large" style={{ position: 'relative' }}>
            {imageUrl && !imageError ? (
              <img
                src={imageUrl}
                alt="Asset"
                loading="lazy"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  borderRadius: 'var(--radius-lg)',
                  opacity: imageLoaded ? 1 : 0,
                  transition: 'opacity 0.3s ease',
                }}
                onLoad={() => setImageLoaded(true)}
                onError={(e) => {
                  console.error('Image failed to load:', imageUrl);
                  setImageError(true);
                }}
              />
            ) : null}

            {/* Show placeholder when no image or error */}
            {(!imageUrl || imageError || !imageLoaded) && (
              <div style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-muted)',
                fontSize: '14px',
                flexDirection: 'column',
                gap: '8px',
              }}>
                <FiTag size={48} style={{ opacity: 0.3 }} />
                {!assetCid && <span>No image available</span>}
                {assetCid && imageError && <span>Failed to load image</span>}
              </div>
            )}
          </div>
          
          <div className={`asset-status-badge ${asset.isListed ? 'listed' : 'sold'}`}>
            {asset.isListed ? <FiTag /> : <FiX />}
            {asset.isListed ? 'Listed for Sale' : 'Not Available'}
          </div>
        </div>

        <div className="asset-detail-info glass">
          <div className="asset-detail-header">
            <h1 className="asset-detail-title">Asset #{id}</h1>
            <div className="asset-detail-owner">
              <span className="label">Owner</span>
              <span className="value">{asset.owner}</span>
            </div>
          </div>

          <div className="asset-detail-meta">
            <div className="meta-item">
              <span className="meta-label">Token ID</span>
              <span className="meta-value">{id}</span>
            </div>
            {assetCid && (
              <div className="meta-item">
                <span className="meta-label">IPFS CID</span>
                <span className="meta-value" style={{ fontSize: '12px', wordBreak: 'break-all' }}>
                  {assetCid}
                </span>
              </div>
            )}
          </div>

          <div className="asset-detail-price">
            <span className="price-label">Current Price</span>
            <div className="price-display">
              <span className="price-amount">{priceEth}</span>
              <span className="price-unit">ETH</span>
            </div>
          </div>

          <div className="asset-detail-actions">
            {canBuy && (
              <motion.button
                className="buy-btn-large"
                onClick={handleBuy}
                disabled={buying}
                whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(0, 240, 255, 0.3)' }}
                whileTap={{ scale: 0.98 }}
              >
                <FiShoppingCart />
                {buying ? 'Processing...' : `Buy for ${priceEth} ETH`}
              </motion.button>
            )}

            {canCancel && (
              <motion.button
                className="cancel-btn-large"
                onClick={handleCancel}
                disabled={cancelling}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <FiX />
                {cancelling ? 'Cancelling...' : 'Cancel Listing'}
              </motion.button>
            )}

            {!isConnected && (
              <div className="connect-notice">
                Connect your wallet to trade this asset
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}