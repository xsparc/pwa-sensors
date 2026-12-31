/** @typedef {{beta: number, gamma: number}} Reading */
/** @param {number|null} beta @param {number|null} gamma @returns {Reading|null} */
export function reading(beta, gamma) {
  if (
    beta === null ||
    gamma === null ||
    !Number.isFinite(beta) ||
    !Number.isFinite(gamma) ||
    Math.abs(beta) > 45 ||
    Math.abs(gamma) > 45
  )
    return null;
  return { beta, gamma };
}

/** Screen-relative angular offsets, positive right and down.
 * @param {Reading} current @param {Reading} origin @param {number} angle */
export function offsets(current, origin, angle) {
  const dx = current.gamma - origin.gamma,
    dy = current.beta - origin.beta;
  switch (((angle % 360) + 360) % 360) {
    case 90:
      return { x: dy, y: -dx };
    case 180:
      return { x: -dx, y: -dy };
    case 270:
      return { x: -dy, y: dx };
    default:
      return { x: dx, y: dy };
  }
}

/** Keep the marker inside the circle without distorting its direction.
 * @param {number} x @param {number} y */
export function marker(x, y) {
  const scale = 43 / Math.max(15, Math.hypot(x, y));
  return [50 + x * scale, 50 + y * scale];
}

/** @param {Reading[]} samples @returns {Reading|null} */
export function steadyReference(samples) {
  if (samples.length !== 5) return null;
  const beta = samples.map((s) => s.beta).sort((a, b) => a - b);
  const gamma = samples.map((s) => s.gamma).sort((a, b) => a - b);
  if (beta[4] - beta[0] > 0.5 || gamma[4] - gamma[0] > 0.5) return null;
  return reading(beta[2], gamma[2]);
}
