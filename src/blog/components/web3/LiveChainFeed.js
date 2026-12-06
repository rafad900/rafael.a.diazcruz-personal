import React from 'react';
import { Activity, RefreshCw } from 'lucide-react';
import { formatUnits } from 'ethers';
import { shortenHash } from '../web3Utils';

export default function LiveChainFeed({ provider, network }) {
  const [blocks, setBlocks] = React.useState([]);
  const [fee, setFee] = React.useState(null);
  const [updatedAt, setUpdatedAt] = React.useState(null);
  const [error, setError] = React.useState('');
  const [refreshKey, setRefreshKey] = React.useState(0);

  React.useEffect(() => {
    let active = true;
    const update = async () => {
      try {
        const latestNumber = await provider.getBlockNumber();
        const blockNumbers = Array.from({ length: 6 }, (_, index) => latestNumber - index);
        const [newBlocks, feeData] = await Promise.all([
          Promise.all(blockNumbers.map((blockNumber) => provider.getBlock(blockNumber))),
          provider.getFeeData(),
        ]);
        if (!active) return;
        setBlocks(newBlocks.filter(Boolean));
        setFee(feeData.maxFeePerGas || feeData.gasPrice);
        setUpdatedAt(new Date());
        setError('');
      } catch (feedError) {
        if (active) setError(feedError.message || 'The live feed is unavailable.');
      }
    };

    update();
    const timer = window.setInterval(update, 12000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [provider, refreshKey]);

  return (
    <section aria-labelledby="live-feed-title" className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase text-teal">
            <span className="h-2 w-2 animate-pulse rounded-full bg-teal" /> Live RPC poll
          </p>
          <h2 id="live-feed-title" className="mt-1 text-2xl font-bold text-ink">
            Live network feed
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            New blocks, utilization, and current fee data from {network.name}. The page refreshes every 12
            seconds without a hosted feed server.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRefreshKey((current) => current + 1)}
          className="inline-flex items-center gap-2 border border-line px-3 py-2 text-sm font-bold text-ink hover:border-teal hover:text-teal"
        >
          <RefreshCw size={15} aria-hidden="true" /> Refresh now
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="border border-line bg-panel p-4">
          <p className="text-xs font-bold uppercase text-muted">Latest block</p>
          <p className="mt-2 text-2xl font-bold text-ink">
            {blocks[0]?.number?.toLocaleString() || 'Waiting'}
          </p>
        </div>
        <div className="border border-line bg-panel p-4">
          <p className="text-xs font-bold uppercase text-muted">Suggested fee</p>
          <p className="mt-2 text-2xl font-bold text-ink">
            {fee ? `${formatUnits(fee, 'gwei')} gwei` : 'Waiting'}
          </p>
        </div>
        <div className="border border-line bg-panel p-4">
          <p className="text-xs font-bold uppercase text-muted">Last update</p>
          <p className="mt-2 text-sm font-bold text-ink">
            {updatedAt ? updatedAt.toLocaleTimeString() : 'Connecting...'}
          </p>
        </div>
      </div>
      {error && (
        <p role="alert" className="border-l-2 border-accent bg-accent/10 px-4 py-3 text-sm text-ink">
          {error}
        </p>
      )}
      <div className="overflow-x-auto border border-line bg-panel">
        <table className="w-full min-w-[42rem] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Block</th>
              <th className="px-4 py-3">Hash</th>
              <th className="px-4 py-3">Transactions</th>
              <th className="px-4 py-3">Gas use</th>
              <th className="px-4 py-3">Produced</th>
            </tr>
          </thead>
          <tbody>
            {blocks.map((block) => {
              const utilization = Number((block.gasUsed * 10000n) / block.gasLimit) / 100;
              return (
                <tr key={block.hash} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 font-bold text-teal">{block.number.toLocaleString()}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">{shortenHash(block.hash, 10, 8)}</td>
                  <td className="px-4 py-3 text-ink">{block.transactions.length}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Activity size={14} className="text-accent" aria-hidden="true" />
                      <span>{utilization.toFixed(1)}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {new Date(block.timestamp * 1000).toLocaleTimeString()}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
