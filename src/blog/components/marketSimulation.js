const AGENTS = [
  'Maya',
  'Noah',
  'Iris',
  'Leo',
  'Ava',
  'Kai',
  'Sofia',
  'Eli',
  'Nora',
  'Owen',
  'Zara',
  'Milo',
  'Luna',
  'Ezra',
  'Amir',
  'Nia',
  'Theo',
  'Priya',
];

const roundPrice = (value) => Math.round(value * 100) / 100;

export function createMarket() {
  const price = 100;
  const bids = Array.from({ length: 12 }, (_, index) => ({
    id: `seed-bid-${index}`,
    side: 'buy',
    type: 'limit',
    price: roundPrice(99.96 - index * 0.04),
    quantity: 18 + index * 7,
    owner: AGENTS[index % AGENTS.length],
  }));
  const asks = Array.from({ length: 12 }, (_, index) => ({
    id: `seed-ask-${index}`,
    side: 'sell',
    type: 'limit',
    price: roundPrice(100.04 + index * 0.04),
    quantity: 15 + index * 8,
    owner: AGENTS[(index + 2) % AGENTS.length],
  }));
  return {
    tick: 0,
    lastPrice: price,
    previousPrice: price,
    history: Array.from({ length: 40 }, (_, index) => ({ tick: index - 39, price: 99.4 + index * 0.015 })),
    bids,
    asks,
    trades: [],
    positions: [],
  };
}

function orderedBook(book, side) {
  return [...book].sort((left, right) =>
    side === 'buy'
      ? right.price - left.price || left.id.localeCompare(right.id)
      : left.price - right.price || left.id.localeCompare(right.id),
  );
}

function matchOrder(market, incoming) {
  const next = {
    ...market,
    bids: market.bids.map((entry) => ({ ...entry })),
    asks: market.asks.map((entry) => ({ ...entry })),
  };
  let remaining = incoming.quantity;
  let lastFill = market.lastPrice;
  const isBuy = incoming.side === 'buy';
  const opposingBook = isBuy ? next.asks : next.bids;
  const canMatch = (level) =>
    incoming.type === 'market' || (isBuy ? level.price <= incoming.price : level.price >= incoming.price);
  const book = orderedBook(opposingBook, isBuy ? 'sell' : 'buy');

  for (const level of book) {
    if (remaining <= 0 || !canMatch(level)) break;
    const filled = Math.min(remaining, level.quantity);
    remaining -= filled;
    level.quantity -= filled;
    lastFill = level.price;
    next.trades = [
      {
        id: `${next.tick}-${incoming.id}-${level.id}`,
        price: level.price,
        quantity: filled,
        aggressor: incoming.side,
        owner: incoming.owner,
      },
      ...next.trades,
    ].slice(0, 12);
  }
  const remainingOpposing = book.filter((level) => level.quantity > 0);
  if (isBuy) next.asks = remainingOpposing;
  else next.bids = remainingOpposing;

  if (remaining > 0 && incoming.type === 'limit') {
    const ownBook = isBuy ? next.bids : next.asks;
    const remainingOwn = orderedBook([...ownBook, { ...incoming, quantity: remaining }], incoming.side).slice(
      0,
      20,
    );
    if (isBuy) next.bids = remainingOwn;
    else next.asks = remainingOwn;
  }
  return { ...next, lastPrice: roundPrice(lastFill), previousPrice: market.lastPrice };
}

export function placeMarketOrder(market, order) {
  return matchOrder(market, {
    ...order,
    id: `you-${market.tick}-${Date.now()}`,
    owner: 'You',
    price: roundPrice(order.price || market.lastPrice),
  });
}

export function advanceMarket(input, volatility = 1) {
  const direction = Math.random() < 0.5 ? -1 : 1;
  const priceChange = direction * (0.02 + Math.random() * 0.07 * volatility);
  const target = Math.max(1, roundPrice(input.lastPrice + priceChange));
  const side = direction > 0 ? 'buy' : 'sell';
  const quantity = 3 + Math.floor(Math.random() * 18);
  const owner = AGENTS[Math.floor(Math.random() * AGENTS.length)];
  let next = matchOrder(input, {
    id: `agent-${input.tick + 1}`,
    side,
    type: 'limit',
    price: target,
    quantity,
    owner,
  });
  if (next.trades.length === input.trades.length && Math.random() > 0.35) {
    const marketSide = Math.random() > 0.5 ? 'buy' : 'sell';
    next = matchOrder(next, {
      id: `flow-${input.tick + 1}`,
      side: marketSide,
      type: 'market',
      price: next.lastPrice,
      quantity: 2 + Math.floor(Math.random() * 9),
      owner,
    });
  }
  const tick = input.tick + 1;
  const lastPrice = next.lastPrice || target;
  next.history = [...next.history, { tick, price: lastPrice }].slice(-80);
  return {
    ...next,
    tick,
    bids: orderedBook(next.bids, 'buy').slice(0, 12),
    asks: orderedBook(next.asks, 'sell').slice(0, 12),
  };
}

export function optionPremium(type, strike, spot, ticksToExpiry) {
  const intrinsic = type === 'call' ? Math.max(0, spot - strike) : Math.max(0, strike - spot);
  const timeValue = spot * 0.0075 * Math.sqrt(ticksToExpiry);
  return roundPrice(intrinsic + timeValue + Math.abs(spot - strike) * 0.01);
}

export function optionValue(option, spot) {
  const intrinsic =
    option.type === 'call' ? Math.max(0, spot - option.strike) : Math.max(0, option.strike - spot);
  return roundPrice((intrinsic - option.premium) * option.contracts * 100);
}

export function optionScenarios(option) {
  return [-10, -5, 0, 5, 10].map((change) => {
    const spot = roundPrice(option.spot * (1 + change / 100));
    return { change, spot, payoff: optionValue(option, spot) };
  });
}
