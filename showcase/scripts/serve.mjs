import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const defaultRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".mp4": "video/mp4",
  ".vtt": "text/vtt; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
};

export function createShowcaseServer({ root = defaultRoot } = {}) {
  return createServer(async (request, response) => {
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("Referrer-Policy", "no-referrer");
    response.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; media-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'",
    );
    if (!["GET", "HEAD"].includes(request.method)) {
      response.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    try {
      const url = new URL(request.url, "http://localhost");
      const pathname = decodeURIComponent(url.pathname);
      const path = resolve(
        root,
        `.${pathname.endsWith("/") ? `${pathname}index.html` : pathname}`,
      );
      const relative = path.slice(root.length + 1);
      if (
        !path.startsWith(`${root}${sep}`) ||
        relative.split(/[\\/]/).some((part) => part.startsWith(".")) ||
        /^(scripts|tests)([\\/]|$)/.test(relative) ||
        !types[extname(path)]
      ) {
        response.writeHead(404).end("Not found");
        return;
      }
      const info = await stat(path);
      if (!info.isFile()) {
        response.writeHead(404).end("Not found");
        return;
      }
      response.setHeader("Content-Type", types[extname(path)]);
      response.setHeader("Accept-Ranges", "bytes");
      let start = 0;
      let end = info.size - 1;
      let status = 200;
      if (request.headers.range) {
        const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range);
        if (!range || (!range[1] && !range[2])) {
          response
            .writeHead(416, { "Content-Range": `bytes */${info.size}` })
            .end();
          return;
        }
        if (!range[1]) start = Math.max(0, info.size - Number(range[2]));
        else {
          start = Number(range[1]);
          if (range[2]) end = Math.min(end, Number(range[2]));
        }
        if (
          !Number.isSafeInteger(start) ||
          !Number.isSafeInteger(end) ||
          start > end ||
          start >= info.size
        ) {
          response
            .writeHead(416, { "Content-Range": `bytes */${info.size}` })
            .end();
          return;
        }
        status = 206;
        response.setHeader(
          "Content-Range",
          `bytes ${start}-${end}/${info.size}`,
        );
      }
      response.setHeader("Content-Length", end - start + 1);
      response.writeHead(status);
      if (request.method === "HEAD") response.end();
      else
        createReadStream(path, { start, end })
          .on("error", () => response.destroy())
          .pipe(response);
    } catch (error) {
      response
        .writeHead(error instanceof URIError ? 400 : 404)
        .end("Not found");
    }
  });
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const port = Number(process.env.PORT ?? 4280);
  const server = createShowcaseServer();
  server.on("error", (error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
  server.listen(port, "127.0.0.1", () =>
    console.log(`FocusLoop showcase: http://127.0.0.1:${port}`),
  );
}
