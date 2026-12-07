import React from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  advanceMarket,
  createMarket,
  optionPremium,
  optionScenarios,
  optionValue,
  placeMarketOrder,
} from './marketSimulation';

const money = (value) => `$${Number(value).toFixed(2)}`;
const signedMoney = (value) => `${value >= 0 ? '+' : '-'}$${Math.abs(value).toFixed(2)}`;

function PriceChart({ market, positions }) {
  const futureTick = Math.max(market.tick + 12, ...positions.map((position) => position.expiryTick), 1);
  const startTick = market.history[0]?.tick || 0;
  const prices = market.history.map((point) => point.price);
  const minPrice = Math.min(...prices) - 0.5;
  const maxPrice = Math.max(...prices) + 0.5;
  const x = (tick) => 24 + ((tick - startTick) / Math.max(1, futureTick - startTick)) * 852;
  const y = (price) => 278 - ((price - minPrice) / Math.max(0.01, maxPrice - minPrice)) * 238;
  const path = market.history
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${x(point.tick)} ${y(point.price)}`)
    .join(' ');
  const lastPoint = market.history.at(-1);
  const gridPrices = Array.from({ length: 5 }, (_, index) => minPrice + ((maxPrice - minPrice) * index) / 4);

  return (
    <svg
      viewBox="0 0 900 320"
      role="img"
      aria-label={`Simulated price chart, last price ${money(market.lastPrice)}`}
      className="h-auto w-full min-w-[42rem]"
    >
      <defs>
        <linearGradient id="price-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#68d6bd" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#68d6bd" stopOpacity="0" />
        </linearGradient>
      </defs>
      {gridPrices.map((price) => (
        <g key={price}>
          <line x1="24" y1={y(price)} x2="876" y2={y(price)} stroke="#35413c" strokeWidth="1" />
          <text x="16" y={y(price) + 4} fill="#9da7a2" fontSize="10" textAnchor="end">
            {price.toFixed(0)}
          </text>
        </g>
      ))}
      {lastPoint && (
        <>
          <path d={`${path} L ${x(lastPoint.tick)} 278 L ${x(startTick)} 278 Z`} fill="url(#price-area)" />
          <path d={path} fill="none" stroke="#68d6bd" strokeWidth="3" vectorEffect="non-scaling-stroke" />
          <circle
            cx={x(lastPoint.tick)}
            cy={y(lastPoint.price)}
            r="5"
            fill="#f3efe6"
            stroke="#0d1210"
            strokeWidth="2"
          />
        </>
      )}
      <line
        x1={x(market.tick)}
        y1="28"
        x2={x(market.tick)}
        y2="278"
        stroke="#9da7a2"
        strokeDasharray="4 5"
        opacity="0.5"
      />
      <text x={x(market.tick)} y="18" fill="#9da7a2" fontSize="10" textAnchor="middle">
        NOW · T{market.tick}
      </text>
      {positions.map((position, index) => {
        const markerX = x(position.expiryTick);
        const markerY = 34 + (index % 3) * 20;
        return (
          <g key={position.id}>
            <line
              x1={markerX}
              y1="28"
              x2={markerX}
              y2="278"
              stroke={position.type === 'call' ? '#68d6bd' : '#f47a5c'}
              strokeDasharray="3 4"
              opacity="0.8"
            />
            <rect
              x={markerX - 34}
              y={markerY}
              width="68"
              height="18"
              fill={position.type === 'call' ? '#163a32' : '#4a241b'}
              stroke={position.type === 'call' ? '#68d6bd' : '#f47a5c'}
            />
            <text
              x={markerX}
              y={markerY + 12}
              fill="#f3efe6"
              fontSize="9"
              fontWeight="700"
              textAnchor="middle"
            >
              {position.type.toUpperCase()} {money(position.strike)}
            </text>
          </g>
        );
      })}
      <text x="24" y="302" fill="#9da7a2" fontSize="10">
        SIMULATION TIME
      </text>
      <text x="876" y="302" fill="#9da7a2" fontSize="10" textAnchor="end">
        T{futureTick}
      </text>
    </svg>
  );
}

function BookSide({ rows, side }) {
  const maxQuantity = Math.max(1, ...rows.map((row) => row.quantity));
  return (
    <div
      className="h-56 overflow-y-auto overscroll-contain"
      aria-label={`${side === 'buy' ? 'Bid' : 'Ask'} orders`}
    >
      {rows.map((row) => (
        <div
          key={row.id}
          className="relative grid grid-cols-[1fr_1fr_1fr] gap-2 border-b border-line/60 px-2 py-1.5 font-mono text-xs"
        >
          <span
            className={`absolute inset-y-0 ${side === 'buy' ? 'right-0 bg-teal/10' : 'left-0 bg-accent/10'}`}
            style={{ width: `${(row.quantity / maxQuantity) * 100}%` }}
          />
          <span className={`relative font-bold ${side === 'buy' ? 'text-teal' : 'text-accent'}`}>
            {money(row.price)}
          </span>
          <span className="relative text-right text-ink">{row.quantity}</span>
          <span className="relative truncate text-right text-muted">{row.owner}</span>
        </div>
      ))}
    </div>
  );
}

export default function MarketSimulator() {
  const [market, setMarket] = React.useState(() => createMarket());
  const [playing, setPlaying] = React.useState(true);
  const [side, setSide] = React.useState('buy');
  const [orderType, setOrderType] = React.useState('market');
  const [quantity, setQuantity] = React.useState(5);
  const [limitPrice, setLimitPrice] = React.useState(100);
  const [optionType, setOptionType] = React.useState('call');
  const [strike, setStrike] = React.useState(100);
  const [expiry, setExpiry] = React.useState(20);
  const [contracts, setContracts] = React.useState(1);
  const [positions, setPositions] = React.useState([]);

  React.useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setInterval(() => setMarket((current) => advanceMarket(current)), 800);
    return () => window.clearInterval(timer);
  }, [playing]);

  React.useEffect(() => {
    setPositions((current) =>
      current.map((position) =>
        position.settled || market.tick < position.expiryTick
          ? position
          : { ...position, settled: true, settlement: market.lastPrice },
      ),
    );
  }, [market.lastPrice, market.tick]);

  const submitOrder = (event) => {
    event.preventDefault();
    const nextQuantity = Math.max(1, Math.floor(Number(quantity)));
    setMarket((current) =>
      placeMarketOrder(current, {
        side,
        type: orderType,
        price: orderType === 'limit' ? Number(limitPrice) : current.lastPrice,
        quantity: nextQuantity,
      }),
    );
  };

  const buyOption = () => {
    const ticksToExpiry = Math.max(1, Number(expiry));
    const nextContracts = Math.max(1, Math.floor(Number(contracts)));
    const nextStrike = Math.max(1, Number(strike));
    const premium = optionPremium(optionType, nextStrike, market.lastPrice, ticksToExpiry);
    setPositions((current) => [
      ...current,
      {
        id: `option-${Date.now()}`,
        type: optionType,
        strike: nextStrike,
        spot: market.lastPrice,
        premium,
        contracts: nextContracts,
        createdTick: market.tick,
        expiryTick: market.tick + ticksToExpiry,
        settled: false,
      },
    ]);
  };

  const change = market.lastPrice - market.previousPrice;
  const bestBid = market.bids[0]?.price || market.lastPrice;
  const bestAsk = market.asks[0]?.price || market.lastPrice;
  const spread = bestAsk - bestBid;
  const selectedOption = positions.find((position) => !position.settled) || positions.at(-1);
  const scenarios = selectedOption ? optionScenarios(selectedOption) : [];

  return (
    <div className="space-y-8">
      <header className="grid gap-6 border-b border-line pb-8 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="text-xs font-bold uppercase text-teal">Interactive lab · Simulated market</p>
          <h1 className="mt-2 text-4xl font-bold text-ink sm:text-5xl">Market microstructure lab.</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
            Watch fake participants submit orders, consume liquidity, and move a synthetic stock. Place orders
            and long options to see matching, expiry, and settlement. No real securities, money, quotes, or
            investment advice.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPlaying(!playing)}
            className="inline-flex items-center gap-2 bg-teal px-4 py-2 font-bold text-paper"
          >
            {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            {playing ? 'Pause market' : 'Run market'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMarket(createMarket());
              setPositions([]);
            }}
            aria-label="Reset market"
            className="border border-line p-2 text-muted hover:border-teal hover:text-teal"
          >
            <RotateCcw size={18} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          [
            'Last price',
            money(market.lastPrice),
            change >= 0 ? (
              <ArrowUpRight className="text-teal" size={17} aria-hidden="true" />
            ) : (
              <ArrowDownRight className="text-accent" size={17} aria-hidden="true" />
            ),
          ],
          ['Best bid', money(bestBid), <span className="text-xs font-bold text-teal">BUY</span>],
          ['Best ask', money(bestAsk), <span className="text-xs font-bold text-accent">SELL</span>],
          [
            'Spread',
            `$${spread.toFixed(2)}`,
            `${Math.max(0, Math.round((spread / market.lastPrice) * 10000))} bps`,
          ],
        ].map(([label, value, detail]) => (
          <div key={label} className="border border-line bg-panel p-4">
            <p className="text-xs font-bold uppercase text-muted">{label}</p>
            <div className="mt-3 flex items-end justify-between gap-2">
              <p className="text-2xl font-bold tabular-nums text-ink">{value}</p>
              {detail}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="min-w-0 border border-line bg-panel">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <p className="text-xs font-bold uppercase text-teal">SYNTH · Simulated equity</p>
              <h2 className="mt-1 text-xl font-bold text-ink">Price & option expiries</h2>
            </div>
            <span className="inline-flex items-center gap-2 text-xs font-bold text-muted">
              <Activity size={14} className="text-teal" aria-hidden="true" /> TICK {market.tick}
            </span>
          </div>
          <div className="overflow-x-auto p-3 sm:p-5">
            <PriceChart market={market} positions={positions} />
          </div>
        </section>
        <section className="border border-line bg-panel p-5">
          <h2 className="text-lg font-bold text-ink">Stock order ticket</h2>
          <div className="mt-4 grid grid-cols-2 border border-line p-1">
            {['buy', 'sell'].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setSide(value)}
                className={`py-2 text-sm font-bold capitalize ${side === value ? (value === 'buy' ? 'bg-teal text-paper' : 'bg-accent text-paper') : 'text-muted'}`}
              >
                {value}
              </button>
            ))}
          </div>
          <form onSubmit={submitOrder} className="mt-4 space-y-4">
            <label className="block text-xs font-bold uppercase text-muted">
              Order type
              <select
                value={orderType}
                onChange={(event) => setOrderType(event.target.value)}
                className="mt-2 w-full border border-line bg-paper px-3 py-2 text-sm text-ink"
              >
                <option value="market">Market</option>
                <option value="limit">Limit</option>
              </select>
            </label>
            {orderType === 'limit' && (
              <label className="block text-xs font-bold uppercase text-muted">
                Limit price
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  value={limitPrice}
                  onChange={(event) => setLimitPrice(event.target.value)}
                  className="mt-2 w-full border border-line bg-paper px-3 py-2 text-sm text-ink"
                />
              </label>
            )}
            <label className="block text-xs font-bold uppercase text-muted">
              Shares
              <input
                type="number"
                min="1"
                max="500"
                step="1"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                className="mt-2 w-full border border-line bg-paper px-3 py-2 text-sm text-ink"
              />
            </label>
            <button
              type="submit"
              className={`w-full py-3 font-bold text-paper ${side === 'buy' ? 'bg-teal' : 'bg-accent'}`}
            >
              Place simulated {side} order
            </button>
          </form>
          <p className="mt-3 text-xs leading-5 text-muted">
            Market orders cross the book immediately. Limit orders rest if the requested price cannot match.
          </p>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="border border-line bg-panel">
          <div className="grid grid-cols-2 border-b border-line">
            <div className="border-r border-line p-4">
              <p className="text-xs font-bold uppercase text-teal">Bids</p>
              <div className="mt-3 grid grid-cols-[1fr_1fr_1fr] px-2 font-mono text-[10px] uppercase text-muted">
                <span>Price</span>
                <span className="text-right">Shares</span>
                <span className="text-right">Trader</span>
              </div>
              <BookSide rows={market.bids} side="buy" />
            </div>
            <div className="p-4">
              <p className="text-xs font-bold uppercase text-accent">Asks</p>
              <div className="mt-3 grid grid-cols-[1fr_1fr_1fr] px-2 font-mono text-[10px] uppercase text-muted">
                <span>Price</span>
                <span className="text-right">Shares</span>
                <span className="text-right">Trader</span>
              </div>
              <BookSide rows={market.asks} side="sell" />
            </div>
          </div>
          <div className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold text-ink">Recent simulated fills</h2>
              <span className="text-xs text-muted">best execution shown first</span>
            </div>
            {market.trades.length ? (
              <div className="space-y-1">
                {market.trades.slice(0, 5).map((trade) => (
                  <div
                    key={trade.id}
                    className="grid grid-cols-[1fr_1fr_1fr] border-b border-line py-2 font-mono text-xs last:border-0"
                  >
                    <span className={trade.aggressor === 'buy' ? 'text-teal' : 'text-accent'}>
                      {money(trade.price)}
                    </span>
                    <span className="text-center text-ink">{trade.quantity} shares</span>
                    <span className="text-right text-muted">{trade.owner}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">Waiting for a fill...</p>
            )}
          </div>
        </section>
        <section className="border border-line bg-panel p-5">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={17} className="text-teal" aria-hidden="true" />
            <h2 className="text-lg font-bold text-ink">Options ticket</h2>
          </div>
          <div className="mt-4 grid grid-cols-2 border border-line p-1">
            {['call', 'put'].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setOptionType(value)}
                className={`py-2 text-sm font-bold uppercase ${optionType === value ? (value === 'call' ? 'bg-teal text-paper' : 'bg-accent text-paper') : 'text-muted'}`}
              >
                {value}
              </button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <label className="text-xs font-bold uppercase text-muted">
              Strike
              <input
                type="number"
                min="1"
                step="0.5"
                value={strike}
                onChange={(event) => setStrike(event.target.value)}
                className="mt-2 w-full border border-line bg-paper px-3 py-2 text-sm text-ink"
              />
            </label>
            <label className="text-xs font-bold uppercase text-muted">
              Contracts
              <input
                type="number"
                min="1"
                max="10"
                value={contracts}
                onChange={(event) => setContracts(event.target.value)}
                className="mt-2 w-full border border-line bg-paper px-3 py-2 text-sm text-ink"
              />
            </label>
          </div>
          <label className="mt-4 block text-xs font-bold uppercase text-muted">
            Expires in
            <select
              value={expiry}
              onChange={(event) => setExpiry(event.target.value)}
              className="mt-2 w-full border border-line bg-paper px-3 py-2 text-sm text-ink"
            >
              <option value="10">10 ticks</option>
              <option value="20">20 ticks</option>
              <option value="40">40 ticks</option>
            </select>
          </label>
          <div className="mt-4 flex items-center justify-between border-y border-line py-3 text-sm">
            <span className="text-muted">Estimated premium</span>
            <strong className="text-ink">
              {money(
                optionPremium(
                  optionType,
                  Number(strike) || market.lastPrice,
                  market.lastPrice,
                  Number(expiry),
                ),
              )}
              /share
            </strong>
          </div>
          <button
            type="button"
            onClick={buyOption}
            className={`mt-4 w-full py-3 font-bold text-paper ${optionType === 'call' ? 'bg-teal' : 'bg-accent'}`}
          >
            Buy simulated {optionType}
          </button>
          <p className="mt-3 text-xs leading-5 text-muted">
            Each contract controls 100 shares. Premium uses a simple deterministic time-value model, not a
            market quote.
          </p>
        </section>
      </div>

      <section aria-labelledby="positions-heading" className="border border-line bg-panel">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <p className="text-xs font-bold uppercase text-teal">Options book</p>
            <h2 id="positions-heading" className="mt-1 text-xl font-bold text-ink">
              Your contracts & expiry scenarios
            </h2>
          </div>
          <span className="text-xs text-muted">
            P/L excludes fees and uses intrinsic value at each scenario
          </span>
        </div>
        {positions.length === 0 ? (
          <p className="p-6 text-sm text-muted">
            No positions yet. Buy a simulated call or put above to plot its expiry.
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[45rem] text-left text-sm">
                <thead className="border-b border-line text-xs uppercase text-muted">
                  <tr>
                    <th className="px-4 py-3">Contract</th>
                    <th className="px-4 py-3">Strike</th>
                    <th className="px-4 py-3">Premium</th>
                    <th className="px-4 py-3">Expires</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Current P/L</th>
                  </tr>
                </thead>
                <tbody>
                  {positions.map((position) => {
                    const spot = position.settled ? position.settlement : market.lastPrice;
                    const pnl = optionValue(position, spot);
                    return (
                      <tr key={position.id} className="border-b border-line last:border-0">
                        <td
                          className={`px-4 py-3 font-bold uppercase ${position.type === 'call' ? 'text-teal' : 'text-accent'}`}
                        >
                          {position.type} × {position.contracts}
                        </td>
                        <td className="px-4 py-3 text-ink">{money(position.strike)}</td>
                        <td className="px-4 py-3 text-muted">{money(position.premium)}</td>
                        <td className="px-4 py-3 text-muted">Tick {position.expiryTick}</td>
                        <td className="px-4 py-3 text-muted">
                          {position.settled
                            ? `Settled at ${money(position.settlement)}`
                            : `${position.expiryTick - market.tick} ticks left`}
                        </td>
                        <td
                          className={`px-4 py-3 text-right font-bold ${pnl >= 0 ? 'text-teal' : 'text-accent'}`}
                        >
                          {signedMoney(pnl)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {scenarios.length > 0 && (
              <div className="border-t border-line p-5">
                <p className="mb-4 text-xs font-bold uppercase text-muted">
                  Expiry scenarios for latest {selectedOption.type} {money(selectedOption.strike)}
                </p>
                <div className="grid gap-2 sm:grid-cols-5">
                  {scenarios.map((scenario) => (
                    <div key={scenario.change} className="border border-line bg-paper p-3">
                      <p className="text-xs font-bold text-muted">
                        {scenario.change > 0 ? '+' : ''}
                        {scenario.change}% spot
                      </p>
                      <p className="mt-2 font-bold text-ink">{money(scenario.spot)}</p>
                      <p
                        className={`mt-1 text-sm font-bold ${scenario.payoff >= 0 ? 'text-teal' : 'text-accent'}`}
                      >
                        {signedMoney(scenario.payoff)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
