import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";

const PORT = process.env.E2E_PORT ?? "4321";
const BASE_URL = `http://127.0.0.1:${PORT}`;
const NEXT_BIN = path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next");

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForReady(child, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`Next.js server exited early with code ${child.exitCode}`);
    }
    try {
      const res = await fetch(`${BASE_URL}/`);
      if (res.status === 200) {
        return;
      }
    } catch {
      // Server still booting
    }
    await sleep(250);
  }
  throw new Error(`Timed out waiting for ${BASE_URL} after ${timeoutMs}ms`);
}

async function main() {
  const server = spawn(
    process.execPath,
    [NEXT_BIN, "start", "-H", "127.0.0.1", "-p", PORT],
    {
      cwd: process.cwd(),
      stdio: "ignore",
    },
  );

  try {
    await waitForReady(server);

    // 1. Verify all 5 public HTML routes, security headers, landmarks, and copy rules
    const htmlRoutes = [
      "/",
      "/sandboxes/rag",
      "/sandboxes/docextract",
      "/projects/helpdesk-agent",
      "/projects/docextract",
    ];
    for (const route of htmlRoutes) {
      const res = await fetch(`${BASE_URL}${route}`);
      assert.equal(res.status, 200, `${route} expected HTTP 200`);
      assert.equal(
        res.headers.get("x-content-type-options"),
        "nosniff",
        `${route} missing nosniff header`,
      );
      assert.equal(
        res.headers.get("x-frame-options"),
        "DENY",
        `${route} missing X-Frame-Options DENY`,
      );

      const html = await res.text();
      assert.ok(html.includes('id="main-content"'), `${route} missing main-content landmark`);
      assert.ok(html.includes("Exeryze"), `${route} missing brand identity`);
    }

    // 2. Verify custom branded 404 route
    const notFoundRes = await fetch(`${BASE_URL}/route-does-not-exist`);
    assert.equal(notFoundRes.status, 404);
    const notFoundHtml = await notFoundRes.text();
    assert.ok(notFoundHtml.includes("route_not_found"), "Custom 404 marker missing");

    // 3. Verify robots.txt & sitemap.xml
    const robotsRes = await fetch(`${BASE_URL}/robots.txt`);
    assert.equal(robotsRes.status, 200);
    const robotsText = await robotsRes.text();
    assert.ok(robotsText.includes("Disallow: /api/"), "robots.txt missing /api/ disallow");
    assert.ok(robotsText.includes("sitemap.xml"), "robots.txt missing sitemap reference");

    const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
    assert.equal(sitemapRes.status, 200);
    const sitemapXml = await sitemapRes.text();
    for (const route of htmlRoutes) {
      assert.ok(sitemapXml.includes(route), `sitemap.xml missing ${route}`);
    }

    // 4. Verify dynamic OpenGraph PNG magic bytes
    const ogRes = await fetch(`${BASE_URL}/opengraph-image`);
    assert.equal(ogRes.status, 200);
    assert.ok(
      (ogRes.headers.get("content-type") ?? "").includes("image/png"),
      "opengraph-image must return image/png",
    );
    const ogBytes = new Uint8Array(await ogRes.arrayBuffer());
    assert.ok(ogBytes.length > 1000, "opengraph-image PNG unexpectedly small");
    assert.deepEqual(
      Array.from(ogBytes.slice(0, 4)),
      [0x89, 0x50, 0x4e, 0x47],
      "opengraph-image missing PNG header magic bytes",
    );

    // 5. Verify /api/sandboxes/rag GET & POST
    const ragGet = await fetch(`${BASE_URL}/api/sandboxes/rag`);
    assert.equal(ragGet.status, 200);
    const ragMeta = await ragGet.json();
    assert.equal(ragMeta.corpusSize, 10);

    const ragPostValid = await fetch(`${BASE_URL}/api/sandboxes/rag`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: "Got a fake CEO email asking for a wire transfer",
        mode: "hybrid_rerank",
        topK: 4,
      }),
    });
    assert.equal(ragPostValid.status, 200);
    const ragEval = await ragPostValid.json();
    assert.equal(ragEval.results[0].doc.id, "KB-025");
    assert.equal(ragEval.mcpDispatch.priority, "P1");

    const ragPostInvalid = await fetch(`${BASE_URL}/api/sandboxes/rag`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: "" }),
    });
    assert.equal(ragPostInvalid.status, 400);

    // 6. Verify /api/sandboxes/docextract GET & POST
    const docGet = await fetch(`${BASE_URL}/api/sandboxes/docextract`);
    assert.equal(docGet.status, 200);
    const docMeta = await docGet.json();
    assert.equal(docMeta.presets.length, 4);
    assert.equal(docMeta.rules.length, 7);

    const docFault = await fetch(`${BASE_URL}/api/sandboxes/docextract`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ presetId: "inv-subtotal-fault", applyRepair: false }),
    });
    assert.equal(docFault.status, 200);
    const faultJson = await docFault.json();
    assert.equal(faultJson.preRepairErrorCount, 1);

    const docRepair = await fetch(`${BASE_URL}/api/sandboxes/docextract`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ presetId: "inv-subtotal-fault", applyRepair: true }),
    });
    assert.equal(docRepair.status, 200);
    const repairJson = await docRepair.json();
    assert.equal(repairJson.postRepairErrorCount, 0);
    assert.equal(repairJson.activeDocument.subtotal, "1450.00");
    assert.equal(repairJson.activeDocument.total, "1569.63");

    const docDuplicate = await fetch(`${BASE_URL}/api/sandboxes/docextract`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ presetId: "inv-duplicate-ledger", applyRepair: true }),
    });
    assert.equal(docDuplicate.status, 200);
    const duplicateJson = await docDuplicate.json();
    assert.equal(duplicateJson.reviewStatus, "needs_review");

    const docInvalid = await fetch(`${BASE_URL}/api/sandboxes/docextract`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ presetId: "missing" }),
    });
    assert.equal(docInvalid.status, 400);

    // 7. Verify /api/music GET validation & album track payload
    const musicRes = await fetch(`${BASE_URL}/api/music?slug=msc-nu-laguna`);
    assert.equal(musicRes.status, 200);
    const musicJson = await musicRes.json();
    assert.equal(musicJson.artist, "K/DA");
    assert.equal(musicJson.tracks.length, 4);

    const musicInvalid = await fetch(`${BASE_URL}/api/music?slug=unknown`);
    assert.equal(musicInvalid.status, 400);

    console.log(
      `E2E smoke passed: 5 HTML routes, 404, robots.txt, sitemap.xml, OpenGraph PNG (${ogBytes.length} bytes), and sandbox + music APIs on ${BASE_URL}`,
    );
  } finally {
    if (server.exitCode === null) {
      server.kill();
    }
  }
}

main().catch((err) => {
  console.error("E2E smoke failed:", err);
  process.exit(1);
});
