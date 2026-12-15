import { MotionSession, peakAcceleration } from "./motion.js";

/** @param {string} id */
function element(id) {
  const value = document.getElementById(id);
  if (!value) throw new Error("Missing app element");
  return value;
}

const messages = {
  idle: "Ready when you are.",
  requesting: "Waiting for motion permission…",
  waiting: "Permission granted. Waiting for a sensor reading…",
  live: "Live · readings stay on this device.",
  stopped: "Stopped. Tap Start to resume.",
  denied:
    "Motion access was denied. Allow it in browser settings, then try again.",
  unsupported:
    "This browser does not expose motion sensors. Try a supported phone browser.",
  insecure: "Motion sensors require HTTPS or localhost.",
  error: "Motion access failed. Check browser permissions and try again.",
};

const api =
  /** @type {(typeof DeviceMotionEvent & import('./motion.js').MotionAPI)|undefined} */ (
    globalThis.DeviceMotionEvent
  );
/** @type {number|null} */
let peak = null;
const session = new MotionSession(
  window,
  api,
  window.isSecureContext,
  (state) => {
    element("status").textContent = messages[state];
    element("status").dataset.state = state;
    const busy = ["requesting", "waiting", "live"].includes(state);
    /** @type {HTMLButtonElement} */ (element("start")).disabled = busy;
    /** @type {HTMLButtonElement} */ (element("stop")).disabled = !busy;
  },
  (value) => {
    for (const group of /** @type {const} */ ([
      "acceleration",
      "gravity",
      "rotation",
    ])) {
      for (const axis of /** @type {const} */ (["x", "y", "z"])) {
        const number = value[group][axis];
        element(`${group}-${axis}`).textContent =
          number === null ? "—" : number.toFixed(2);
      }
    }
    peak = peakAcceleration(value.acceleration, peak);
    element("peak").textContent = peak === null ? "—" : peak.toFixed(2);
    element("interval").textContent =
      value.interval === null
        ? "Unavailable"
        : `${value.interval.toFixed(1)} ms`;
  },
);
element("start").addEventListener("click", () => {
  peak = null;
  element("peak").textContent = "—";
  void session.start();
});
element("stop").addEventListener("click", () => session.stop());
document.addEventListener("visibilitychange", () => {
  if (document.hidden) session.stop();
});
window.addEventListener("pagehide", () => session.stop());
if ("serviceWorker" in navigator && window.isSecureContext) {
  navigator.serviceWorker
    .register("./sw.js")
    .then(async () => {
      await navigator.serviceWorker.ready;
      element("offline").textContent =
        "Offline app shell available after this first visit.";
    })
    .catch(() => {
      element("offline").textContent =
        "Offline setup unavailable; the live page still works.";
    });
}
