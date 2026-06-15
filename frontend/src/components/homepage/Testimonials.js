import React from 'react';
import Slider from 'react-slick';
import { motion } from 'framer-motion';
import { FiStar } from 'react-icons/fi';

const testimonials = [
  { name: 'Alex Chen', role: 'NFT Collector', text: 'P2PTradeX has completely changed how I trade. The escrow system gives me peace of mind on every transaction.', rating: 5 },
  { name: 'Sarah Johnson', role: 'Digital Artist', text: 'Listing my artwork is seamless. I sold my first piece within hours of uploading. The 3D interface is stunning!', rating: 5 },
  { name: 'Michael Park', role: 'Crypto Trader', text: 'The lowest fees I have found on any P2P platform. The real-time activity feed keeps me informed of market movements.', rating: 5 },
  { name: 'Emma Wilson', role: 'Blockchain Developer', text: 'Finally a DApp that feels like a real product. Smart contracts are clean, gas-optimized, and fully transparent.', rating: 5 },
];

const settings = {
  dots: true,
  infinite: true,
  speed: 500,
  slidesToShow: 3,
  slidesToScroll: 1,
  autoplay: true,
  autoplaySpeed: 4000,
  pauseOnHover: true,
  responsive: [
    { breakpoint: 1024, settings: { slidesToShow: 2 } },
    { breakpoint: 640, settings: { slidesToShow: 1 } },
  ],
};

export default function Testimonials() {
  return (
    <section className="homepage-section">
      <div className="section-header">
        <h2 className="gradient-text">What Traders Say</h2>
        <p>Trusted by thousands worldwide</p>
      </div>
      <Slider {...settings}>
        {testimonials.map((t, i) => (
          <motion.div key={i} className="carousel-card" whileHover={{ y: -5 }}>
            <div className="testimonial-card glass">
              <div style={{ display: 'flex', gap: '4px', marginBottom: '16px', color: '#ffd700' }}>
                {[...Array(t.rating)].map((_, j) => <FiStar key={j} fill="#ffd700" />)}
              </div>
              <p className="testimonial-quote">"{t.text}"</p>
              <div className="testimonial-author">{t.name}</div>
              <div className="testimonial-role">{t.role}</div>
            </div>
          </motion.div>
        ))}
      </Slider>
    </section>
  );
}
