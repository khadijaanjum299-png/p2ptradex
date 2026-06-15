import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FiUpload, FiCheck, FiX, FiLink, FiImage, FiFile } from 'react-icons/fi';
import { uploadToIPFS, getIPFSUrl } from '../../services/ipfs';

export default function IPFSUpload() {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState([]);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      setFiles([...files, ...Array.from(e.dataTransfer.files)]);
    }
  }, [files]);

  const handleFileSelect = (e) => {
    if (e.target.files?.[0]) {
      setFiles([...files, ...Array.from(e.target.files)]);
    }
  };

  const removeFile = (index) => setFiles(files.filter((_, i) => i !== index));

  const uploadToIPFS = async () => {
    if (files.length === 0) return;
    setUploading(true);
    setProgress(0);

    try {
      const uploadPromises = files.map(async (file) => {
        const { cid } = await uploadToIPFS(file);
        return {
          name: file.name,
          cid: cid,
          url: getIPFSUrl(cid),
          size: (file.size / 1024).toFixed(2) + ' KB'
        };
      });

      setProgress(50);
      const uploadResults = await Promise.all(uploadPromises);
      setProgress(100);
      setResults(uploadResults);
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const copyLink = (url) => {
    navigator.clipboard.writeText(url);
    alert('IPFS link copied!');
  };

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title gradient-text"><FiUpload style={{ display: 'inline', marginRight: '12px' }} />IPFS Upload</h1>
        <p className="page-subtitle">Decentralized storage for your assets</p>
      </motion.div>

      <motion.div 
        className="create-form-container glass"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div 
          className={`ipfs-upload-zone ${dragActive ? 'active' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => document.getElementById('file-input').click()}
        >
          <FiImage style={{ fontSize: '48px', color: 'var(--accent-cyan)', marginBottom: '16px' }} />
          <h3>Drag & Drop files here</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>or click to browse</p>
          <input id="file-input" type="file" multiple onChange={handleFileSelect} style={{ display: 'none' }} />
        </div>

        {files.length > 0 && (
          <div style={{ marginTop: '24px' }}>
            <h4 style={{ marginBottom: '12px' }}>Selected Files ({files.length})</h4>
            {files.map((file, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <FiFile style={{ color: 'var(--accent-cyan)' }} />
                  <span>{file.name}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>({(file.size / 1024).toFixed(2)} KB)</span>
                </div>
                <button onClick={() => removeFile(i)} style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer' }}><FiX /></button>
              </div>
            ))}

            {uploading && (
              <div style={{ marginTop: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span>Uploading to IPFS...</span>
                  <span>{progress}%</span>
                </div>
                <div className="ipfs-progress">
                  <div className="ipfs-progress-bar" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}

            {!uploading && progress === 0 && (
              <motion.button 
                className="cta-primary" 
                onClick={uploadToIPFS}
                style={{ marginTop: '16px', width: '100%' }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <FiUpload /> Upload to IPFS
              </motion.button>
            )}
          </div>
        )}

        {results.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '24px' }}>
            <h4 style={{ marginBottom: '12px', color: 'var(--accent-green)' }}><FiCheck /> Upload Complete</h4>
            {results.map((r, i) => (
              <div key={i} className="glass" style={{ padding: '16px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontWeight: 600 }}>{r.name}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{r.size}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(0,0,0,0.3)', padding: '8px', borderRadius: '6px' }}>
                  <FiLink style={{ color: 'var(--accent-cyan)', flexShrink: 0 }} />
                  <span style={{ fontSize: '13px', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.url}</span>
                  <button onClick={() => copyLink(r.url)} style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', cursor: 'pointer', flexShrink: 0 }}>Copy</button>
                </div>
                <div style={{ marginTop: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>CID: {r.cid}</div>
              </div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
