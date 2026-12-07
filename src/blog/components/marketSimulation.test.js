import {
  advanceMarket,
  createMarket,
  optionPremium,
  optionScenarios,
  optionValue,
  placeMarketOrder,
} from './marketSimulation';

test('fills a marketable buy from the best ask', () => {
  const market = createMarket();
  const next = placeMarketOrder(market, { side: 'buy', type: 'limit', price: 100.04, quantity: 5 });

  expect(next.lastPrice).toBe(100.04);
  expect(next.trades[0]).toEqual(
    expect.objectContaining({ price: 100.04, quantity: 5, aggressor: 'buy', owner: 'You' }),
  );
  expect(next.asks[0].quantity).toBe(10);
});

test('advances market history without mutating the previous state', () => {
  const market = createMarket();
  const next = advanceMarket(market);

  expect(next.tick).toBe(market.tick + 1);
  expect(next.history).toHaveLength(market.history.length + 1);
  expect(next.history.length).toBeLessThanOrEqual(80);
  expect(next.history.at(-1).tick).toBe(next.tick);
  expect(market.tick).toBe(0);
});

test('models long call and put expiry values after premium', () => {
  const call = { type: 'call', strike: 100, spot: 100, premium: 2, contracts: 1 };
  const put = { ...call, type: 'put' };

  expect(optionValue(call, 110)).toBe(800);
  expect(optionValue(put, 90)).toBe(800);
  expect(optionValue(call, 95)).toBe(-200);
  expect(optionValue(put, 105)).toBe(-200);
});

test('quotes premium and returns five settlement scenarios', () => {
  expect(optionPremium('call', 100, 100, 16)).toBeGreaterThan(0);
  const option = { type: 'call', strike: 100, spot: 100, premium: 2, contracts: 1 };
  const scenarios = optionScenarios(option);

  expect(scenarios).toHaveLength(5);
  expect(scenarios.map(({ change }) => change)).toEqual([-10, -5, 0, 5, 10]);
});
