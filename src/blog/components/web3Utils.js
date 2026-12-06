import { getAddress, id, isAddress, verifyMessage } from 'ethers';

export const VOTE_STORAGE_KEY = 'radc-web3-demo-votes';

export function classifyExplorerInput(value) {
  const trimmed = value.trim();
  if (isAddress(trimmed)) return { type: 'address', value: getAddress(trimmed) };
  if (/^0x[0-9a-f]{64}$/i.test(trimmed)) return { type: 'transaction', value: trimmed };
  if (/^\d+$/.test(trimmed) || /^0x[0-9a-f]+$/i.test(trimmed))
    return { type: 'block', value: Number(trimmed) };
  throw new Error('Enter an Ethereum address, transaction hash, or block number.');
}

export function shortenHash(value, start = 8, end = 6) {
  if (!value || value.length <= start + end) return value;
  return `${value.slice(0, start)}...${value.slice(-end)}`;
}

export function createVoteMessage(option, account, nonce) {
  return `RADC experiment vote\nOption: ${option}\nWallet: ${account}\nNonce: ${nonce}`;
}

export function verifySignedMessage(message, signature, expectedAddress) {
  return getAddress(verifyMessage(message, signature)) === getAddress(expectedAddress);
}

export function contentHash(value) {
  return id(value);
}

export function readVotes(storage = window.localStorage) {
  try {
    const votes = JSON.parse(storage.getItem(VOTE_STORAGE_KEY) || '[]');
    return Array.isArray(votes) ? votes : [];
  } catch {
    return [];
  }
}

export function saveVote(vote, storage = window.localStorage) {
  const votes = readVotes(storage).filter(
    (entry) => entry.account.toLowerCase() !== vote.account.toLowerCase(),
  );
  votes.push(vote);
  storage.setItem(VOTE_STORAGE_KEY, JSON.stringify(votes));
  return votes;
}
