import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useWeb3 } from '../hooks/useWeb3';
import { ethers } from 'ethers';
import { FiUpload, FiTag, FiFileText, FiDollarSign, FiCheck, FiImage } from 'react-icons/fi';
import { uploadToIPFS, uploadJSONToIPFS } from '../services/ipfs';

export default function CreateListing() {
  const { account, contract, isConnected } = useWeb3();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    imageFile: null,
    imagePreview: null,
    imageCid: '',
    imageHash: '',
    metadataCid: '',
    metadataHash: '',
  });
  const [uploading, setUploading] = useState(false);
  const [listing, setListing] = useState(false);
  const [step, setStep] = useState(1);

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Show preview immediately
    const previewUrl = URL.createObjectURL(file);
    setFormData(prev => ({ ...prev, imageFile: file, imagePreview: previewUrl }));

    // Upload image to IPFS
    setUploading(true);
    try {
      const { cid: imageCid, hash: imageHash } = await uploadToIPFS(file);
      
      // Build metadata
      const metadata = {
        name: formData.name || 'Untitled Asset',
        description: formData.description || '',
        image: `ipfs://${imageCid}`,
      };
      
      // Upload metadata to IPFS
      const { cid: metadataCid, hash: metadataHash } = await uploadJSONToIPFS(metadata);
      
      setFormData(prev => ({ 
        ...prev, 
        imageCid, 
        imageHash, 
        metadataCid, 
        metadataHash 
      }));
      console.log('Image uploaded to IPFS:', imageCid);
      console.log('Metadata uploaded to IPFS:', metadataCid);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Image upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!contract || !formData.price || !formData.metadataHash || !formData.metadataCid) {
      alert('Please fill all fields and wait for image upload');
      return;
    }

    try {
      setListing(true);
      const priceWei = ethers.utils.parseEther(formData.price);

      const tx = await contract.listAsset(priceWei, formData.metadataHash, formData.metadataCid);
      const receipt = await tx.wait();

      alert('Asset listed successfully!');
      
      // Broadcast via WebSocket
      if (global.broadcastTrade) {
        global.broadcastTrade({
          type: 'new_listing',
          data: { 
            assetId: receipt.events?.[0]?.args?.[0]?.toString() || '1',
            name: formData.name,
            price: formData.price,
            cid: formData.metadataCid
          }
        });
      }
      
      navigate('/marketplace');
    } catch (error) {
      console.error('Listing error:', error);
      alert('Failed to list asset: ' + error.message);
    } finally {
      setListing(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="page-container">
        <div className="connect-prompt glass">
          <h2>Connect Your Wallet</h2>
          <p>You need to connect your wallet to create listings</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <motion.div
        className="page-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="page-title gradient-text">Create Listing</h1>
        <p className="page-subtitle">List your digital asset for sale</p>
      </motion.div>

      <motion.div 
        className="create-form-container glass"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="form-progress">
          <div className={`progress-step ${step >= 1 ? 'active' : ''}`}>
            <span className="step-number">1</span>
            <span className="step-label">Details</span>
          </div>
          <div className="progress-line"></div>
          <div className={`progress-step ${step >= 2 ? 'active' : ''}`}>
            <span className="step-number">2</span>
            <span className="step-label">Pricing</span>
          </div>
          <div className="progress-line"></div>
          <div className={`progress-step ${step >= 3 ? 'active' : ''}`}>
            <span className="step-number">3</span>
            <span className="step-label">Confirm</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="create-form">
          {step === 1 && (
            <motion.div
              className="form-step"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="form-group">
                <label><FiTag /> Asset Name</label>
                <input
                  type="text"
                  placeholder="Enter asset name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label><FiFileText /> Description</label>
                <textarea
                  placeholder="Describe your asset..."
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
              </div>

              {/* IMAGE UPLOAD — replaces manual hash input */}
              <div className="form-group">
                <label><FiImage /> Upload Asset Image</label>
                <div 
                  className="image-upload-area"
                  style={{
                    border: '2px dashed var(--glass-border)',
                    borderRadius: '12px',
                    padding: '40px 20px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      opacity: 0,
                      cursor: 'pointer',
                      zIndex: 2,
                    }}
                  />
                  
                  {formData.imagePreview ? (
                    <img 
                      src={formData.imagePreview} 
                      alt="Preview" 
                      style={{
                        maxWidth: '100%',
                        maxHeight: '200px',
                        borderRadius: '8px',
                        objectFit: 'cover',
                      }}
                    />
                  ) : (
                    <div>
                      <FiUpload size={32} style={{ marginBottom: '10px', opacity: 0.5 }} />
                      <p>Click or drag to upload image</p>
                      <span style={{ fontSize: '12px', opacity: 0.5 }}>JPG, PNG, GIF up to 10MB</span>
                    </div>
                  )}
                </div>
                
                {uploading && (
                  <p style={{ fontSize: '13px', color: 'var(--accent-cyan)', marginTop: '8px' }}>
                    Uploading to IPFS...
                  </p>
                )}
                
                {formData.metadataCid && !uploading && (
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
                    ✓ Stored on IPFS
                  </p>
                )}
              </div>

              <motion.button
                type="button"
                className="form-btn-next"
                onClick={() => setStep(2)}
                disabled={!formData.metadataCid}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Next Step →
              </motion.button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              className="form-step"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="form-group">
                <label><FiDollarSign /> Price (ETH)</label>
                <input
                  type="number"
                  step="0.001"
                  placeholder="0.00"
                  value={formData.price}
                  onChange={(e) => setFormData({...formData, price: e.target.value})}
                  required
                />
              </div>

              <div className="price-preview">
                <div className="preview-row">
                  <span>Listing Price</span>
                  <span>{formData.price || '0'} ETH</span>
                </div>
                <div className="preview-row">
                  <span>Platform Fee (2.5%)</span>
                  <span>{(parseFloat(formData.price || 0) * 0.025).toFixed(4)} ETH</span>
                </div>
                <div className="preview-row total">
                  <span>You Receive</span>
                  <span>{(parseFloat(formData.price || 0) * 0.975).toFixed(4)} ETH</span>
                </div>
              </div>

              <div className="form-actions">
                <motion.button
                  type="button"
                  className="form-btn-back"
                  onClick={() => setStep(1)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  ← Back
                </motion.button>
                <motion.button
                  type="button"
                  className="form-btn-next"
                  onClick={() => setStep(3)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Review →
                </motion.button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              className="form-step"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="review-card">
                <h3><FiCheck /> Review Your Listing</h3>
                
                {formData.imagePreview && (
                  <div style={{ marginBottom: '16px', textAlign: 'center' }}>
                    <img 
                      src={formData.imagePreview} 
                      alt="Asset Preview" 
                      style={{
                        maxWidth: '200px',
                        maxHeight: '200px',
                        borderRadius: '12px',
                        objectFit: 'cover',
                      }}
                    />
                  </div>
                )}
                
                <div className="review-item">
                  <span className="review-label">Name</span>
                  <span className="review-value">{formData.name || 'Untitled'}</span>
                </div>
                <div className="review-item">
                  <span className="review-label">Description</span>
                  <span className="review-value">{formData.description || 'No description'}</span>
                </div>
                <div className="review-item highlight">
                  <span className="review-label">Price</span>
                  <span className="review-value">{formData.price} ETH</span>
                </div>
              </div>

              <div className="form-actions">
                <motion.button
                  type="button"
                  className="form-btn-back"
                  onClick={() => setStep(2)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  ← Back
                </motion.button>
                <motion.button
                  type="submit"
                  className="form-btn-submit"
                  disabled={listing || !formData.metadataCid}
                  whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(0, 240, 255, 0.3)' }}
                  whileTap={{ scale: 0.98 }}
                >
                  {listing ? 'Creating...' : 'Create Listing 🚀'}
                </motion.button>
              </div>
            </motion.div>
          )}
        </form>
      </motion.div>
    </div>
  );
}