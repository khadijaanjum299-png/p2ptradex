import React from 'react';
import Slider from 'react-slick';
import { motion } from 'framer-motion';
import { FiTrendingUp, FiHeart } from 'react-icons/fi';

const trendingData = [
  { id: 1, name: 'Crypto Avatar #204', price: '5.2', change: '+23%', image: 'https://picsum.photos/400/300?random=7' },
  { id: 2, name: 'Meta Land #891', price: '12.8', change: '+18%', image: 'https://picsum.photos/400/300?random=8' },
  { id: 3, name: 'Pixel Warrior #55', price: '0.45', change: '+156%', image: 'https://picsum.photos/400/300?random=9' },
  { id: 4, name: 'Void Entity #12', price: '8.9', change: '+42%', image: 'https://picsum.photos/400/300?random=10' },
  { id: 5, name: 'Neon City #333', price: '3.1', change: '+67%', image: 'https://picsum.photos/400/300?random=11' },
];

const settings = {
  dots: false,
  infinite: true,
  speed: 500,
  slidesToShow: 3,
  slidesToScroll: 1,
  autoplay: true,
  autoplaySpeed: 2500,
  pauseOnHover: true,
  responsive: [
    { breakpoint: 1024, settings: { slidesToShow: 2 } },
    { breakpoint: 640, settings: { slidesToShow: 1 } },
  ],
};

export default function TrendingNFTs() {
  return (
    <section className="homepage-section">
      <div className="section-header">
        <h2 className="gradient-text"><FiTrendingUp style={{ display: 'inline', marginRight: '12px' }} />Trending NFTs</h2>
        <p>Hot assets gaining momentum right now</p>
      </div>
      <Slider {...settings}>
        {trendingData.map((item, i) => (
          <motion.div key={item.id} className="carousel-card" whileHover={{ y: -5 }}>
            <div className="carousel-card-inner">
              <div className="carousel-image">
                <img src={item.image} alt={item.name} loading="lazy" />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <h3 className="carousel-title">{item.name}</h3>
                <span style={{ color: 'var(--accent-green)', fontWeight: 600, fontSize: '14px' }}>{item.change}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="carousel-price">{item.price} ETH</span>
                <button className="watchlist-btn"><FiHeart /></button>
              </div>
            </div>
          </motion.div>
        ))}
      </Slider>
    </section>
  );
}
