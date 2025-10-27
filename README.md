# FHE Aim Trainer - Privacy-Preserving On-Chain Shooting Range

**An encrypted aim training game built on FHEVM, where player performance metrics remain fully homomorphic while enabling fair leaderboards.**

## 🎯 Overview

FHE Aim Trainer demonstrates practical applications of **Fully Homomorphic Encryption (FHEVM)** in on-chain gaming. Players train their aim by hitting encrypted targets, with all metrics (accuracy, hit rate, reaction time) stored as encrypted `euint32` values on-chain. The platform features privacy-preserving leaderboards where rankings are computed homomorphically without exposing individual player data.

**Project Name**: `fhevm-gaming-aiming`

## 🔐 Core Features

- **Privacy-Preserving Gaming**: All game metrics encrypted on-chain using euint32
- **FHE-Powered Rankings**: Leaderboards computed homomorphically with FHE.add, FHE.select, and FHE.max
- **Batch Decryption**: Efficient decryption with single EIP-712 signatures
- **Dynamic Access Control**: FHE.allow and FHE.allowThis for fine-grained permission management
- **Seamless Wallet Integration**: EIP-6963 support with persistent auto-reconnect
- **Dual-Mode Support**: Mock (local) and Relayer (testnet/mainnet) SDK integration

## 🛠️ Tech Stack

### Smart Contracts
- **Solidity** 0.8.27 + FHEVM
- **Hardhat** for compilation, testing, and deployment
- **Hardhat Deploy** for deployment management

### Frontend
- **Next.js 15** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **ethers.js v6** for blockchain interaction
- **@fhevm/mock-utils** (local development)
- **@zama-fhe/relayer-sdk** (testnet/mainnet)

### Key Libraries
- `@fhevm/contracts` - FHEVM smart contract interfaces
- `@zama-fhe/relayer-sdk` - Real network FHE support
- Canvas API for game rendering

## 📁 Project Structure

```
zama_gaming_aiming/
├── fhevm-hardhat-template/     # Smart contract project
│   ├── contracts/              # Solidity contracts
│   │   └── FHEAimTrainer.sol  # Main game contract
│   ├── deploy/                 # Deployment scripts
│   ├── test/                   # Contract tests
│   └── deployments/            # Deployment artifacts
│       ├── localhost/          # Local deployment
│       └── sepolia/            # Sepolia deployment
│
├── aim-trainer-frontend/       # Frontend application
│   ├── app/                    # Next.js pages
│   │   ├── page.tsx            # Landing page
│   │   ├── playground/         # Game page
│   │   ├── history/            # Game history
│   │   ├── leaderboard/        # Rankings
│   │   └── profile/            # Player stats
│   ├── components/             # React components
│   ├── hooks/                  # Custom hooks
│   │   ├── useGameEngine.tsx   # Game logic
│   │   └── useFHEAimTrainer.tsx # Contract interaction
│   ├── fhevm/                  # FHEVM integration
│   │   ├── fhevm.ts            # Instance management
│   │   └── loader.ts           # SDK dynamic loading
│   └── abi/                    # Generated ABI/address files
│
└── README.md                   # This file
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Hardhat node for local development
- MetaMask or compatible EIP-6963 wallet

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/fhevm-gaming-aiming.git
   cd fhevm-gaming-aiming
   ```

2. **Install contract dependencies**
   ```bash
   cd fhevm-hardhat-template
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../aim-trainer-frontend
   npm install
   ```

### Local Development

**Terminal 1: Start Hardhat Node**
```bash
cd fhevm-hardhat-template
npx hardhat node
```

**Terminal 2: Deploy Contracts**
```bash
cd fhevm-hardhat-template
npx hardhat deploy --network localhost
```

**Terminal 3: Start Frontend**
```bash
cd aim-trainer-frontend
npm run dev:mock
```

Open http://localhost:3000 in your browser.

### Sepolia Testnet

**Deploy to Sepolia**
```bash
cd fhevm-hardhat-template
npx hardhat deploy --network sepolia
```

**Start Frontend (Real SDK)**
```bash
cd aim-trainer-frontend
npm run dev
```

Configure your wallet to connect to Sepolia network.

## 🎮 How to Play

1. **Connect Wallet**: Click "Connect Wallet" and select your wallet
2. **Choose Mode**: Select shooting mode (Free Aim, Time Challenge, or Precision Mode)
3. **Aim & Shoot**: Click targets to improve your score
4. **Submit Results**: Game metrics are encrypted and stored on-chain
5. **View Leaderboard**: See your ranking without exposing individual data
6. **Check History**: Decrypt your personal game history

## 🔑 Contract Functions

### Public Functions
- `submitGameResult(mode, score, hits, shots, avgTime)` - Submit encrypted game result
- `setPublicViewPermission(bool enabled)` - Toggle leaderboard visibility
- `allowMyGameHistory()` - Re-authorize all game records for decryption
- `allowMyGameRecord(index)` - Re-authorize specific record

### View Functions
- `getPlayerStats(address)` - Get encrypted player statistics
- `getPlayerGameHistory(address)` - Get encrypted game history
- `getLeaderboardData()` - Get top players (if public)

## 🧪 Testing

```bash
cd fhevm-hardhat-template
npx hardhat test
```

Tests cover:
- Game result submission
- Statistics aggregation
- History management
- Public/private leaderboard permissions
- Authorization and decryption flows

## 📊 Architecture Highlights

### FHEVM Encryption Flow
1. User encrypts game metrics with `fhevmInstance.encrypt_uint32()`
2. Contract stores encrypted `euint32` values
3. FHE operations (add, select, max) aggregate rankings
4. Players decrypt only their own data with `decryptBatch()`

### Authorization Model
- Storage references authorized with `FHE.allow(value, userAddress)`
- Contract-internal access via `FHE.allowThis(value)`
- Dynamic re-authorization for history viewing

### Wallet Persistence
- EIP-6963 wallet discovery
- Auto-reconnection after refresh
- Multi-tier matching (UUID → name → single provider)

## 🌐 Deployed Contracts

### Sepolia Testnet
- **Contract**: `0x3134F558d1A88604019c27915E8b8613c4e5E12B`
- **Network**: Sepolia (Chain ID: 11155111)
- **Explorer**: [View on Etherscan](https://sepolia.etherscan.io/address/0x3134F558d1A88604019c27915E8b8613c4e5E12B)

### Local Development
- **Chain ID**: 31337
- **RPC**: http://127.0.0.1:8545

## 🤝 Contributing

This project demonstrates FHEVM capabilities. Contributions are welcome!

## 📝 License

MIT License

## 🙏 Acknowledgments

- Zama.ai for FHEVM infrastructure
- FHEVM community for documentation and support

---

**Note**: This project is for educational and demonstration purposes. FHEVM is currently deployed on testnets and supports local development.

