import { Wallet } from 'ethers';
import {
  classifyExplorerInput,
  contentHash,
  createVoteMessage,
  readVotes,
  saveVote,
  verifySignedMessage,
} from '../web3Utils';

function memoryStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) || null,
    setItem: (key, value) => values.set(key, value),
  };
}

test('classifies supported explorer inputs', () => {
  const address = '0x0000000000000000000000000000000000000001';
  expect(classifyExplorerInput(address)).toEqual({ type: 'address', value: address });
  expect(classifyExplorerInput('123')).toEqual({ type: 'block', value: 123 });
  expect(classifyExplorerInput('0xabc')).toEqual({ type: 'block', value: 2748 });
  expect(() => classifyExplorerInput('not-an-address')).toThrow('Enter an Ethereum address');
});

test('creates stable content hashes', () => {
  expect(contentHash('release v1')).toBe(contentHash('release v1'));
  expect(contentHash('release v1')).not.toBe(contentHash('release v2'));
});

test('verifies wallet signatures and rejects another wallet', async () => {
  const author = new Wallet('0x0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef');
  const other = new Wallet('0xabcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789');
  const message = 'RADC provenance test';
  const signature = await author.signMessage(message);

  expect(verifySignedMessage(message, signature, author.address)).toBe(true);
  expect(verifySignedMessage(message, signature, other.address)).toBe(false);
});

test('keeps one local vote per wallet', () => {
  const storage = memoryStorage();
  const account = '0x0000000000000000000000000000000000000001';
  const first = { account, option: 'A', message: createVoteMessage('A', account, '1') };
  const second = { account, option: 'B', message: createVoteMessage('B', account, '2') };

  saveVote(first, storage);
  saveVote(second, storage);

  expect(readVotes(storage)).toEqual([second]);
});
