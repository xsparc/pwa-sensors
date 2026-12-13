import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const files = new Map([
  ["/", ["index.html", "text/html"]],
  ["/index.html", ["index.html", "text/html"]],
  ["/style.css", ["style.css", "text/css"]],
  ["/src/app.js", ["src/app.js", "text/javascript"]],
  ["/src/motion.js", ["src/motion.js", "text/javascript"]],
  ["/level/", ["level/index.html", "text/html"]],
  ["/level/style.css", ["level/style.css", "text/css"]],
  ["/level/src/app.js", ["level/src/app.js", "text/javascript"]],
  ["/level/src/level.js", ["level/src/level.js", "text/javascript"]],
  ["/sw.js", ["sw.js", "text/javascript"]],
  [
    "/manifest.webmanifest",
    ["manifest.webmanifest", "application/manifest+json"],
  ],
  ["/icon.svg", ["icon.svg", "image/svg+xml"]],
]);
const server = createServer(async (request, response) => {
  const file = files.get(new URL(request.url, "http://localhost").pathname);
  if (!file || request.method !== "GET") {
    response.writeHead(404).end();
    return;
  }
  try {
    const data = await readFile(fileURLToPath(new URL(file[0], root)));
    response
      .writeHead(200, {
        "Content-Type": `${file[1]}; charset=utf-8`,
        "Cache-Control": "no-cache",
        "X-Content-Type-Options": "nosniff",
      })
      .end(data);
  } catch {
    response.writeHead(500).end("Unable to read app file");
  }
});
server.listen(4173, "127.0.0.1", () =>
  console.log("Sensors: http://127.0.0.1:4173"),
);
