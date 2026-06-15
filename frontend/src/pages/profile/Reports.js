import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useWeb3 } from '../../hooks/useWeb3';
import { ethers } from 'ethers';
import { jsPDF } from 'jspdf';
import Papa from 'papaparse';
import { FiExternalLink, FiPrinter, FiFileText, FiFilter } from 'react-icons/fi';

export default function Reports() {
  const { account, contract, isConnected } = useWeb3();
  const [transactions, setTransactions] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [dateRange, setDateRange] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const reportRef = useRef();

  useEffect(() => {
    if (isConnected && contract) loadTransactions();
  }, [isConnected, contract]);

  const loadTransactions = async () => {
    try {
      const purchased = await contract.queryFilter(contract.filters.AssetPurchased());
      const listed = await contract.queryFilter(contract.filters.AssetListed());
      const cancelled = await contract.queryFilter(contract.filters.AssetCancelled());

      const all = await Promise.all([
        ...purchased.map(async (e) => ({
          type: e.args.buyer.toLowerCase() === account.toLowerCase() ? 'buy' : 'sell',
          assetId: e.args.id.toString(),
          price: ethers.utils.formatEther(e.args.price),
          from: e.args.seller,
          to: e.args.buyer,
          txHash: e.transactionHash,
          timestamp: new Date((await e.getBlock()).timestamp * 1000).toISOString(),
          gasFee: '0.002',
          platformFee: (parseFloat(ethers.utils.formatEther(e.args.price)) * 0.025).toFixed(4),
        })),
        ...listed.map(async (e) => ({
          type: 'list',
          assetId: e.args.id.toString(),
          price: ethers.utils.formatEther(e.args.price),
          from: e.args.owner,
          to: '-',
          txHash: e.transactionHash,
          timestamp: new Date((await e.getBlock()).timestamp * 1000).toISOString(),
          gasFee: '0.001',
          platformFee: '0',
        })),
        ...cancelled.map(async (e) => ({
          type: 'cancel',
          assetId: e.args.id.toString(),
          price: '-',
          from: e.args.owner,
          to: '-',
          txHash: e.transactionHash,
          timestamp: new Date((await e.getBlock()).timestamp * 1000).toISOString(),
          gasFee: '0.001',
          platformFee: '0',
        })),
      ]);

      const sorted = all.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      setTransactions(sorted);
      setFiltered(sorted);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    let result = transactions;
    if (typeFilter !== 'all') result = result.filter(t => t.type === typeFilter);
    if (dateRange !== 'all') {
      const now = new Date();
      const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90;
      const cutoff = new Date(now - days * 86400000);
      result = result.filter(t => new Date(t.timestamp) > cutoff);
    }
    setFiltered(result);
  }, [dateRange, typeFilter, transactions]);

  const totalBought = filtered.filter(t => t.type === 'buy').reduce((a, b) => a + parseFloat(b.price || 0), 0);
  const totalSold = filtered.filter(t => t.type === 'sell').reduce((a, b) => a + parseFloat(b.price || 0), 0);
  const totalGas = filtered.reduce((a, b) => a + parseFloat(b.gasFee), 0);
  const totalPlatform = filtered.reduce((a, b) => a + parseFloat(b.platformFee), 0);
  const pnl = (totalSold - totalBought).toFixed(4);

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('P2PTradeX Transaction Report', 20, 20);
    doc.setFontSize(12);
    doc.text(`Wallet: ${account}`, 20, 35);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 20, 45);
    doc.text(`Total Bought: ${totalBought} ETH`, 20, 60);
    doc.text(`Total Sold: ${totalSold} ETH`, 20, 70);
    doc.text(`Gas Fees: ${totalGas} ETH`, 20, 80);
    doc.text(`Platform Fees: ${totalPlatform} ETH`, 20, 90);
    doc.text(`P&L: ${pnl} ETH`, 20, 100);

    let y = 120;
    doc.text('Transactions:', 20, y);
    y += 10;
    filtered.forEach(t => {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.text(`${t.type.toUpperCase()} | Asset #${t.assetId} | ${t.price} ETH | ${new Date(t.timestamp).toLocaleDateString()}`, 20, y);
      y += 8;
    });
    doc.save('p2ptradex-report.pdf');
  };

  const downloadCSV = () => {
    const csv = Papa.unparse(filtered.map(t => ({
      Type: t.type,
      AssetID: t.assetId,
      Price: t.price,
      From: t.from,
      To: t.to,
      GasFee: t.gasFee,
      PlatformFee: t.platformFee,
      TxHash: t.txHash,
      Timestamp: t.timestamp,
    })));
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'p2ptradex-report.csv';
    a.click();
  };

  const printReport = () => window.print();

  if (!isConnected) {
    return (
      <div className="page-container">
        <div className="connect-prompt glass">
          <h2>Connect Your Wallet</h2>
          <p>Generate transaction reports and analytics</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title gradient-text"><FiFileText style={{ display: 'inline', marginRight: '12px' }} />Transaction Reports</h1>
      </motion.div>

      <div className="report-filters">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FiFilter />
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
            <option value="all">All Types</option>
            <option value="buy">Buy</option>
            <option value="sell">Sell</option>
            <option value="list">List</option>
            <option value="cancel">Cancel</option>
          </select>
        </div>
        <select value={dateRange} onChange={e => setDateRange(e.target.value)}>
          <option value="all">All Time</option>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
        </select>
      </div>

      <div className="dashboard-grid" style={{ marginBottom: '32px' }}>
        <div className="dashboard-card glass">
          <div className="card-header"><h3>Total Bought</h3></div>
          <div className="stat-count"><span className="count-value">{totalBought.toFixed(4)}</span><span className="count-label">ETH</span></div>
        </div>
        <div className="dashboard-card glass">
          <div className="card-header"><h3>Total Sold</h3></div>
          <div className="stat-count"><span className="count-value">{totalSold.toFixed(4)}</span><span className="count-label">ETH</span></div>
        </div>
        <div className="dashboard-card glass">
          <div className="card-header"><h3>P&L</h3></div>
          <div className="stat-count"><span className="count-value" style={{ color: parseFloat(pnl) >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>{pnl}</span><span className="count-label">ETH</span></div>
        </div>
        <div className="dashboard-card glass">
          <div className="card-header"><h3>Total Fees</h3></div>
          <div className="stat-count"><span className="count-value">{(parseFloat(totalGas) + parseFloat(totalPlatform)).toFixed(4)}</span><span className="count-label">ETH</span></div>
        </div>
      </div>

      <div className="report-actions no-print" style={{ marginBottom: '24px' }}>
        <button className="report-btn pdf" onClick={downloadPDF}><FiExternalLink /> Download PDF</button>
        <button className="report-btn csv" onClick={downloadCSV}><FiExternalLink /> Download CSV</button>
        <button className="report-btn print" onClick={printReport}><FiPrinter /> Print</button>
      </div>

      <div ref={reportRef} className="report-container">
        <table className="report-table">
          <thead>
            <tr>
              <th>Type</th><th>Asset</th><th>Price</th><th>From</th><th>To</th><th>Gas</th><th>Fee</th><th>Date</th><th>Tx</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t, i) => (
              <tr key={i}>
                <td><span className={`asset-row-status ${t.type}`}>{t.type.toUpperCase()}</span></td>
                <td>#{t.assetId}</td>
                <td>{t.price} ETH</td>
                <td>{t.from.slice(0, 6)}...</td>
                <td>{t.to !== '-' ? t.to.slice(0, 6) + '...' : '-'}</td>
                <td>{t.gasFee}</td>
                <td>{t.platformFee}</td>
                <td>{new Date(t.timestamp).toLocaleDateString()}</td>
                <td><a href={`https://etherscan.io/tx/${t.txHash}`} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-cyan)' }}>{t.txHash.slice(0, 8)}...</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
