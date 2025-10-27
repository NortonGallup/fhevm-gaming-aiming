#!/bin/bash

echo "🧹 Complete Reset Script for FHE Aim Trainer"
echo "=============================================="
echo ""

# Navigate to project root
cd "$(dirname "$0")"

echo "📍 Step 1: Stopping any running Hardhat nodes..."
pkill -f "hardhat node" || echo "No Hardhat node running"
sleep 2

echo ""
echo "🗑️  Step 2: Cleaning Hardhat artifacts and deployments..."
cd fhevm-hardhat-template
npx hardhat clean
rm -rf deployments/localhost
rm -rf cache
rm -rf artifacts
mkdir -p deployments

echo ""
echo "🔨 Step 3: Recompiling contracts..."
npx hardhat compile

echo ""
echo "🚀 Step 4: Starting fresh Hardhat node..."
echo ""
echo "⚠️  Please run this command in a NEW TERMINAL:"
echo ""
echo "    cd fhevm-hardhat-template && npx hardhat node"
echo ""
echo "After the node starts, press ENTER here to continue..."
read

echo ""
echo "📦 Step 5: Deploying contracts..."
npx hardhat deploy --network localhost --reset

echo ""
echo "🔄 Step 6: Generating frontend ABI..."
cd ../aim-trainer-frontend
npm run genabi

echo ""
echo "✅ Reset complete!"
echo ""
echo "📋 Next steps:"
echo "1. Open browser and navigate to http://localhost:3000"
echo "2. Open DevTools (F12)"
echo "3. Go to Application → Local Storage → http://localhost:3000"
echo "4. Click 'Clear All'"
echo "5. Refresh page (Ctrl+Shift+R)"
echo "6. Reconnect wallet"
echo "7. Play a new game and test decryption"
echo ""
echo "🎯 The decryption should now work!"

