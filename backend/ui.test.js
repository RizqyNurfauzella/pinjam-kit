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
  const html = await read("/");
  const bundle = await read(html.match(/src="([^"]+\.js)"/)[1]);
  const style = await read(html.match(/href="([^"]+\.css)"/)[1]);
  assert.match(html, /pinjamkit\.svg/);
  assert.match(await read("/pinjamkit.svg"), /<svg/);
  assert.match(bundle, /pinjamkit\.svg/);
  assert.match(await read("/tim.html"), /pinjamkit\.svg/);
  assert.match(bundle, /Daftar akun petugas/);
  assert.match(bundle, /Dasbor peminjaman/);
  assert.match(style, /\.bg-ink/);
  assert.match(await read("/tim.html"), /Nia Pren/);
});
