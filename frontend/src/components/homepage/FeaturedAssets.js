import React from 'react';
import Slider from 'react-slick';
import { motion } from 'framer-motion';
import { FiHeart, FiExternalLink } from 'react-icons/fi';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

const featuredData = [
  { id: 1, name: 'Cyber Punk #001', price: '2.5', image: 'https://picsum.photos/400/300?random=1', creator: '0x1234...5678' },
  { id: 2, name: 'Neon Genesis #042', price: '1.8', image: 'https://picsum.photos/400/300?random=2', creator: '0xabcd...efgh' },
  { id: 3, name: 'Digital Soul #007', price: '3.2', image: 'https://picsum.photos/400/300?random=3', creator: '0x9876...5432' },
  { id: 4, name: 'Matrix Token #099', price: '0.9', image: 'https://picsum.photos/400/300?random=4', creator: '0x1111...2222' },
  { id: 5, name: 'Quantum Bit #015', price: '4.1', image: 'https://picsum.photos/400/300?random=5', creator: '0x3333...4444' },
  { id: 6, name: 'Ether Wave #077', price: '1.5', image: 'https://picsum.photos/400/300?random=6', creator: '0x5555...6666' },
];

const carouselSettings = {
  dots: true,
  infinite: true,
  speed: 500,
  slidesToShow: 4,
  slidesToScroll: 1,
  autoplay: true,
  autoplaySpeed: 3000,
  pauseOnHover: true,
  responsive: [
    { breakpoint: 1024, settings: { slidesToShow: 3 } },
    { breakpoint: 768, settings: { slidesToShow: 2 } },
    { breakpoint: 480, settings: { slidesToShow: 1 } },
  ],
};

function FeaturedCard({ item }) {
  return (
    <motion.div 
      className="carousel-card"
      whileHover={{ y: -5 }}
    >
      <div className="carousel-card-inner">
        <div className="carousel-image">
          <img src={item.image} alt={item.name} loading="lazy" />
          <span className="featured-badge">Featured</span>
        </div>
        <h3 className="carousel-title">{item.name}</h3>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px' }}>
          by {item.creator}
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="carousel-price">{item.price} ETH</span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="watchlist-btn"><FiHeart /></button>
            <button className="watchlist-btn"><FiExternalLink /></button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function FeaturedAssets() {
  return (
    <section className="homepage-section">
      <div className="section-header">
        <h2 className="gradient-text">Featured Assets</h2>
        <p>Hand-picked premium digital collectibles</p>
      </div>
      <Slider {...carouselSettings} className="carousel-container">
        {featuredData.map(item => <FeaturedCard key={item.id} item={item} />)}
      </Slider>
    </section>
  );
}
