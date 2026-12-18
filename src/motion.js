/** @typedef {{x: number|null, y: number|null, z: number|null}} Axes */
/** @typedef {{acceleration: Axes, gravity: Axes, rotation: Axes, interval: number|null}} Sample */
/** @typedef {'idle'|'requesting'|'waiting'|'live'|'stopped'|'denied'|'unsupported'|'insecure'|'error'} State */
/** @typedef {{requestPermission?: () => Promise<string>}} MotionAPI */

/** @param {unknown} value */
function finite(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/** @param {DeviceMotionEvent} event @returns {Sample} */
export function sample(event) {
  return {
    acceleration: {
      x: finite(event.acceleration?.x),
      y: finite(event.acceleration?.y),
      z: finite(event.acceleration?.z),
    },
    gravity: {
      x: finite(event.accelerationIncludingGravity?.x),
      y: finite(event.accelerationIncludingGravity?.y),
      z: finite(event.accelerationIncludingGravity?.z),
    },
    // Browser alpha/beta/gamma are rotations around Z/X/Y respectively.
    rotation: {
      x: finite(event.rotationRate?.beta),
      y: finite(event.rotationRate?.gamma),
      z: finite(event.rotationRate?.alpha),
    },
    interval: finite(event.interval),
  };
}

/** A permission request never reattaches a listener after Stop. */
export class MotionSession {
  /** @param {EventTarget} target @param {MotionAPI|undefined} api @param {boolean} secure
   * @param {(state: State) => void} state @param {(sample: Sample) => void} update */
  constructor(target, api, secure, state, update) {
    this.target = target;
    this.api = api;
    this.secure = secure;
    this.state = state;
    this.update = update;
    this.generation = 0;
    this.active = false;
    /** @param {Event} event */
    this.listener = (event) => {
      if (!this.active) return;
      const value = sample(/** @type {DeviceMotionEvent} */ (event));
      if (
        [
          ...Object.values(value.acceleration),
          ...Object.values(value.gravity),
          ...Object.values(value.rotation),
        ].every((v) => v === null)
      )
        return;
      this.state("live");
      this.update(value);
    };
  }

  async start() {
    this.stop(false);
    const generation = this.generation;
    if (!this.secure) {
      this.state("insecure");
      return;
    }
    if (!this.api) {
      this.state("unsupported");
      return;
    }
    this.state("requesting");
    try {
      // Invoked synchronously from the button click before the first await.
      const permission = this.api.requestPermission
        ? await this.api.requestPermission()
        : "granted";
      if (generation !== this.generation) return;
      if (permission !== "granted") {
        this.state("denied");
        return;
      }
      this.active = true;
      this.target.addEventListener("devicemotion", this.listener);
      this.state("waiting");
    } catch {
      if (generation === this.generation) this.state("error");
    }
  }

  stop(notify = true) {
    this.generation += 1;
    this.active = false;
    this.target.removeEventListener("devicemotion", this.listener);
    if (notify) this.state("stopped");
  }
}

/** Largest complete gravity-free acceleration magnitude this session.
 * @param {Axes} axes
 * @param {number|null} previous
 */
export function peakAcceleration({ x, y, z }, previous) {
  if (x === null || y === null || z === null) return previous;
  const value = Math.hypot(x, y, z);
  if (!Number.isFinite(value)) return previous;
  return previous === null ? value : Math.max(previous, value);
}
