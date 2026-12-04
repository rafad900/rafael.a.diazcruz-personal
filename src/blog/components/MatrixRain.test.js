import { drawMatrixFrame } from './MatrixRain';

test('draws each column and wraps drops that reach the bottom', () => {
  const context = { fillRect: jest.fn(), fillText: jest.fn() };
  const drops = [{ y: 10 }, { y: 120 }];
  const random = jest.spyOn(Math, 'random').mockReturnValue(0);

  drawMatrixFrame(context, 100, 100, drops, 16);

  expect(context.fillRect).toHaveBeenCalledWith(0, 0, 100, 100);
  expect(context.fillText).toHaveBeenCalledTimes(2);
  expect(drops[0].y).toBe(26);
  expect(drops[1].y).toBeCloseTo(0);
  random.mockRestore();
});