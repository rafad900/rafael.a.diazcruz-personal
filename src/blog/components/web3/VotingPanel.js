import React from 'react';
import { Check, Copy, Vote } from 'lucide-react';
import { createVoteMessage, readVotes, saveVote, shortenHash, verifySignedMessage } from '../web3Utils';
import { VOTE_OPTIONS } from './web3Config';

function isValidVote(vote) {
  try {
    const message = createVoteMessage(vote.option, vote.account, vote.nonce);
    return VOTE_OPTIONS.includes(vote.option) && verifySignedMessage(message, vote.signature, vote.account);
  } catch {
    return false;
  }
}

export default function VotingPanel({ account, signer }) {
  const [selected, setSelected] = React.useState(VOTE_OPTIONS[0]);
  const [votes, setVotes] = React.useState(() => readVotes().filter(isValidVote));
  const [lastVote, setLastVote] = React.useState(null);
  const [status, setStatus] = React.useState('idle');
  const [error, setError] = React.useState('');
  const results = VOTE_OPTIONS.map((option) => ({
    option,
    count: votes.filter((vote) => vote.option === option).length,
  }));
  const total = votes.length;

  const signVote = async () => {
    setError('');
    try {
      if (!signer || !account) throw new Error('Connect an injected wallet to sign a vote.');
      setStatus('signing');
      const nonce = Date.now().toString();
      const message = createVoteMessage(selected, account, nonce);
      const signature = await signer.signMessage(message);
      const vote = {
        option: selected,
        account,
        nonce,
        message,
        signature,
        signedAt: new Date().toISOString(),
      };
      setVotes(saveVote(vote).filter(isValidVote));
      setLastVote(vote);
      setStatus('signed');
    } catch (voteError) {
      setError(voteError.shortMessage || voteError.message);
      setStatus('idle');
    }
  };

  const copyVote = async () => {
    if (lastVote) await navigator.clipboard.writeText(JSON.stringify(lastVote, null, 2));
  };

  const clearVotes = () => {
    window.localStorage.removeItem('radc-web3-demo-votes');
    setVotes([]);
    setLastVote(null);
  };

  return (
    <section aria-labelledby="voting-title" className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase text-teal">Gasless wallet verification</p>
        <h2 id="voting-title" className="mt-1 text-2xl font-bold text-ink">
          DAO-style experiment vote
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Sign a personal preference without sending a transaction. One verified signature per wallet is
          retained in this browser, but it is a local demo tally, not a globally shared DAO result.
        </p>
      </div>
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="sr-only">Choose the next experiment</legend>
        {VOTE_OPTIONS.map((option) => (
          <label
            key={option}
            className={`flex cursor-pointer items-start gap-3 border p-4 transition ${selected === option ? 'border-teal bg-teal/5' : 'border-line bg-panel hover:border-muted'}`}
          >
            <input
              type="radio"
              name="experiment-vote"
              value={option}
              checked={selected === option}
              onChange={() => setSelected(option)}
              className="mt-1 accent-teal"
            />
            <span className="text-sm font-bold text-ink">{option}</span>
          </label>
        ))}
      </fieldset>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={signVote}
          disabled={!account || status === 'signing'}
          className="inline-flex items-center gap-2 bg-teal px-4 py-2 font-bold text-paper disabled:opacity-40"
        >
          <Vote size={17} aria-hidden="true" /> {status === 'signing' ? 'Confirm in wallet...' : 'Sign vote'}
        </button>
        <button
          type="button"
          onClick={copyVote}
          disabled={!lastVote}
          className="inline-flex items-center gap-2 border border-line px-4 py-2 font-bold text-ink disabled:opacity-40"
        >
          <Copy size={16} aria-hidden="true" /> Copy signed vote
        </button>
        <button
          type="button"
          onClick={clearVotes}
          disabled={votes.length === 0}
          className="px-3 py-2 text-sm font-semibold text-muted hover:text-ink disabled:opacity-40"
        >
          Clear local tally
        </button>
      </div>
      {lastVote && (
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-teal">
          <Check size={16} aria-hidden="true" /> Verified vote for {shortenHash(lastVote.account)}.
        </p>
      )}
      {error && (
        <p role="alert" className="border-l-2 border-accent bg-accent/10 px-4 py-3 text-sm text-ink">
          {error}
        </p>
      )}
      <div className="border border-line bg-panel p-5">
        <div className="mb-4 flex items-end justify-between">
          <h3 className="font-bold text-ink">Local signature tally</h3>
          <span className="text-xs font-bold uppercase text-muted">{total} verified</span>
        </div>
        <div className="space-y-4">
          {results.map((result) => {
            const percentage = total ? (result.count / total) * 100 : 0;
            return (
              <div key={result.option}>
                <div className="mb-1 flex justify-between gap-3 text-sm">
                  <span className="text-ink">{result.option}</span>
                  <span className="font-bold text-muted">{result.count}</span>
                </div>
                <div className="h-2 bg-elevated">
                  <div className="h-full bg-teal transition-[width]" style={{ width: `${percentage}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <p className="border-l border-line pl-4 text-xs text-muted">
        For a public tally, signed payloads must be collected through decentralized storage or a coordinator
        such as Snapshot. Browser-local storage is intentionally used here so this demo does not create a
        backend or pretend votes are shared.
      </p>
    </section>
  );
}
