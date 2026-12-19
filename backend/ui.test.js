const test = require("node:test");
const assert = require("node:assert/strict");
const server = require("./server");
test("Hasil build Vite menyajikan React, Tailwind dan halaman tim", async (t) => {
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  t.after(() => server.close());
  const origin = "http://127.0.0.1:" + server.address().port;
  async function read(url) {
    const response = await fetch(origin + url);
    assert.equal(response.status, 200);
    return response.text();
  }
  assert.equal(require("../api/index"), server.app);
  assert.ok(
    require("../vercel.json").rewrites.some(
      (rule) => rule.source === "/api/:path*" && rule.destination === "/api",
    ),
  );
  const html = await read("/");
  const bundle = await read(html.match(/src="([^"]+\.js)"/)[1]);
  const style = await read(html.match(/href="([^"]+\.css)"/)[1]);
  assert.match(html, /pinjamkit\.svg/);
  assert.match(await read("/pinjamkit.svg"), /<svg/);
  assert.match(bundle, /pinjamkit\.svg/);
  for (const path of [
    "/katalog",
    "/panduan",
    "/tim",
    "/daftar",
    "/masuk",
    "/profil",
    "/dasbor",
  ]) {
    assert.equal(await read(path), html);
    assert.ok(
      require("../vercel.json").rewrites.some(
        (rule) => rule.source === path && rule.destination === "/index.html",
      ),
    );
  }
  const legacy = await fetch(origin + "/tim.html", { redirect: "manual" });
  assert.equal(legacy.status, 308);
  assert.equal(legacy.headers.get("location"), "/tim");
  assert.equal((await fetch(origin + "/tidak-ada")).status, 404);
  assert.match(bundle, /Daftar akun petugas/);
  assert.match(bundle, /Dasbor peminjaman/);
  assert.match(style, /\.heroInner/);
  assert.match(bundle, /Jelajahi alat lab/);
  assert.match(bundle, /Profil saya/);
  for (const item of require("../frontend/catalog.json")) {
    const photo = await fetch(origin + "/media/" + item.foto + ".jpg");
    assert.equal(photo.status, 200);
    assert.equal(photo.headers.get("content-type"), "image/jpeg");
    await photo.arrayBuffer();
  }
  const team = bundle;
  assert.match(team, /Fakultas Informatika Telkom University/);
  assert.doesNotMatch(team, /Universitas Telkom/);
  assert.match(team, /Nia Pren/);
});
