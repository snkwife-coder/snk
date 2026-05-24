import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, relative, resolve } from "node:path";

const root = resolve(process.cwd());
const port = Number(process.env.PORT || 4173);

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml"
};

function resolvePath(urlPath) {
  const requested = decodeURIComponent(urlPath.split("?")[0]);
  const clean = normalize(requested === "/" ? "/index.html" : requested);
  const fullPath = resolve(join(root, clean));
  const relation = relative(root, fullPath);
  if (relation.startsWith("..") || relation === "..") return null;
  return fullPath;
}

createServer(async (request, response) => {
  const fullPath = resolvePath(request.url || "/");
  if (!fullPath) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  try {
    const data = await readFile(fullPath);
    response.writeHead(200, {
      "Content-Type": types[extname(fullPath)] || "application/octet-stream",
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Embedder-Policy": "require-corp"
    });
    response.end(data);
  } catch {
    response.writeHead(404);
    response.end("Not found");
  }
}).listen(port, () => {
  console.log(`PDF editor running at http://localhost:${port}`);
});
