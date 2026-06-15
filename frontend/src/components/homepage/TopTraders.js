import React from 'react';
import { motion } from 'framer-motion';
import { FiAward, FiTrendingUp } from 'react-icons/fi';

const traders = [
  { rank: 1, address: '0x7a8b...9c0d', volume: '142.5', trades: 89, profit: '+23%', avatar: 'A' },
  { rank: 2, address: '0x1a2b...3c4d', volume: '98.2', trades: 64, profit: '+18%', avatar: 'B' },
  { rank: 3, address: '0x9e8f...7a6b', volume: '76.4', trades: 52, profit: '+31%', avatar: 'C' },
  { rank: 4, address: '0x3a4b...5c6d', volume: '54.1', trades: 41, profit: '+12%', avatar: 'D' },
  { rank: 5, address: '0x5c4d...3e2f', volume: '43.8', trades: 35, profit: '+45%', avatar: 'E' },
];

export default function TopTraders() {
  return (
    <section className="homepage-section">
      <div className="section-header">
        <h2 className="gradient-text"><FiAward style={{ display: 'inline', marginRight: '12px' }} />Top Traders</h2>
        <p>Leading performers this week</p>
      </div>
      <div className="glass" style={{ overflow: 'hidden' }}>
        <table className="leaderboard-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Trader</th>
              <th>Volume</th>
              <th>Trades</th>
              <th>Profit</th>
            </tr>
          </thead>
          <tbody>
            {traders.map((trader, index) => (
              <motion.tr
                key={trader.rank}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <td className="leaderboard-rank">#{trader.rank}</td>
                <td>
                  <div className="leaderboard-user">
                    <div className="leaderboard-avatar">{trader.avatar}</div>
                    <span>{trader.address}</span>
                  </div>
                </td>
                <td style={{ fontWeight: 600 }}>{trader.volume} ETH</td>
                <td>{trader.trades}</td>
                <td style={{ color: 'var(--accent-green)', fontWeight: 600 }}>
                  <FiTrendingUp style={{ display: 'inline', marginRight: '4px' }} />
                  {trader.profit}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
