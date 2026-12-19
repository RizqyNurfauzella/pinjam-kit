const test = require("node:test"),
  assert = require("node:assert/strict"),
  server = require("./server");
test("Alur CRUD dan integritas peminjaman", async (t) => {
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  t.after(() => server.close());
  let cookie = "";
  async function check(route, m, body, status = 200) {
    const r = await fetch("http://127.0.0.1:" + server.address().port + route, {
      method: m,
      headers: { "Content-Type": "application/json", cookie },
      body: JSON.stringify(body),
    });
    if (r.headers.has("set-cookie"))
      cookie = r.headers.get("set-cookie").split(";")[0];
    assert.equal(r.status, status);
    return route.startsWith("/api") ? r.json() : r.text();
  }
  for (const u of ["/", "/tim.html"]) assert.ok((await check(u, "GET")).length);
  const user = {
    nama: "Petugas",
    email: "petugas@example.com",
    password: "contoh pengujian",
  };
  await check("/api/auth/register", "POST", user, 201);
  await check("/api/auth/login", "POST", user);
  await check("/api/barang", "POST", { nama: "Uji", foto: "asing" }, 400);
  const camera = await check(
    "/api/barang",
    "POST",
    { nama: "Uji", foto: "kamera" },
    201,
  );
  assert.equal(camera.foto, "kamera");
  await check("/api/barang/" + camera.id, "DELETE");
  const obj = { status: "Dipinjam" };
  for (const k of ["barang", "peminjam"]) {
    const url = "/api/" + k;
    const { id } = await check(url, "POST", { nama: "Tes" }, 201);
    obj[k] = id;
    await check(url + "/" + id, "PUT", { nama: "Edit" });
    assert.equal((await check(url + "/" + id, "GET")).nama, "Edit");
  }
  const u = "/api/pinjam",
    x = await check(u, "POST", obj, 201);
  await check(u, "POST", obj, 409);
  await check("/api/barang/" + obj.barang, "DELETE", undefined, 409);
  await check(u, "POST", { ...obj, peminjam: 0 }, 400);
  for (const field of ["barang", "peminjam"]) {
    for (const value of [true, [1], "1e0", 1.5]) {
      const invalid = { ...obj, status: "Kembali", [field]: value };
      await check(u, "POST", invalid, 400);
      await check(u + "/" + x.id, "PUT", invalid, 400);
    }
  }
  assert.deepEqual(await check(u + "/" + x.id, "GET"), x);
  await check(u + "/" + x.id, "PUT", { ...obj, status: "Kembali" });
  assert.equal((await check(u + "/" + x.id, "GET")).status, "Kembali");
  await check(u + "/" + x.id, "DELETE");
  for (const k of ["barang", "peminjam"])
    await check("/api/" + k + "/" + obj[k], "DELETE");
  assert.equal((await check("/api", "GET")).pinjam.length, 1);
});
