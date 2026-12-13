import { reading, offsets, marker } from "./level.js";
/** @param {string} id */
function element(id) {
  const el = document.getElementById(id);
  if (!el) throw new Error("Missing level control");
  return el;
}
const start = /** @type {HTMLButtonElement} */ (element("start"));
const stop = /** @type {HTMLButtonElement} */ (element("stop"));
const zero = /** @type {HTMLButtonElement} */ (element("zero"));
const bubble = element("bubble"),
  status = element("status");
let generation = 0;
/** @type {import('./level.js').Reading|null} */
let sample = null;
let origin = { beta: 0, gamma: 0 };
/** @param {string} message */
function announce(message) {
  if (status.textContent !== message) status.textContent = message;
}
function render() {
  zero.disabled = !sample;
  bubble.hidden = !sample;
  if (!sample) {
    element("x").textContent = element("y").textContent = "—";
    return;
  }
  const { x, y } = offsets(sample, origin, screen.orientation?.angle ?? 0);
  const [left, top] = marker(x, y);
  bubble.style.left = left + "%";
  bubble.style.top = top + "%";
  element("x").textContent = x.toFixed(1) + "°";
  element("y").textContent = y.toFixed(1) + "°";
}
/** @param {DeviceOrientationEvent} event */
function update(event) {
  sample = reading(event.beta, event.gamma);
  announce(
    sample
      ? "Live. Readings stay on this device."
      : "No usable reading. Place the screen face up near flat.",
  );
  render();
}
/** @param {string} message */
function finish(message) {
  generation++;
  window.removeEventListener("deviceorientation", update);
  screen.orientation?.removeEventListener("change", render);
  sample = null;
  origin = { beta: 0, gamma: 0 };
  start.disabled = false;
  stop.disabled = true;
  render();
  announce(message);
}
start.onclick = async () => {
  if (start.disabled) return;
  const api =
    /** @type {{requestPermission?:()=>Promise<string>}|undefined} */ (
      globalThis.DeviceOrientationEvent
    );
  if (!window.isSecureContext)
    return finish("Use HTTPS or localhost for sensor access.");
  if (!api)
    return finish("This browser does not support orientation readings.");
  const token = ++generation;
  start.disabled = true;
  stop.disabled = false;
  announce("Waiting for permission…");
  try {
    const allowed = api.requestPermission
      ? await api.requestPermission()
      : "granted";
    if (token !== generation) return;
    if (allowed !== "granted")
      return finish("Permission denied. Check your browser settings.");
    window.addEventListener("deviceorientation", update);
    screen.orientation?.addEventListener("change", render);
    announce("Waiting for a reading. Hold the screen face up.");
  } catch {
    if (token === generation)
      finish("Sensor access failed. Check your browser settings.");
  }
};
zero.onclick = () => {
  if (sample) {
    origin = sample;
    render();
    announce("Reference saved until Stop.");
  }
};
stop.onclick = () => finish("Stopped. Reference cleared.");
function suspend() {
  if (!stop.disabled) finish("Stopped. Reference cleared.");
}
window.addEventListener("pagehide", suspend);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) suspend();
});
