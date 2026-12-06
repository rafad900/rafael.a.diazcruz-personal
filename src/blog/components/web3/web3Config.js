import { id } from 'ethers';

export const NETWORKS = {
  sepolia: {
    name: 'Ethereum Sepolia',
    chainId: 11155111,
    rpcUrl: process.env.REACT_APP_SEPOLIA_RPC_URL || 'https://ethereum-sepolia-rpc.publicnode.com',
    explorerUrl: 'https://sepolia.etherscan.io',
  },
  baseSepolia: {
    name: 'Base Sepolia',
    chainId: 84532,
    rpcUrl: process.env.REACT_APP_BASE_SEPOLIA_RPC_URL || 'https://base-sepolia-rpc.publicnode.com',
    explorerUrl: 'https://sepolia.basescan.org',
  },
};

export const COUNTER_ABI = [
  'event Incremented(address indexed caller, uint256 count)',
  'function count() view returns (uint256)',
  'function increment() external',
  'function reset() external',
];

export const COUNTER_BYTECODE = `0x608060405234801561000f575f80fd5b506102018061001d5f395ff3fe608060405234801561000f575f80fd5b506004361061003f575f3560e01c806306661abd14610043578063d09de08a14610061578063d826f88f1461006b575b5f80fd5b61004b610075565b6040516100589190610152565b60405180910390f35b61006961007a565b005b6100736100e3565b005b5f5481565b60015f8082825461008b9190610198565b925050819055503373ffffffffffffffffffffffffffffffffffffffff167f38ac789ed44572701765277c4d0970f2db1c1a571ed39e84358095ae4eaa54205f546040516100d99190610152565b60405180910390a2565b5f80819055503373ffffffffffffffffffffffffffffffffffffffff167f38ac789ed44572701765277c4d0970f2db1c1a571ed39e84358095ae4eaa54205f546040516101309190610152565b60405180910390a2565b5f819050919050565b61014c8161013a565b82525050565b5f6020820190506101655f830184610143565b92915050565b7f4e487b71000000000000000000000000000000000000000000000000000000005f52601160045260245ffd5b5f6101a28261013a565b91506101ad8361013a565b92508282019050808211156101c5576101c461016b565b5b9291505056fea2646970667358221220a56d834ee8d409ed8ae0919a80291665fbcd69a39e0a4e51847fbd612a7ba5a864736f6c63430008180033`;

export const TRANSFER_TOPIC = id('Transfer(address,address,uint256)');

export const VOTE_OPTIONS = [
  'Live astronomy feed',
  'More City Drive systems',
  'Molecular simulation lab',
  'Offline-first model tools',
];
