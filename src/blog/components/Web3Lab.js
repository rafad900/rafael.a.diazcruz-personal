import React from 'react';
import { Blocks, Fingerprint, Radio, Vote, Wallet } from 'lucide-react';
import { BrowserProvider, JsonRpcProvider } from 'ethers';
import BlockchainExplorer from './web3/BlockchainExplorer';
import ContractPlayground from './web3/ContractPlayground';
import LiveChainFeed from './web3/LiveChainFeed';
import ProvenancePanel from './web3/ProvenancePanel';
import VotingPanel from './web3/VotingPanel';
import { NETWORKS } from './web3/web3Config';
import { shortenHash } from './web3Utils';

const tabs = [
  { id: 'explorer', label: 'Explorer', icon: Blocks },
  { id: 'provenance', label: 'Provenance', icon: Fingerprint },
  { id: 'vote', label: 'Vote', icon: Vote },
  { id: 'contract', label: 'Contract', icon: Wallet },
  { id: 'feed', label: 'Live Feed', icon: Radio },
];

export default function Web3Lab() {
  const [activeTab, setActiveTab] = React.useState('explorer');
  const [networkKey, setNetworkKey] = React.useState('sepolia');
  const [account, setAccount] = React.useState('');
  const [signer, setSigner] = React.useState(null);
  const [walletError, setWalletError] = React.useState('');
  const network = networkKey === 'baseSepolia' ? NETWORKS.baseSepolia : NETWORKS.sepolia;
  const provider = React.useMemo(
    () => new JsonRpcProvider(network.rpcUrl, network.chainId),
    [network.chainId, network.rpcUrl],
  );
  const sepoliaProvider = React.useMemo(
    () => new JsonRpcProvider(NETWORKS.sepolia.rpcUrl, NETWORKS.sepolia.chainId),
    [],
  );

  const connectWallet = async () => {
    setWalletError('');
    try {
      if (!window.ethereum)
        throw new Error(
          'No injected wallet was found. Install a browser wallet to use signatures and transactions.',
        );
      const browserProvider = new BrowserProvider(window.ethereum);
      await browserProvider.send('eth_requestAccounts', []);
      try {
        await browserProvider.send('wallet_switchEthereumChain', [{ chainId: '0xaa36a7' }]);
      } catch (switchError) {
        if (switchError.code === 4902) {
          await browserProvider.send('wallet_addEthereumChain', [
            {
              chainId: '0xaa36a7',
              chainName: 'Ethereum Sepolia',
              nativeCurrency: { name: 'Sepolia ETH', symbol: 'ETH', decimals: 18 },
              rpcUrls: [NETWORKS.sepolia.rpcUrl],
              blockExplorerUrls: [NETWORKS.sepolia.explorerUrl],
            },
          ]);
        } else {
          throw switchError;
        }
      }
      const nextSigner = await browserProvider.getSigner();
      setSigner(nextSigner);
      setAccount(await nextSigner.getAddress());
    } catch (connectError) {
      setWalletError(connectError.shortMessage || connectError.message || 'Wallet connection failed.');
    }
  };

  const disconnectWallet = () => {
    setSigner(null);
    setAccount('');
  };

  const renderPanel = () => {
    if (activeTab === 'explorer') return <BlockchainExplorer provider={provider} network={network} />;
    if (activeTab === 'provenance') return <ProvenancePanel account={account} signer={signer} />;
    if (activeTab === 'vote') return <VotingPanel account={account} signer={signer} />;
    if (activeTab === 'contract')
      return <ContractPlayground provider={sepoliaProvider} account={account} signer={signer} />;
    return <LiveChainFeed provider={provider} network={network} />;
  };

  return (
    <div className="space-y-8">
      <header className="grid gap-6 border-b border-line pb-8 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="text-xs font-bold uppercase text-teal">Interactive lab / 06</p>
          <h1 className="mt-2 text-4xl font-bold text-ink sm:text-5xl">Web3, without the lock-in.</h1>
          <p className="mt-4 max-w-3xl text-base text-muted">
            Inspect public chains, sign verifiable proofs, test gasless voting, deploy a tiny contract, and
            watch live network activity. A wallet is optional until you choose a signing or transaction
            action.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Read-only network"
            value={networkKey}
            onChange={(event) => setNetworkKey(event.target.value)}
            className="border border-line bg-panel px-3 py-2 text-sm font-semibold text-ink outline-none focus:border-teal"
          >
            <option value="sepolia">Ethereum Sepolia</option>
            <option value="baseSepolia">Base Sepolia</option>
          </select>
          {account ? (
            <button
              type="button"
              onClick={disconnectWallet}
              className="inline-flex items-center gap-2 border border-teal px-3 py-2 text-sm font-bold text-teal"
            >
              <span className="h-2 w-2 rounded-full bg-teal" /> {shortenHash(account)} · Disconnect
            </button>
          ) : (
            <button
              type="button"
              onClick={connectWallet}
              className="inline-flex items-center gap-2 bg-teal px-4 py-2 text-sm font-bold text-paper"
            >
              <Wallet size={16} aria-hidden="true" /> Connect wallet
            </button>
          )}
        </div>
      </header>
      {walletError && (
        <p role="alert" className="border-l-2 border-accent bg-accent/10 px-4 py-3 text-sm text-ink">
          {walletError}
        </p>
      )}
      <div className="grid grid-cols-2 border border-line bg-panel sm:grid-cols-5">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            aria-pressed={activeTab === id}
            className={`inline-flex items-center justify-center gap-2 border-r border-line px-3 py-3 text-sm font-bold last:border-r-0 ${activeTab === id ? 'bg-teal text-paper' : 'text-muted hover:bg-elevated hover:text-ink'}`}
          >
            <Icon size={16} aria-hidden="true" /> {label}
          </button>
        ))}
      </div>
      <div className="min-h-[28rem]">{renderPanel()}</div>
    </div>
  );
}
