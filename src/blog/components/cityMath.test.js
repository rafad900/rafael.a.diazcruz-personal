import { collidesWithObstacles, createSeededRandom, isRoadPosition, nextIntersection, roadCoordinate, trafficLightIsGreen, wrapCoordinate } from './cityMath';

test('seeded random sequences are deterministic', () => {
  const first = createSeededRandom(42);
  const second = createSeededRandom(42);
  expect(Array.from({ length: 5 }, first)).toEqual(Array.from({ length: 5 }, second));
});

test('road detection distinguishes streets from city blocks', () => {
  expect(isRoadPosition(roadCoordinate(2), 15)).toBe(true);
  expect(isRoadPosition(15, roadCoordinate(-1))).toBe(true);
  expect(isRoadPosition(20, 20)).toBe(false);
});

test('solid obstacles collide while open grass remains drivable', () => {
  const obstacles = [{ minX: 10, maxX: 14, minZ: 8, maxZ: 12 }];
  expect(collidesWithObstacles(9, 10, 1.1, obstacles)).toBe(true);
  expect(collidesWithObstacles(20, 20, 1.1, obstacles)).toBe(false);
});

test('traffic lights alternate axes and find the approaching intersection', () => {
  expect(trafficLightIsGreen(true, 2)).toBe(true);
  expect(trafficLightIsGreen(false, 2)).toBe(false);
  expect(trafficLightIsGreen(false, 8)).toBe(true);
  expect(nextIntersection(10, 1)).toBe(42);
  expect(nextIntersection(10, -1)).toBe(0);
});

test('world coordinates wrap across city limits', () => {
  expect(wrapCoordinate(150, 147)).toBe(-147);
  expect(wrapCoordinate(-150, 147)).toBe(147);
  expect(wrapCoordinate(20, 147)).toBe(20);
});
