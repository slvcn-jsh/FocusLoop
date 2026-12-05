import test from "node:test";
import assert from "node:assert/strict";
import { createShowcaseServer } from "../scripts/serve.mjs";

test("static preview serves modules with CSP and supports media ranges without exposing source workspace", async (t) => {
  const server = createShowcaseServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const module = await fetch(`${base}/session.mjs`);
  assert.equal(module.status, 200);
  assert.match(module.headers.get("content-type"), /javascript/);
  assert.match(
    module.headers.get("content-security-policy"),
    /script-src 'self'/,
  );
  assert.equal((await fetch(`${base}/scripts/serve.mjs`)).status, 404);
  assert.equal((await fetch(`${base}/%2e%2e%5cREADME.md`)).status, 404);
  assert.equal((await fetch(`${base}/.git/config`)).status, 404);
  assert.equal((await fetch(`${base}/missing.html`)).status, 404);
  assert.equal(
    (await fetch(`${base}/index.html`, { method: "POST" })).status,
    405,
  );
  const partial = await fetch(`${base}/assets/loop.svg`, {
    headers: { Range: "bytes=0-9" },
  });
  assert.equal(partial.status, 206);
  assert.equal((await partial.arrayBuffer()).byteLength, 10);
  assert.equal(
    (
      await fetch(`${base}/assets/loop.svg`, {
        headers: { Range: "bytes=999999-" },
      })
    ).status,
    416,
  );
});
