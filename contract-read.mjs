export async function requestRpc(url, method, params) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    signal: AbortSignal.timeout(6500),
  });
  if (!response.ok) throw new Error('Robinhood RPC did not respond.');
  const result = await response.json();
  if (result.error) throw new Error('Robinhood RPC rejected a read.');
  return result.result;
}

export function mintPriceLabel(priceWei) {
  if (priceWei === '0') return 'Free mint';
  const digits = priceWei.padStart(19, '0');
  const fraction = digits.slice(-18).replace(/0+$/, '');
  const amount = digits.slice(0, -18) + (fraction ? '.' + fraction : '');
  return amount + ' ETH per NFT · plus gas';
}

export async function readContract(config, request) {
  const chainId = Number(await request('eth_chainId', []));
  if (chainId !== config.network.chainId) throw new Error('Unexpected Robinhood Chain network.');

  const code = await request('eth_getCode', [config.address, 'latest']);
  if (!/^0x(?:[0-9a-f]{2})+$/i.test(code)) throw new Error('The contract has no bytecode on this network.');
  const bytes = Uint8Array.from(code.slice(2).match(/../g), (pair) => Number.parseInt(pair, 16));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  if (hash !== config.runtimeSha256) throw new Error('The deployed bytecode does not match LineZero.');

  async function readWord(name) {
    const word = await request('eth_call', [{ to: config.address, data: config.selectors[name] }, 'latest']);
    if (!/^0x[0-9a-f]{64}$/i.test(word)) throw new Error('Invalid contract response.');
    return BigInt(word);
  }

  const [price, cap, limit, minted, open] = await Promise.all(
    ['MINT_PRICE', 'MAX_SUPPLY', 'MAX_PER_TRANSACTION', 'totalMinted', 'mintOpen'].map(readWord),
  );
  if (price !== BigInt(config.mintPriceWei) || Boolean(open > 1n) || cap !== 1111n || limit !== 100n || minted > cap) {
    throw new Error('The contract returned unexpected mint settings.');
  }
  return { priceWei: String(price), cap: Number(cap), limit: Number(limit), minted: Number(minted), open: open === 1n };
}
