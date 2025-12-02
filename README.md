# 🎓 DiplomaChain - Blockchain Diploma Management System

A decentralized application (DApp) for managing university diplomas on the Ethereum blockchain.

## Features

- ✅ Issue digital diplomas on the blockchain
- ✅ Verify diploma authenticity instantly
- ✅ Permanent and immutable records
- ✅ Secure and transparent
- ✅ Easy-to-use web interface

## Technologies Used

### Blockchain
- Solidity 0.8.19
- Hardhat
- Ethereum (Sepolia Testnet)
- OpenZeppelin Contracts
- Ethers.js

### Frontend
- React.js
- React Router
- MetaMask Integration

##  Installation

### Prerequisites
- Node.js (v20+)
- MetaMask Browser Extension
- Git

### Setup

1. Clone the repository:
```bash
git clone https://github.com/VOTRE_USERNAME/diploma-blockchain.git
cd diploma-blockchain
```

2. Install dependencies:
```bash
npm install
cd frontend
npm install
cd ..
```

3. Create `.env` file in the root directory:
```
INFURA_API_KEY=your_infura_api_key
PRIVATE_KEY=your_metamask_private_key
```

4. Compile smart contracts:
```bash
npx hardhat compile
```

5. Deploy to Sepolia testnet:
```bash
npx hardhat run scripts/deploy.js --network sepolia
```

6. Update contract address in `frontend/src/config.js`

7. Start the frontend:
```bash
cd frontend
npm start
```

##  Usage

### For Universities
1. Connect MetaMask wallet
2. Get authorized by the contract owner
3. Issue diplomas to students

### For Students
1. Connect MetaMask wallet
2. View your diplomas in "My Diplomas"
3. Share diploma ID for verification

### For Verifiers
1. Enter diploma ID
2. Verify authenticity instantly
3. View all diploma details

##  Smart Contract

**Deployed on Sepolia Testnet:**
- Contract Address: `0x3f6ae6CEfc8A87CBD1542eEeE037eB08833b2401`
- [View on Etherscan](https://sepolia.etherscan.io/address/0x3f6ae6CEfc8A87CBD1542eEeE037eB08833b2401)

##  Security

- Only authorized universities can issue diplomas
- Diplomas are immutable once issued
- All transactions are transparent on the blockchain
- Private keys never exposed

##  License

MIT License

##  Author

Your Name - [Your GitHub](https://github.com/VOTRE_USERNAME)

##  Acknowledgments

- OpenZeppelin for secure smart contract libraries
- Hardhat for development environment
- Ethereum community
