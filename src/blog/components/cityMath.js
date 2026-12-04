export function createSeededRandom(seed = 1) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export function roadCoordinate(index, blockSize = 42) {
  return index * blockSize;
}

export function wrapCoordinate(value, limit) {
  if (value > limit) return -limit;
  if (value < -limit) return limit;
  return value;
}

export function isRoadPosition(x, z, blockSize = 42, halfRoadWidth = 6) {
  const nearestX = Math.round(x / blockSize) * blockSize;
  const nearestZ = Math.round(z / blockSize) * blockSize;
  return Math.abs(x - nearestX) <= halfRoadWidth || Math.abs(z - nearestZ) <= halfRoadWidth;
}

export function collidesWithObstacles(x, z, radius, obstacles) {
  return obstacles.some(({ minX, maxX, minZ, maxZ }) => {
    const nearestX = Math.max(minX, Math.min(x, maxX));
    const nearestZ = Math.max(minZ, Math.min(z, maxZ));
    return (x - nearestX) ** 2 + (z - nearestZ) ** 2 < radius ** 2;
  });
}

export function trafficLightIsGreen(vertical, elapsedSeconds) {
  const phase = elapsedSeconds % 12;
  return vertical ? phase < 5 : phase >= 6 && phase < 11;
}

export function nextIntersection(position, direction, spacing = 42) {
  const unit = position / spacing;
  return (direction > 0 ? Math.ceil(unit + 0.01) : Math.floor(unit - 0.01)) * spacing;
}

export function makeCitySeed(label) {
  let hash = 2166136261;
  for (let index = 0; index < label.length; index += 1) {
    hash ^= label.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
