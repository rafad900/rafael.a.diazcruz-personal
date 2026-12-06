import React from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { formatEther, toBigInt, zeroPadValue } from 'ethers';
import { classifyExplorerInput, shortenHash } from '../web3Utils';
import { TRANSFER_TOPIC } from './web3Config';

const fieldClass = 'border border-line bg-paper px-3 py-2 text-ink outline-none transition focus:border-teal';

function addressFromTopic(topic) {
  return `0x${topic.slice(-40)}`;
}

function Detail({ label, children }) {
  return (
    <div className="grid gap-1 border-b border-line py-3 last:border-0 sm:grid-cols-[10rem_1fr]">
      <dt className="text-xs font-bold uppercase text-muted">{label}</dt>
      <dd className="min-w-0 break-all text-sm text-ink">{children}</dd>
    </div>
  );
}

export default function BlockchainExplorer({ provider, network }) {
  const [query, setQuery] = React.useState('');
  const [result, setResult] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const search = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const target = classifyExplorerInput(query);
      if (target.type === 'address') {
        const latest = await provider.getBlockNumber();
        const [balance, transactionCount, code, sentLogs, receivedLogs] = await Promise.all([
          provider.getBalance(target.value),
          provider.getTransactionCount(target.value),
          provider.getCode(target.value),
          provider
            .getLogs({
              fromBlock: Math.max(0, latest - 200),
              toBlock: latest,
              topics: [TRANSFER_TOPIC, zeroPadValue(target.value, 32)],
            })
            .catch(() => []),
          provider
            .getLogs({
              fromBlock: Math.max(0, latest - 200),
              toBlock: latest,
              topics: [TRANSFER_TOPIC, null, zeroPadValue(target.value, 32)],
            })
            .catch(() => []),
        ]);
        const transfers = [...sentLogs, ...receivedLogs]
          .filter(
            (log, index, logs) =>
              logs.findIndex(
                (entry) => entry.transactionHash === log.transactionHash && entry.index === log.index,
              ) === index,
          )
          .slice(-8)
          .reverse();
        setResult({
          type: target.type,
          value: target.value,
          balance,
          transactionCount,
          isContract: code !== '0x',
          transfers,
        });
      } else if (target.type === 'transaction') {
        const [transaction, receipt] = await Promise.all([
          provider.getTransaction(target.value),
          provider.getTransactionReceipt(target.value),
        ]);
        if (!transaction) throw new Error('Transaction not found on this network.');
        setResult({ type: target.type, value: target.value, transaction, receipt });
      } else {
        const block = await provider.getBlock(target.value, true);
        if (!block) throw new Error('Block not found on this network.');
        setResult({ type: target.type, value: target.value, block });
      }
    } catch (searchError) {
      setResult(null);
      setError(searchError.message || 'The RPC request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section aria-labelledby="explorer-title" className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase text-teal">Read only</p>
        <h2 id="explorer-title" className="mt-1 text-2xl font-bold text-ink">
          Interactive blockchain explorer
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Inspect public Ethereum data directly from a JSON-RPC endpoint. Token events cover the latest 200
          blocks and may omit transfers outside that window.
        </p>
      </div>
      <form onSubmit={search} className="flex flex-col gap-3 sm:flex-row">
        <input
          aria-label="Address, transaction hash, or block number"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Address, transaction hash, or block number"
          className={`${fieldClass} min-w-0 flex-1`}
        />
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="inline-flex items-center justify-center gap-2 bg-teal px-4 py-2 font-bold text-paper disabled:opacity-50"
        >
          <Search size={17} aria-hidden="true" /> {loading ? 'Searching...' : 'Inspect'}
        </button>
      </form>
      {error && (
        <p role="alert" className="border-l-2 border-accent bg-accent/10 px-4 py-3 text-sm text-ink">
          {error}
        </p>
      )}
      {result && (
        <div className="border border-line bg-panel p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-bold capitalize text-ink">{result.type} details</h3>
            <a
              href={`${network.explorerUrl}/${result.type === 'transaction' ? 'tx' : result.type}/${result.value}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-sm font-semibold text-teal hover:text-ink"
            >
              Open explorer <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
          <dl>
            {result.type === 'address' && (
              <>
                <Detail label="Address">{result.value}</Detail>
                <Detail label="Balance">{formatEther(result.balance)} ETH</Detail>
                <Detail label="Sent transactions">{result.transactionCount}</Detail>
                <Detail label="Account type">
                  {result.isContract ? 'Smart contract' : 'Externally owned account'}
                </Detail>
              </>
            )}
            {result.type === 'transaction' && (
              <>
                <Detail label="Hash">{result.transaction.hash}</Detail>
                <Detail label="Status">
                  {result.receipt ? (result.receipt.status === 1 ? 'Confirmed' : 'Failed') : 'Pending'}
                </Detail>
                <Detail label="From">{result.transaction.from}</Detail>
                <Detail label="To">{result.transaction.to || 'Contract creation'}</Detail>
                <Detail label="Value">{formatEther(result.transaction.value)} ETH</Detail>
                <Detail label="Block">{result.transaction.blockNumber ?? 'Pending'}</Detail>
              </>
            )}
            {result.type === 'block' && (
              <>
                <Detail label="Number">{result.block.number}</Detail>
                <Detail label="Hash">{result.block.hash}</Detail>
                <Detail label="Transactions">{result.block.transactions.length}</Detail>
                <Detail label="Gas used">
                  {Number(result.block.gasUsed).toLocaleString()} /{' '}
                  {Number(result.block.gasLimit).toLocaleString()}
                </Detail>
                <Detail label="Base fee">
                  {result.block.baseFeePerGas
                    ? `${result.block.baseFeePerGas.toString()} wei`
                    : 'Not available'}
                </Detail>
                <Detail label="Timestamp">{new Date(result.block.timestamp * 1000).toLocaleString()}</Detail>
              </>
            )}
          </dl>
          {result.type === 'address' && result.transfers.length > 0 && (
            <div className="mt-5 border-t border-line pt-4">
              <h4 className="mb-3 font-bold text-ink">Recent ERC-20 transfer events</h4>
              <div className="space-y-2">
                {result.transfers.map((transfer) => (
                  <div
                    key={`${transfer.transactionHash}-${transfer.index}`}
                    className="grid gap-1 border border-line px-3 py-2 text-xs sm:grid-cols-[1fr_1fr_auto] sm:gap-3"
                  >
                    <span className="break-all text-muted">
                      {shortenHash(addressFromTopic(transfer.topics[1]))} →{' '}
                      {shortenHash(addressFromTopic(transfer.topics[2]))}
                    </span>
                    <span className="break-all text-muted">{transfer.address}</span>
                    <span className="font-semibold text-teal">
                      Raw units: {toBigInt(transfer.data).toString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
