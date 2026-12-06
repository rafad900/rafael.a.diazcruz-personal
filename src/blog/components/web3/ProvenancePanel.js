import React from 'react';
import { CheckCircle2, Copy, FileSignature, Send } from 'lucide-react';
import { contentHash, shortenHash, verifySignedMessage } from '../web3Utils';
import { NETWORKS } from './web3Config';

const exampleText =
  'RADC project release: Web3 Lab v1\nSource: https://github.com/rafad900/rafael.a.diazcruz-personal';

export default function ProvenancePanel({ account, signer }) {
  const [content, setContent] = React.useState(exampleText);
  const [signature, setSignature] = React.useState('');
  const [transactionHash, setTransactionHash] = React.useState('');
  const [status, setStatus] = React.useState('idle');
  const [error, setError] = React.useState('');
  const hash = contentHash(content);
  const message = `RADC provenance\nContent hash: ${hash}\nAuthor wallet: ${account || 'not connected'}\nNetwork: ${NETWORKS.sepolia.name}`;
  const verified = Boolean(signature && account && verifySignedMessage(message, signature, account));

  const requireWallet = () => {
    if (!signer || !account) throw new Error('Connect an injected wallet to sign or publish a proof.');
  };

  const sign = async () => {
    setError('');
    try {
      requireWallet();
      setStatus('signing');
      setSignature(await signer.signMessage(message));
      setTransactionHash('');
      setStatus('signed');
    } catch (signError) {
      setError(signError.shortMessage || signError.message);
      setStatus('idle');
    }
  };

  const publish = async () => {
    setError('');
    try {
      requireWallet();
      setStatus('publishing');
      const transaction = await signer.sendTransaction({ to: account, data: hash });
      setTransactionHash(transaction.hash);
      await transaction.wait();
      setStatus('published');
    } catch (publishError) {
      setError(publishError.shortMessage || publishError.message);
      setStatus('signed');
    }
  };

  const copyProof = async () => {
    await navigator.clipboard.writeText(
      JSON.stringify({ account, hash, message, signature, transactionHash }, null, 2),
    );
  };

  return (
    <section aria-labelledby="provenance-title" className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase text-teal">Wallet signature + optional transaction</p>
        <h2 id="provenance-title" className="mt-1 text-2xl font-bold text-ink">
          On-chain portfolio provenance
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Hash release notes, article text, or source snapshots. Sign locally for free, then optionally
          publish the 32-byte hash as calldata in a transaction from your wallet to itself.
        </p>
      </div>
      <label className="block text-sm font-bold text-ink">
        Content or release manifest
        <textarea
          value={content}
          onChange={(event) => {
            setContent(event.target.value);
            setSignature('');
            setTransactionHash('');
          }}
          rows={7}
          className="mt-2 w-full resize-y border border-line bg-paper p-3 font-mono text-xs text-ink outline-none focus:border-teal"
        />
      </label>
      <div className="border border-line bg-panel p-4">
        <p className="text-xs font-bold uppercase text-muted">Keccak-256 content hash</p>
        <p className="mt-2 break-all font-mono text-sm text-teal">{hash}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={sign}
          disabled={!account || status === 'signing' || status === 'publishing'}
          className="inline-flex items-center gap-2 bg-teal px-4 py-2 font-bold text-paper disabled:opacity-40"
        >
          <FileSignature size={17} aria-hidden="true" />{' '}
          {status === 'signing' ? 'Confirm in wallet...' : 'Sign provenance'}
        </button>
        <button
          type="button"
          onClick={publish}
          disabled={!account || !verified || status === 'publishing'}
          className="inline-flex items-center gap-2 border border-line px-4 py-2 font-bold text-ink hover:border-teal disabled:opacity-40"
        >
          <Send size={17} aria-hidden="true" />{' '}
          {status === 'publishing' ? 'Publishing...' : 'Publish hash to Sepolia'}
        </button>
        <button
          type="button"
          onClick={copyProof}
          disabled={!verified}
          className="inline-flex items-center gap-2 px-3 py-2 font-bold text-muted hover:text-ink disabled:opacity-40"
        >
          <Copy size={16} aria-hidden="true" /> Copy proof
        </button>
      </div>
      {verified && (
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-teal">
          <CheckCircle2 size={16} aria-hidden="true" /> Signature verified for {shortenHash(account)}
        </p>
      )}
      {transactionHash && (
        <a
          href={`${NETWORKS.sepolia.explorerUrl}/tx/${transactionHash}`}
          target="_blank"
          rel="noreferrer"
          className="block break-all text-sm font-semibold text-teal hover:text-ink"
        >
          Transaction: {transactionHash}
        </a>
      )}
      {error && (
        <p role="alert" className="border-l-2 border-accent bg-accent/10 px-4 py-3 text-sm text-ink">
          {error}
        </p>
      )}
      <p className="border-l border-line pl-4 text-xs text-muted">
        The signature proves control of the wallet at signing time. The optional transaction timestamps the
        hash on Sepolia but does not by itself certify the underlying work.
      </p>
    </section>
  );
}
