import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronDown } from 'react-icons/fi';

const faqs = [
  { q: 'How does the escrow system work?', a: 'When a buyer purchases an asset, their ETH is held in the smart contract. The seller transfers ownership, and once confirmed, the contract releases funds to the seller. If disputes arise, either party can cancel before transfer.' },
  { q: 'What fees does P2PTradeX charge?', a: 'We charge a flat 2.5% platform fee on successful trades. There are no listing fees, no withdrawal fees, and no hidden charges. Gas fees are paid to the network, not to us.' },
  { q: 'Is my asset data stored on IPFS?', a: 'Yes. All asset metadata and images are uploaded to IPFS for decentralized, permanent storage. This ensures your assets remain accessible even if our servers go down.' },
  { q: 'Which wallets are supported?', a: 'We currently support MetaMask and any WalletConnect-compatible wallet. Hardware wallets like Ledger and Trezor work through MetaMask integration.' },
  { q: 'Can I cancel a listing?', a: 'Yes. As the asset owner, you can cancel your listing at any time before it is purchased. There is no penalty for cancelling listings.' },
  { q: 'How do I withdraw my earnings?', a: 'After a successful sale, your proceeds are held in the contract. Click "Withdraw" in your dashboard to transfer funds to your wallet instantly.' },
  { q: 'Is P2PTradeX audited?', a: 'Our smart contracts follow OpenZeppelin best practices and use the checks-effects-interactions pattern. Contract code is verified on Etherscan for public audit.' },
  { q: 'What happens if a trade fails?', a: 'If a trade cannot complete, the buyer receives a full refund automatically. The smart contract handles all edge cases without manual intervention.' },
];

function FAQItem({ item, isOpen, onClick }) {
  return (
    <div className="faq-item">
      <div className="faq-question" onClick={onClick}>
        <span>{item.q}</span>
        <FiChevronDown className={`faq-icon ${isOpen ? 'open' : ''}`} />
      </div>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="faq-answer open"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {item.a}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <section className="homepage-section">
      <div className="section-header">
        <h2 className="gradient-text">Frequently Asked Questions</h2>
        <p>Everything you need to know</p>
      </div>
      <div className="glass" style={{ maxWidth: '800px', margin: '0 auto', padding: '32px' }}>
        {faqs.map((item, index) => (
          <FAQItem
            key={index}
            item={item}
            isOpen={openIndex === index}
            onClick={() => setOpenIndex(openIndex === index ? null : index)}
          />
        ))}
      </div>
    </section>
  );
}
