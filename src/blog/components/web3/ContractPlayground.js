import React from 'react';
import { Contract, ContractFactory, isAddress } from 'ethers';
import { CheckCircle2, Plus, RotateCcw } from 'lucide-react';
import { COUNTER_ABI, COUNTER_BYTECODE, NETWORKS } from './web3Config';

const source = `contract Counter {
  uint256 public count;
  event Incremented(address indexed caller, uint256 count);

  function increment() external {
    count += 1;
    emit Incremented(msg.sender, count);
  }

  function reset() external {
    count = 0;
    emit Incremented(msg.sender, count);
  }
}`;

export default function ContractPlayground({ provider, account, signer }) {
  const [address, setAddress] = React.useState('');
  const [count, setCount] = React.useState(null);
  const [transactions, setTransactions] = React.useState([]);
  const [status, setStatus] = React.useState('idle');
  const [error, setError] = React.useState('');

  const loadCount = async (contractAddress) => {
    const contract = new Contract(contractAddress, COUNTER_ABI, provider);
    const nextCount = await contract.count();
    setCount(nextCount.toString());
  };

  const deploy = async () => {
    setError('');
    try {
      if (!signer || !account) throw new Error('Connect an injected wallet funded with Sepolia test ETH.');
      setStatus('deploying');
      const factory = new ContractFactory(COUNTER_ABI, COUNTER_BYTECODE, signer);
      const contract = await factory.deploy();
      const transaction = contract.deploymentTransaction();
      setTransactions((current) => [
        { hash: transaction.hash, action: 'Deploy Counter', status: 'pending' },
        ...current,
      ]);
      await contract.waitForDeployment();
      const contractAddress = await contract.getAddress();
      setAddress(contractAddress);
      setTransactions((current) =>
        current.map((entry) => (entry.hash === transaction.hash ? { ...entry, status: 'confirmed' } : entry)),
      );
      await loadCount(contractAddress);
      setStatus('ready');
    } catch (deployError) {
      setError(deployError.shortMessage || deployError.message);
      setStatus('idle');
    }
  };

  const openExisting = async (event) => {
    event.preventDefault();
    setError('');
    try {
      if (!isAddress(address)) throw new Error('Enter a valid Sepolia contract address.');
      setStatus('loading');
      await loadCount(address);
      setStatus('ready');
    } catch (loadError) {
      setError(loadError.shortMessage || loadError.message);
      setStatus('idle');
    }
  };

  const callContract = async (action) => {
    setError('');
    try {
      if (!signer || !account || !isAddress(address))
        throw new Error('Connect a wallet and load a counter contract first.');
      setStatus('calling');
      const contract = new Contract(address, COUNTER_ABI, signer);
      const transaction = action === 'increment' ? await contract.increment() : await contract.reset();
      setTransactions((current) => [
        { hash: transaction.hash, action: action === 'increment' ? 'Increment' : 'Reset', status: 'pending' },
        ...current,
      ]);
      const receipt = await transaction.wait();
      setTransactions((current) =>
        current.map((entry) =>
          entry.hash === transaction.hash
            ? { ...entry, status: receipt.status === 1 ? 'confirmed' : 'failed' }
            : entry,
        ),
      );
      await loadCount(address);
      setStatus('ready');
    } catch (callError) {
      setError(callError.shortMessage || callError.message);
      setStatus('ready');
    }
  };

  return (
    <section aria-labelledby="contract-title" className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase text-teal">Visitor-funded testnet deployment</p>
        <h2 id="contract-title" className="mt-1 text-2xl font-bold text-ink">
          Smart-contract playground
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Deploy this small counter to Sepolia, call it, and follow each receipt. Transactions use test ETH
          from your connected wallet; the site has no deployer key and pays no gas on your behalf.
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="space-y-4">
          <div className="border border-line bg-panel p-5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase text-muted">Counter value</p>
                <p className="mt-2 text-4xl font-bold text-teal">{count ?? '--'}</p>
              </div>
              <CheckCircle2
                className={status === 'ready' ? 'text-teal' : 'text-line'}
                size={24}
                aria-hidden="true"
              />
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={deploy}
                disabled={!account || status === 'deploying' || status === 'calling'}
                className="inline-flex items-center gap-2 bg-teal px-4 py-2 font-bold text-paper disabled:opacity-40"
              >
                <Plus size={17} aria-hidden="true" />{' '}
                {status === 'deploying' ? 'Deploying...' : 'Deploy counter'}
              </button>
              <button
                type="button"
                onClick={() => callContract('increment')}
                disabled={!account || count === null || status === 'calling'}
                className="border border-line px-4 py-2 font-bold text-ink disabled:opacity-40"
              >
                Increment
              </button>
              <button
                type="button"
                onClick={() => callContract('reset')}
                disabled={!account || count === null || status === 'calling'}
                className="inline-flex items-center gap-2 px-3 py-2 font-bold text-muted hover:text-ink disabled:opacity-40"
              >
                <RotateCcw size={15} aria-hidden="true" /> Reset
              </button>
            </div>
          </div>
          <form onSubmit={openExisting} className="border border-line bg-panel p-5">
            <label className="text-xs font-bold uppercase text-muted">Or open an existing counter</label>
            <div className="mt-2 flex gap-2">
              <input
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="0x..."
                aria-label="Existing counter contract address"
                className="min-w-0 flex-1 border border-line bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-teal"
              />
              <button
                type="submit"
                className="bg-elevated px-3 py-2 text-sm font-bold text-ink hover:text-teal"
              >
                Load
              </button>
            </div>
          </form>
        </div>
        <div className="overflow-hidden border border-line bg-paper">
          <div className="border-b border-line px-4 py-3 text-xs font-bold uppercase text-muted">
            Counter.sol
          </div>
          <pre className="overflow-x-auto p-4 text-xs leading-6 text-ink">
            <code>{source}</code>
          </pre>
        </div>
      </div>
      {error && (
        <p role="alert" className="border-l-2 border-accent bg-accent/10 px-4 py-3 text-sm text-ink">
          {error}
        </p>
      )}
      {address && (
        <p className="break-all text-sm text-muted">
          Active contract:{' '}
          <a
            href={`${NETWORKS.sepolia.explorerUrl}/address/${address}`}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-teal hover:text-ink"
          >
            {address}
          </a>
        </p>
      )}
      <div className="border border-line bg-panel p-5">
        <h3 className="mb-4 font-bold text-ink">Transaction tracker</h3>
        {transactions.length === 0 ? (
          <p className="text-sm text-muted">Deploy or call the contract to track transactions here.</p>
        ) : (
          <div className="space-y-2">
            {transactions.map((transaction) => (
              <a
                key={transaction.hash}
                href={`${NETWORKS.sepolia.explorerUrl}/tx/${transaction.hash}`}
                target="_blank"
                rel="noreferrer"
                className="grid gap-1 border border-line px-3 py-3 text-sm hover:border-teal sm:grid-cols-[auto_1fr_auto]"
              >
                <span className="font-bold text-ink">{transaction.action}</span>
                <span className="break-all text-muted">{transaction.hash}</span>
                <span
                  className={
                    transaction.status === 'confirmed' ? 'font-bold text-teal' : 'font-bold text-accent'
                  }
                >
                  {transaction.status}
                </span>
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
