export function localEnergy(position, alpha) {
  const radius = Math.max(Math.hypot(...position), 1e-8);
  return -0.5 * alpha * alpha + (alpha - 1) / radius;
}

export function meanEnergy(positions, alpha) {
  if (!positions.length) return null;
  return positions.reduce((sum, position) => sum + localEnergy(position, alpha), 0) / positions.length;
}