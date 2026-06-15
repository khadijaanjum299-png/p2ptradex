import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Web3Provider } from './hooks/useWeb3';
import { ThemeProvider } from './hooks/useTheme';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import FeaturedAssets from './components/homepage/FeaturedAssets';
import TrendingNFTs from './components/homepage/TrendingNFTs';
import RecentlySold from './components/homepage/RecentlySold';
import LiveActivity from './components/homepage/LiveActivity';
import TopTraders from './components/homepage/TopTraders';
import PlatformStats from './components/homepage/PlatformStats';
import SupportedNetworks from './components/homepage/SupportedNetworks';
import Benefits from './components/homepage/Benefits';
import HowItWorks from './components/homepage/HowItWorks';
import SecuritySection from './components/homepage/SecuritySection';
import Testimonials from './components/homepage/Testimonials';
import FAQ from './components/homepage/FAQ';
import CTASection from './components/homepage/CTASection';
import Footer from './components/homepage/Footer';
import Marketplace from './pages/Marketplace';
import Dashboard from './pages/Dashboard';
import AssetDetail from './pages/AssetDetail';
import CreateListing from './pages/CreateListing';
import ActivityFeed from './pages/ActivityFeed';
import Profile from './pages/profile/Profile';
import Reports from './pages/profile/Reports';
import Watchlist from './pages/profile/Watchlist';
import Notifications from './pages/profile/Notifications';
import IPFSUpload from './components/ipfs/IPFSUpload';
import './styles/globals.css';

function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedAssets />
      <TrendingNFTs />
      <RecentlySold />
      <LiveActivity />
      <TopTraders />
      <PlatformStats />
      <SupportedNetworks />
      <Benefits />
      <HowItWorks />
      <SecuritySection />
      <Testimonials />
      <FAQ />
      <CTASection />
      <Footer />
    </>
  );
}

function App() {
  return (
    <Web3Provider>
      <ThemeProvider>
        <Router>
          <div className="app-container">
            <Navbar />
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/marketplace" element={<Marketplace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/asset/:id" element={<AssetDetail />} />
                <Route path="/create" element={<CreateListing />} />
                <Route path="/activity" element={<ActivityFeed />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/watchlist" element={<Watchlist />} />
                <Route path="/notifications" element={<Notifications />} />
              
              </Routes>
            </AnimatePresence>
          </div>
        </Router>
      </ThemeProvider>
    </Web3Provider>
  );
}

export default App;
