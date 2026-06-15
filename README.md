# 🔗 P2PTradeX

**A production-grade decentralized peer-to-peer asset trading dApp**

Built with Solidity, Hardhat, React, Three.js, and Node.js.

## 🚀 Features

- **Smart Contract Escrow**: Trustless peer-to-peer trading with secure fund holding
- **MetaMask Integration**: Seamless wallet connection with auto-reconnect
- **3D Interactive UI**: Blockchain-inspired 3D background with floating cubes, tokens, and particle effects
- **Gas Optimized**: Solidity ^0.8.19 with packed structs, unchecked math, and minimal storage writes
- **Real-time Activity Feed**: Live blockchain event tracking via WebSocket
- **Dark/Light Theme**: Premium glassmorphism design with cyberpunk aesthetics
- **Responsive Design**: Fully responsive for mobile and desktop

## 📁 Project Structure

```
p2ptradex/
├── contracts/
│   └── P2PTradeX.sol          # Gas-optimized Solidity smart contract
├── scripts/
│   └── deploy.js              # Hardhat deployment script
├── test/
│   └── P2PTradeX.test.js      # Comprehensive test suite
├── frontend/
│   ├── src/
│   │   ├── App.js              # Main app with routing
│   │   ├── index.js            # Entry point
│   │   ├── components/
│   │   │   ├── Navbar.js       # Navigation with wallet info
│   │   │   ├── Hero.js         # Landing page with 3D scene
│   │   │   └── BlockchainBackground.js  # Three.js 3D background
│   │   ├── pages/
│   │   │   ├── Marketplace.js   # Asset marketplace grid
│   │   │   ├── Dashboard.js     # User portfolio & withdrawals
│   │   │   ├── AssetDetail.js   # Individual asset view
│   │   │   ├── CreateListing.js # Multi-step listing form
│   │   │   └── ActivityFeed.js  # Real-time event feed
│   │   ├── hooks/
│   │   │   ├── useWeb3.js      # MetaMask + ethers.js integration
│   │   │   └── useTheme.js     # Dark/light mode management
│   │   ├── utils/
│   │   │   └── contract.js     # Contract ABI & address
│   │   └── styles/
│   │       └── globals.css     # Glassmorphism + cyberpunk styles
│   └── public/
│       └── index.html
├── backend/
│   ├── index.js                # Express server + WebSocket
│   ├── routes/
│   │   ├── users.js            # User profile API
│   │   ├── assets.js           # Asset metadata API
│   │   ├── activity.js         # Activity feed API
│   │   └── health.js           # Health check endpoint
│   └── models/
│       ├── User.js             # User schema
│       ├── Asset.js            # Asset schema
│       └── Activity.js         # Activity schema
├── hardhat.config.js           # Hardhat configuration
└── package.json
```

## 🛠️ Setup & Installation

### Prerequisites

- Node.js v16+
- MetaMask browser extension
- Ganache (local blockchain) or Hardhat Network
- MongoDB (optional - backend works without DB)

### 1. Clone & Install Dependencies

```bash
git clone <repository-url>
cd p2ptradex

# Install contract dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..

# Install backend dependencies (optional)
cd backend
npm install
cd ..
```

### 2. Start Local Blockchain

```bash
# Option A: Hardhat local node
npx hardhat node

# Option B: Ganache (install separately)
ganache-cli --fork --deterministic --accounts 10 --host 0.0.0.0
```

### 3. Deploy Smart Contract

```bash
# Copy environment template
cp .env.template .env

# Deploy to local network
npx hardhat run scripts/deploy.js --network localhost

# The contract address will be saved to deployment.json
# Update frontend/src/utils/contract.js with the deployed address
```

### 4. Configure MetaMask

1. Open MetaMask
2. Add network:
   - Network Name: `Hardhat Local`
   - RPC URL: `http://127.0.0.1:8545`
   - Chain ID: `1337`
   - Currency Symbol: `ETH`
3. Import an account using a private key from Hardhat/Ganache

### 5. Start Frontend

```bash
cd frontend
npm start
# Opens at http://localhost:3000
```

### 6. Start Backend (Optional)

```bash
cd backend
npm run dev
# Runs on http://localhost:5000
# WebSocket on ws://localhost:5000
```

## 🧪 Testing

```bash
# Run smart contract tests
npx hardhat test

# Run with gas reporter
REPORT_GAS=true npx hardhat test

# Run frontend tests
cd frontend && npm test
```

## 🎨 Design System

- **Glassmorphism**: `backdrop-filter: blur(16px)` with semi-transparent backgrounds
- **Neon Cyberpunk**: Cyan (#00f0ff) and Magenta (#ff00ff) accents
- **Typography**: Inter (body) + Space Grotesk (display)
- **3D Elements**: Floating blockchain cubes, tokens, particle fields
- **Animations**: Framer Motion for smooth page transitions and micro-interactions

## 🔐 Security Features

- Reentrancy protection via checks-effects-interactions pattern
- Custom error messages (gas efficient vs string reverts)
- Escrow-based fund management
- Input validation on all functions
- OpenZeppelin-inspired patterns

## 📊 Gas Optimization

- Packed structs (minimizing storage slots)
- `unchecked` arithmetic where safe
- Events instead of storage for logs
- Minimal storage writes
- No unnecessary loops
- Immutable variables for constants

## 🌐 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/users/:address` | GET | Get user profile |
| `/api/users/:address` | POST | Create/update profile |
| `/api/assets` | GET | List all assets |
| `/api/assets/:id` | GET | Get asset details |
| `/api/assets` | POST | Create/update asset |
| `/api/activity` | GET | Get activity feed |
| `/api/activity` | POST | Log new activity |
| `/api/health` | GET | Health check |

## 📜 License

MIT License - see LICENSE file for details.

## 🙏 Credits

- React Three Fiber for 3D rendering
- Framer Motion for animations
- Ethers.js for blockchain interaction
- Hardhat for development environment
