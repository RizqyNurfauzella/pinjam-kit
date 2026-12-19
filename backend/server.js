const express = require("express");
const http = require("node:http");
const path = require("node:path");
const { auth, session } = require("./auth");
const app = express();
app.disable("x-powered-by");
const proxyIp = process.env.TRUSTED_PROXY_IP;
if (proxyIp) {
  if (!require("node:net").isIP(proxyIp))
    throw Error("TRUSTED_PROXY_IP harus berupa satu alamat IP.");
  app.set("trust proxy", proxyIp);
}
const catalog = require("../frontend/catalog.json");
const db = {
  barang: catalog.map(({ id, nama, foto }) => ({ id, nama, foto })),
  peminjam: [
    { id: 1, nama: "Dina" },
    { id: 2, nama: "Arif" },
  ],
  pinjam: [{ id: 1, barang: 2, peminjam: 1, status: "Dipinjam" }],
};
let seq = 10;
function fail(res, status, error) {
  return res.status(status).json({ error });
}
app.use(
  "/api",
  (req, res, next) => {
    console.log(req.method, req.path);
    res.set("Cache-Control", "no-store");
    if (!["GET", "HEAD"].includes(req.method)) {
      const origin = req.get("origin");
      if (
        req.get("sec-fetch-site") === "cross-site" ||
        (origin &&
          (!URL.canParse(origin) || new URL(origin).host !== req.get("host")))
      )
        return fail(res, 403, "Asal permintaan tidak diizinkan.");
      if (!/^application\/json(?:;|$)/i.test(req.get("content-type") || ""))
        return fail(res, 415, "Gunakan JSON.");
    }
    next();
  },
  express.json({ limit: "4kb" }),
);
app.all("/api/auth/:action", (req, res) =>
  auth(req, res, req.path, req.body || {}, (code, value) =>
    res.status(code).json(value),
  ),
);
app.use("/api", (req, res, next) =>
  session(req).user ? next() : fail(res, 401, "Silakan masuk kembali."),
);
app.get("/api", (req, res) => res.json(db));
function save(req, res) {
  const { key } = req.params;
  const data = req.body || {};
  const row = { id: req.item?.id ?? seq };
  if (key === "pinjam") {
    for (const field of ["barang", "peminjam"]) {
      const value = data[field];
      if (
        !Number.isSafeInteger(value) &&
        !(typeof value === "string" && /^[1-9]\d*$/.test(value))
      )
        return fail(res, 400, "Pilih barang dan peminjam.");
      row[field] = Number(value);
      if (!db[field].some((t) => t.id === row[field]))
        return fail(res, 400, "Pilih barang dan peminjam.");
    }
    if (!["Dipinjam", "Kembali"].includes(data.status))
      return fail(res, 400, "Status salah.");
    row.status = data.status;
    if (
      row.status === "Dipinjam" &&
      db.pinjam.some(
        (t) =>
          t.barang === row.barang && t.status === row.status && t.id !== row.id,
      )
    )
      return fail(res, 409, "Barang masih dipinjam.");
  } else {
    if (
      typeof data.nama !== "string" ||
      !data.nama.trim() ||
      data.nama.length > 60
    )
      return fail(res, 400, "Nama wajib diisi, maksimal 60 karakter.");
    row.nama = data.nama.trim();
    if (key === "barang" && Object.hasOwn(data, "foto")) {
      if (!catalog.some((item) => item.foto === data.foto))
        return fail(res, 400, "Pilih foto alat yang tersedia.");
      row.foto = data.foto;
    }
  }
  if (req.item) Object.assign(req.item, row);
  else {
    seq++;
    db[key].push(row);
  }
  res.status(req.item ? 200 : 201).json(row);
}
app.param("key", (req, res, next, key) =>
  Object.hasOwn(db, key) ? next() : fail(res, 404, "Alamat tidak ditemukan."),
);
app.param("id", (req, res, next, id) => {
  req.item = db[req.params.key].find((x) => String(x.id) === id);
  if (!req.item) return fail(res, 404, "Data tidak ditemukan.");
  next();
});
app
  .route("/api/:key")
  .get((req, res) => res.json(db[req.params.key]))
  .post(save);
app
  .route("/api/:key/:id")
  .get((req, res) => res.json(req.item))
  .put(save)
  .delete((req, res) => {
    const { key } = req.params;
    if (key !== "pinjam" && db.pinjam.some((t) => t[key] === req.item.id))
      return fail(res, 409, "Masih tercatat dalam transaksi.");
    db[key].splice(db[key].indexOf(req.item), 1);
    res.json(req.item);
  });
app.use("/api", (req, res) => fail(res, 404, "Alamat tidak ditemukan."));
app.get("/tim.html", (req, res) => res.redirect(308, "/tim"));
app.get(
  ["/tim", "/katalog", "/panduan", "/masuk", "/daftar", "/profil", "/dasbor"],
  (req, res) => res.sendFile(path.join(__dirname, "../dist/index.html")),
);
app.use(express.static(path.join(__dirname, "../dist")));
app.use((err, req, res, next) => {
  if (err.status === 413) return fail(res, 413, "Data terlalu besar.");
  if (err.status === 400) return fail(res, 400, "Periksa format JSON.");
  console.error(err.message);
  fail(res, 500, "Permintaan gagal diproses.");
});
const server = http.createServer(app);
if (require.main === module)
  server.listen(
    Number(process.env.PORT || 3000),
    process.env.HOST || "127.0.0.1",
    () => console.log("PinjamKit berjalan pada port", server.address().port),
  );
module.exports = server;
module.exports.app = app;
