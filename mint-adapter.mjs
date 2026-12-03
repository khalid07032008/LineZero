import { drawStudy } from './art.js';
import { mintPriceLabel, readContract, requestRpc } from './contract-read.mjs';

const byId = (id) => document.getElementById(id);

function styleOpening() {
  const dialog = byId('site-intro');
  const title = byId('site-intro-title');
  const content = dialog.querySelector('.site-intro-content');
  const meter = dialog.querySelector('.site-intro-meter');
  const actions = dialog.querySelector('.site-intro-actions');
  const skip = actions.querySelector('button');
  const restoreFocus = document.activeElement === skip;

  const top = document.createElement('div');
  top.className = 'opening-top';
  top.innerHTML = '<span class="opening-brand"><img src="./mark.svg" alt="" width="26" height="26">LINEZERO</span>';
  actions.classList.remove('site-intro-actions');
  skip.insertAdjacentHTML('beforeend', ' <span aria-hidden="true">&#8594;</span>');
  top.append(actions);

  const copy = document.createElement('div');
  copy.className = 'opening-copy';
  title.innerHTML = 'A face <br><span>takes shape.</span>';
  copy.append(title, meter);
  content.className = 'opening-body';
  content.prepend(copy);
  dialog.prepend(top);

  const style = document.createElement('style');
  style.textContent = `
    .site-intro.opening {
      --opening-rule: color-mix(in srgb, var(--paper) 22%, transparent);
      --opening-grid: color-mix(in srgb, var(--paper) 7%, transparent);
      padding: clamp(1rem, 4svh, 2.5rem) clamp(1.25rem, 5vw, 5rem);
      overflow: auto;
      background: radial-gradient(ellipse at 75% 50%, #29321e, var(--ink) 65%);
    }
    .site-intro.opening[open] {
      grid-template-rows: auto 1fr;
      place-items: stretch;
      gap: clamp(1rem, 4svh, 3rem);
    }
    .opening-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: .75rem;
      padding-bottom: clamp(.625rem, 1.8svh, 1.25rem);
      border-bottom: 1px solid var(--opening-rule);
    }
    .opening-brand {
      display: inline-flex;
      align-items: center;
      gap: .55rem;
      font-weight: 900;
      letter-spacing: -.05em;
    }
    .opening-brand img { filter: brightness(0) invert(1) }
    .opening .site-intro-skip {
      display: inline-flex;
      align-items: center;
      gap: .6rem;
      padding: .5rem .8rem;
      border-color: var(--opening-rule);
      background: transparent;
    }
    .opening .site-intro-skip span { color: var(--accent) }
    .opening .site-intro-skip:hover { background: var(--accent) }
    .opening .site-intro-skip:hover span { color: var(--ink) }
    .opening-body {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      align-items: center;
      gap: clamp(1.75rem, 5vw, 5.25rem);
      width: min(100%, 72rem);
      margin: auto;
    }
    .opening-copy { container-type: inline-size }
    .opening .site-intro-title {
      font-size: clamp(1.5rem, min(12.9cqw, 13svh), 6rem);
      text-transform: uppercase;
      letter-spacing: -.075em;
    }
    .opening .site-intro-title span { white-space: nowrap }
    .opening[open] .site-intro-title { animation: opening-title-in .55s .12s both ease-out }
    @keyframes opening-title-in {
      from { opacity: 0; transform: translateY(.35em) }
      to { opacity: 1; transform: translateY(0) }
    }
    .opening .site-intro-meter {
      width: min(100%, 24rem);
      margin-top: clamp(1rem, 5svh, 2.8rem);
      --intro-track: var(--opening-rule);
      --intro-fill: var(--accent);
    }
    .opening .site-intro-meter progress { height: 3px }
    .opening .site-intro-frame {
      justify-self: center;
      width: min(100%, 65svh, 34rem);
      border-color: var(--opening-rule);
      background-image:
        linear-gradient(var(--opening-grid) 1px, transparent 1px),
        linear-gradient(90deg, var(--opening-grid) 1px, transparent 1px);
      background-size: 12.5% 12.5%;
      box-shadow: none;
    }
    .opening .site-intro-frame canvas { transform: scale(1.12) }
    @media (max-width: 680px) and (orientation: portrait) {
      .opening-body { grid-template-columns: 1fr; gap: clamp(1rem, 5svh, 2.5rem) }
      .opening .site-intro-frame { grid-row: 1; width: min(100%, 44svh, 22rem) }
      .opening .site-intro-meter { margin-top: clamp(1rem, 3svh, 2rem) }
    }
  `;
  document.head.append(style);
  dialog.classList.add('opening');
  if (restoreFocus) skip.focus({ preventScroll: true });
}

styleOpening();

function playMintOpening() {
  if (location.hash !== '#mint' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const dialog = byId('site-intro');
  if (dialog.open || typeof dialog.showModal !== 'function') return;

  const progress = byId('site-intro-progress');
  const percent = byId('site-intro-percent');
  const drawFace = drawStudy(byId('site-intro-art'), 0, { transparent: true, ink: '#f2efe6' });
  const drawDuration = 1450;
  const progressDuration = 2700;
  const exitDuration = 600;
  let drawing = 0;
  let frame;
  let exit;

  function showProgress(value) {
    if (progress.value === value) return;
    progress.value = value;
    percent.textContent = `${value}%`;
  }

  function finish(event) {
    event?.preventDefault();
    if (progress.value === 100) return;
    cancelAnimationFrame(frame);
    if (drawing < 1) drawFace(1);
    showProgress(100);
    dialog.classList.add('is-complete');
    exit = setTimeout(() => dialog.close(), exitDuration);
  }

  dialog.querySelector('form').addEventListener('submit', finish);
  dialog.addEventListener('cancel', finish);
  dialog.addEventListener('close', () => {
    cancelAnimationFrame(frame);
    clearTimeout(exit);
  }, { once: true });

  drawFace(0);
  dialog.showModal();
  const start = performance.now();
  function animate(now) {
    const elapsed = Math.max(0, now - start);
    if (elapsed >= progressDuration) {
      finish();
      return;
    }
    const nextDrawing = Math.min(1, elapsed / drawDuration);
    if (drawing !== nextDrawing) drawFace(nextDrawing);
    drawing = nextDrawing;
    showProgress(Math.floor(elapsed / progressDuration * 100));
    frame = requestAnimationFrame(animate);
  }
  frame = requestAnimationFrame(animate);
}

playMintOpening();

const config = await fetch(new URL('./contract.json', import.meta.url), { cache: 'no-store' }).then((response) => response.json());
const mintButton = byId('mint-action');
const quantity = byId('quantity');
const headerActions = byId('header-mint').parentElement;
const walletButton = document.createElement('button');
walletButton.type = 'button';
walletButton.id = 'header-wallet';
walletButton.className = 'button small';
walletButton.textContent = 'Connect Wallet';
walletButton.setAttribute('aria-describedby', 'header-wallet-note');
const walletNote = document.createElement('p');
walletNote.id = 'header-wallet-note';
walletNote.hidden = true;
walletNote.setAttribute('role', 'status');
headerActions.insertBefore(walletButton, byId('header-mint'));
headerActions.append(walletNote);

const detailsList = document.querySelector('#details dl');
const detailTerms = [...detailsList.querySelectorAll('dt')];
const detailsPrice = detailTerms
  .find((term) => term.textContent.trim() === 'Price')?.nextElementSibling;
const priceDisplay = byId('price');
priceDisplay.textContent = mintPriceLabel(config.mintPriceWei);
detailsPrice?.replaceChildren(priceDisplay);

const detailAccordion = document.createElement('div');
detailAccordion.className = 'detail-accordion';
for (const term of detailTerms) {
  const description = term.nextElementSibling;
  const item = document.createElement('details');
  const summary = document.createElement('summary');
  const value = document.createElement('div');
  summary.textContent = term.textContent.trim();
  value.className = 'detail-value';
  if (description.id) value.id = description.id;
  value.append(...description.childNodes);
  item.append(summary, value);
  detailAccordion.append(item);
}
detailsList.replaceWith(detailAccordion);

const presetGroup = document.querySelector('.quantity-presets');
const presets = [5, 10, 25, 50, 100].map((amount) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.value = String(amount);
  button.textContent = String(amount);
  button.setAttribute('aria-label', amount + ' faces');
  button.addEventListener('click', () => {
    quantity.value = button.value;
    quantity.dispatchEvent(new Event('change', { bubbles: true }));
  });
  return button;
});
presetGroup.replaceChildren(...presets);

const previewStyle = document.createElement('style');
previewStyle.textContent = `
  .header-actions { position: relative }
  #header-wallet { background: var(--accent); color: var(--ink) }
  #header-wallet:not(:disabled):hover { background: var(--ink); color: var(--paper) }
  #header-wallet[data-connected="true"] { background: transparent; color: var(--ink) }
  #header-wallet-note {
    position: absolute;
    inset: calc(100% + .35rem) 0 auto auto;
    z-index: 2;
    width: min(17rem, 84vw);
    padding: .6rem .75rem;
    border: 1px solid var(--line);
    background: var(--paper);
    font-size: .85rem;
    line-height: 1.35;
  }
  .detail-accordion { min-width: 0; border-top: 1px solid var(--line) }
  .detail-accordion details { border-bottom: 1px solid var(--line) }
  .detail-accordion summary {
    display: flex;
    align-items: center;
    gap: .4rem;
    min-height: 1.625rem;
    padding: .2rem .12rem;
    font-size: .75rem;
    line-height: 1.25;
    font-weight: 700;
    list-style: none;
    cursor: pointer;
  }
  .detail-accordion summary::-webkit-details-marker { display: none }
  .detail-accordion summary::before {
    content: '';
    border-inline-start: .3rem solid currentColor;
    border-block: .18rem solid transparent;
  }
  .detail-accordion details[open] summary::before { transform: rotate(90deg) }
  .detail-accordion summary:focus-visible { outline: 2px solid #586516; outline-offset: 2px }
  .detail-accordion .detail-value {
    padding: 0 0 .4rem .82rem;
    color: var(--muted);
    font-size: .75rem;
    line-height: 1.4;
    overflow-wrap: anywhere;
  }
  .detail-accordion .detail-value a { text-decoration: underline; text-underline-offset: .16em }
  @media (max-width: 960px) {
    .header-actions .small { padding-inline: .65rem }
  }
  @media (max-width: 600px) {
    .header-actions #header-mint { display: none }
  }
  @media (max-width: 1100px) {
    .quantity-controls { gap: .35rem .5rem }
    .quantity-presets { gap: .25rem }
    .quantity-presets button { min-inline-size: 2rem; padding-inline: .25rem }
    .quantity-controls .stepper { grid-template-columns: 1.85rem 2.1rem 1.85rem }
  }
`;
document.head.append(previewStyle);

const status = byId('status');
const transaction = byId('transaction');
const chainHex = '0x' + config.network.chainId.toString(16);
const txPattern = /^0x[0-9a-f]{64}$/i;
const storageKey = 'linezero-mint:' + config.address;
let provider;
let activeAccount = '';
let walletChain = 0;
let liveState;
let busy = false;
let pendingHash;
let statusNotice = '';

try {
  const saved = sessionStorage.getItem(storageKey);
  if (txPattern.test(saved || '')) pendingHash = saved;
} catch {
  // The current page can still track its transaction.
}

byId('network').textContent = 'Robinhood Chain';
const contractLink = document.createElement('a');
contractLink.href = new URL('address/' + config.address, config.network.explorer);
contractLink.target = '_blank';
contractLink.rel = 'noopener noreferrer';
contractLink.style.overflowWrap = 'anywhere';
contractLink.textContent = config.address;
byId('contract').replaceChildren(contractLink);

function render() {
  const soldOut = liveState && liveState.minted === liveState.cap;
  const closed = liveState && !liveState.open;
  const onNetwork = walletChain === config.network.chainId;
  const walletConnected = Boolean(activeAccount && onNetwork);
  walletButton.dataset.connected = String(walletConnected);
  walletButton.disabled = busy || walletConnected;
  walletButton.textContent = walletConnected ? activeAccount.slice(0, 6) + '…' + activeAccount.slice(-4)
    : busy ? 'Please wait…' : activeAccount ? 'Switch Network' : 'Connect Wallet';
  walletButton.title = walletConnected ? activeAccount : '';
  walletButton.setAttribute('aria-label', walletConnected ? 'Connected wallet ' + activeAccount : walletButton.textContent);
  const phase = byId('phase');
  phase.textContent = soldOut ? 'Sold out' : closed ? 'Mint closed' : liveState ? 'Mint open' : 'On-chain';
  phase.dataset.state = liveState?.open && !soldOut ? 'open' : 'closed';
  if (liveState) {
    const { cap, minted, limit, priceWei } = liveState;
    priceDisplay.textContent = mintPriceLabel(priceWei);
    const percent = minted / cap * 100;
    const number = new Intl.NumberFormat('en-US');
    byId('supply').textContent = number.format(minted) + ' / ' + number.format(cap);
    byId('progress').style.width = percent + '%';
    byId('supply-percent').textContent = Math.floor(percent) + '% minted';
    const max = String(Math.max(1, Math.min(limit, cap - minted)));
    if (quantity.max !== max) {
      quantity.max = max;
      if (quantity.valueAsNumber > Number(max)) quantity.value = max;
      quantity.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  if (pendingHash) {
    transaction.href = new URL('tx/' + pendingHash, config.network.explorer);
    transaction.hidden = false;
  }

  mintButton.disabled = busy || (!pendingHash && Boolean(soldOut || closed));
  const count = quantity.valueAsNumber;
  for (const button of presets) {
    const amount = Number(button.value);
    button.disabled = amount < Number(quantity.min) || amount > Number(quantity.max);
    button.setAttribute('aria-pressed', String(count === amount));
  }
  const validCount = Number.isInteger(count) && count >= 1 && count <= Number(quantity.max);
  let action = 'Connect wallet';
  let hint = 'Connect an EVM wallet on Robinhood Chain to check mint availability.';
  if (activeAccount && !onNetwork) {
    action = 'Switch to Robinhood Chain';
    hint = 'Switch to Robinhood Chain mainnet to continue.';
  } else if (activeAccount && onNetwork && liveState && validCount) {
    action = 'Mint';
    hint = 'Review the total and network gas in your wallet.';
  } else if (activeAccount && onNetwork) {
    action = 'Check mint';
    hint = 'Check the on-chain contract before minting.';
  }
  if (closed || soldOut) {
    action = soldOut ? 'Sold out' : 'Mint closed';
    hint = soldOut ? 'All LineZero NFTs have been minted.' : 'The owner has not opened the public mint.';
  }
  if (pendingHash && activeAccount && onNetwork) {
    action = 'Check transaction';
    hint = 'Check whether your mint transaction has confirmed.';
  }
  byId('mint-action-label').textContent = busy ? 'Please wait…' : action;
  status.textContent = statusNotice || hint;
}

function walletRequest(method, params = []) {
  return provider.request({ method, params });
}

async function syncWallet() {
  const [accounts, chain] = await Promise.all([walletRequest('eth_accounts'), walletRequest('eth_chainId')]);
  activeAccount = accounts[0] || '';
  walletChain = Number(chain);
}

async function switchNetwork() {
  try {
    await walletRequest('wallet_switchEthereumChain', [{ chainId: chainHex }]);
  } catch (error) {
    if (error.code !== 4902) throw error;
    await walletRequest('wallet_addEthereumChain', [{
      chainId: chainHex,
      chainName: 'Robinhood Chain',
      nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
      rpcUrls: [config.network.rpc],
      blockExplorerUrls: [config.network.explorer],
    }]);
    if (Number(await walletRequest('eth_chainId')) !== config.network.chainId) {
      await walletRequest('wallet_switchEthereumChain', [{ chainId: chainHex }]);
    }
  }
}

function useWallet() {
  if (!provider && typeof window.ethereum?.request === 'function') {
    provider = window.ethereum;
    provider.on?.('accountsChanged', walletChanged);
    provider.on?.('chainChanged', walletChanged);
    provider.on?.('disconnect', walletChanged);
  }
  return provider;
}

async function prepareWallet() {
  if (!useWallet()) throw new Error('Open this preview in the browser that has your EVM wallet extension.');
  await syncWallet();
  if (activeAccount && walletChain === config.network.chainId) return true;

  if (!activeAccount) await walletRequest('eth_requestAccounts');
  else await switchNetwork();
  await syncWallet();
  if (activeAccount && walletChain === config.network.chainId) {
    liveState = await readContract(config, walletRequest);
  }
  return false;
}

async function onConnectClick() {
  if (busy) return;
  busy = true;
  walletNote.hidden = true;
  render();
  try {
    await prepareWallet();
  } catch (error) {
    walletNote.textContent = error.code === 4001 ? 'Wallet request canceled.' : error.message || 'Wallet connection failed.';
    walletNote.hidden = false;
  } finally {
    busy = false;
    render();
  }
}

function getPublicState() {
  return readContract(config, (method, params) => requestRpc(config.network.rpc, method, params));
}

async function checkTransaction() {
  const receipt = await walletRequest('eth_getTransactionReceipt', [pendingHash]);
  if (!receipt) {
    statusNotice = 'Transaction pending on Robinhood Chain.';
    return;
  }
  if (receipt.status !== '0x0' && receipt.status !== '0x1') throw new Error('The transaction receipt is incomplete.');
  pendingHash = undefined;
  try { sessionStorage.removeItem(storageKey); } catch { /* Tracking remains in memory. */ }
  statusNotice = receipt.status === '0x1' ? 'Mint confirmed on Robinhood Chain.' : 'Mint transaction reverted.';
  try { liveState = await readContract(config, walletRequest); } catch { /* Preserve the transaction result. */ }
}

function mintErrorMessage(error) {
  if (error?.code === 4001) return 'Wallet request canceled.';
  const messages = [error?.message, error?.data?.message, error?.data?.originalError?.message];
  if (error?.code === 'INSUFFICIENT_FUNDS' || messages.some((message) => /\b(insufficient funds|not enough funds)\b/i.test(message ?? ''))) {
    return 'Not enough ETH on Robinhood Chain for the mint and network fees.';
  }
  return error?.message || 'Mint request failed.';
}

async function onMint() {
  if (busy) return;
  busy = true;
  statusNotice = '';
  render();
  try {
    if (!await prepareWallet()) return;
    if (pendingHash) {
      await checkTransaction();
      return;
    }

    const alreadyQuoted = Boolean(liveState);
    liveState = await readContract(config, walletRequest);
    if (!alreadyQuoted) return;
    if (!liveState.open) throw new Error('The public mint is closed on Robinhood Chain.');
    const count = quantity.valueAsNumber;
    if (!Number.isInteger(count) || count < 1 || count > Math.min(liveState.limit, liveState.cap - liveState.minted)) {
      throw new Error('Choose a valid quantity for the remaining supply.');
    }
    const from = activeAccount;
    const value = BigInt(liveState.priceWei) * BigInt(count);
    const request = {
      from, to: config.address,
      data: config.selectors.mint + BigInt(count).toString(16).padStart(64, '0'),
      value: '0x' + value.toString(16),
    };
    await walletRequest('eth_call', [request, 'latest']);
    await syncWallet();
    if (activeAccount.toLowerCase() !== from.toLowerCase() || walletChain !== config.network.chainId) {
      throw new Error('The connected account or network changed. Review the mint again.');
    }
    statusNotice = 'Review the mint in your wallet.';
    render();
    const hash = await walletRequest('eth_sendTransaction', [request]);
    if (!txPattern.test(hash || '')) throw new Error('Check wallet activity before retrying this mint.');
    pendingHash = hash;
    try { sessionStorage.setItem(storageKey, hash); } catch { /* Tracking remains in memory. */ }
    statusNotice = 'Mint transaction submitted. Check its status after it confirms.';
  } catch (error) {
    statusNotice = mintErrorMessage(error);
  } finally {
    busy = false;
    render();
  }
}

mintButton.addEventListener('click', onMint);
walletButton.addEventListener('click', onConnectClick);
quantity.addEventListener('input', render);
quantity.addEventListener('change', render);
byId('minus').addEventListener('click', render);
byId('plus').addEventListener('click', render);

function walletChanged() {
  if (busy) return;
  walletNote.hidden = true;
  syncWallet().then(render).catch(() => {
    activeAccount = '';
    walletChain = 0;
    render();
  });
}

if (useWallet()) walletChanged();

render();
getPublicState().then((next) => {
  if (!busy) liveState = next;
  render();
}).catch(() => {
  if (!busy && provider && walletChain === config.network.chainId) {
    readContract(config, walletRequest).then((next) => {
      if (!busy) liveState = next;
      render();
    }).catch(() => { /* The wallet can retry from the mint button. */ });
  }
});
