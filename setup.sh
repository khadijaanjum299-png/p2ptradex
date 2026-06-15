#!/bin/bash
set -e

echo "🚀 P2PTradeX Setup Script"
echo "=========================="

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}Step 1: Installing contract dependencies...${NC}"
npm install

echo -e "${BLUE}Step 2: Starting local blockchain...${NC}"
npx hardhat node &
HARDHAT_PID=$!
sleep 5

echo -e "${BLUE}Step 3: Deploying smart contract...${NC}"
npx hardhat run scripts/deploy.js --network localhost

echo -e "${BLUE}Step 4: Installing frontend dependencies...${NC}"
cd frontend
npm install

echo -e "${BLUE}Step 5: Starting frontend...${NC}"
npm start &
FRONTEND_PID=$!
cd ..

echo -e "${BLUE}Step 6: Installing backend dependencies (optional)...${NC}"
cd backend
npm install

echo -e "${BLUE}Step 7: Starting backend...${NC}"
npm run dev &
BACKEND_PID=$!
cd ..

echo ""
echo -e "${GREEN}✅ P2PTradeX is running!${NC}"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:5000"
echo "   Blockchain: http://localhost:8545"
echo ""
echo "   Press Ctrl+C to stop all services"
echo ""

# Wait for interrupt
trap "kill $HARDHAT_PID $FRONTEND_PID $BACKEND_PID 2>/dev/null; exit" INT
wait
