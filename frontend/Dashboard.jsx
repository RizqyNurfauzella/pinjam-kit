import { Link } from "react-router-dom";
import React, { useEffect, useState } from "react";
import catalog from "./catalog.json";
import { Package } from "lucide-react";
import { api } from "./client";
const tabs = { pinjam: "Transaksi", barang: "Barang", peminjam: "Peminjam" };
const sample = {
  barang: catalog,
  peminjam: [
    { id: 1, nama: "Dina" },
    { id: 2, nama: "Arif" },
  ],
  pinjam: [{ id: 1, barang: 2, peminjam: 1, status: "Dipinjam" }],
};

export default function Dashboard({ preview = false, user, exit }) {
  const [db, setDb] = useState(preview ? sample : null),
    [tab, setTab] = useState("pinjam"),
    [edit, setEdit] = useState(null);
  const [msg, setMsg] = useState(""),
    [busy, setBusy] = useState(false),
    [version, setVersion] = useState(0);
  function report(e) {
    if (e.status === 401) exit("Sesi berakhir. Silakan masuk kembali.");
    else setMsg(e.message);
  }
  useEffect(() => {
    if (preview) return;
    let alive = true;
    async function refresh() {
      try {
        const session = await api("/auth/session");
        if (!alive) return;
        if (session.user?.email !== user.email) return location.reload();
        const latest = await api();
        if (alive) setDb(latest);
      } catch (e) {
        if (alive) report(e);
      }
    }
    refresh();
    window.addEventListener("focus", refresh);
    return () => {
      alive = false;
      window.removeEventListener("focus", refresh);
    };
  }, [preview, user?.email]);
  async function logout() {
    try {
      await api("/auth/logout", "POST", {});
      exit("Kamu sudah keluar.");
    } catch (e) {
      report(e);
    }
  }
  async function save(method, id, data) {
    setBusy(true);
    setMsg("");
    try {
      await api("/" + tab + (id ? "/" + id : ""), method, data);
      setEdit(null);
      setVersion((v) => v + 1);
      setDb(await api());
    } catch (e) {
      report(e);
    } finally {
      setBusy(false);
    }
  }
  function submit(e) {
    e.preventDefault();
    save(
      edit ? "PUT" : "POST",
      edit?.id,
      Object.fromEntries(new FormData(e.currentTarget)),
    );
  }
  if (!db) return <p>{msg || "Memuat inventaris…"}</p>;
  const active = db.pinjam.filter((x) => x.status === "Dipinjam").length;
  const stats = [
    ["Unit tersedia", db.barang.length - active],
    ["Sedang dipinjam", active],
    ["Peminjam terdaftar", db.peminjam.length],
  ];
  const borrowed = (id) =>
    db.pinjam.some(
      (t) => t.barang === id && t.status === "Dipinjam" && t.id !== edit?.id,
    );
  const photo = (row) => {
    const item =
      tab === "pinjam" ? db.barang.find((b) => b.id === row.barang) : row;
    return item?.foto ? (
      <img
        className="thumb"
        alt={item.nama}
        src={"/media/" + item.foto + ".jpg"}
      />
    ) : (
      <Package aria-label="Foto belum tersedia" />
    );
  };
  const loan = tab === "pinjam";
  const name = (k, id) => db[k].find((t) => t.id === id)?.nama;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Laboratorium / Inventaris kampus</p>
          <h1 className="mt-2 text-3xl font-bold">Dasbor peminjaman</h1>
        </div>
        {!preview && (
          <div className="flex items-center gap-3 text-sm">
            <Link to="/profil" className="break-all underline">
              {user.nama}
            </Link>
            <button onClick={logout} className="soft">
              Keluar
            </button>
          </div>
        )}
      </div>
      <section className="my-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {stats.map(([title, n], i) => (
          <div
            key={title}
            className={
              "rounded-2xl border border-slate-200 p-5 " +
              (i === 0
                ? "col-span-2 bg-sea text-white sm:col-span-1"
                : "bg-white")
            }
          >
            <p className="text-sm">{title}</p>
            <strong className="mt-2 block text-3xl">{n}</strong>
          </div>
        ))}
      </section>
      <nav className="mb-4 flex flex-wrap gap-2">
        {Object.entries(tabs).map(([k, v]) => (
          <button
            disabled={busy}
            key={k}
            aria-pressed={k === tab}
            className={k === tab ? "primary" : "soft"}
            onClick={() => {
              setTab(k);
              setEdit(null);
              setMsg("");
            }}
          >
            {v}
          </button>
        ))}
      </nav>
      <article key={tab} className="panel">
        {!preview && (
          <form
            key={tab + "-" + edit?.id + "-" + version}
            onSubmit={submit}
            className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            {loan ? (
              <>
                {["barang", "peminjam"].map((k) => (
                  <label className="min-w-0 flex-1" key={k}>
                    {tabs[k]}
                    <select name={k} required defaultValue={edit?.[k] ?? ""}>
                      <option value="" disabled>
                        Pilih {k}
                      </option>
                      {db[k].map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.nama} · #{x.id}
                          {k === "barang" && borrowed(x.id)
                            ? " (dipinjam)"
                            : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
                <label>
                  Status
                  <select name="status" defaultValue={edit?.status}>
                    <option>Dipinjam</option>
                    <option>Kembali</option>
                  </select>
                </label>
              </>
            ) : (
              <>
                <label className="min-w-0 flex-1">
                  Nama {tab}
                  <input
                    name="nama"
                    defaultValue={edit?.nama}
                    required
                    maxLength={60}
                  />
                </label>
                {tab === "barang" && (
                  <label>
                    Foto alat
                    <select
                      name="foto"
                      required
                      defaultValue={edit?.foto || ""}
                    >
                      <option disabled value="">
                        Pilih foto
                      </option>
                      {catalog.map((c) => (
                        <option key={c.id} value={c.foto}>
                          {c.nama}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </>
            )}
            <button disabled={busy} className="primary">
              {edit ? "Simpan" : "+ Tambah"}
            </button>
            {edit && (
              <button
                className="soft"
                type="button"
                onClick={() => {
                  setEdit(null);
                  setMsg("");
                }}
              >
                Batal
              </button>
            )}
          </form>
        )}
        {msg && (
          <p role="alert" className="mb-4 text-rose-700">
            {msg}
          </p>
        )}
        {!db[tab].length && <p>Belum ada data.</p>}
        {db[tab].map((row) => (
          <div
            key={row.id}
            data-row=""
            className="flex flex-wrap items-center gap-3 border-t border-slate-200 py-4"
          >
            {tab !== "peminjam" && photo(row)}
            <strong className="min-w-28 flex-1 break-words">
              {loan ? name("barang", row.barang) : row.nama}
              <small className="block font-normal text-slate-500">
                #{loan ? row.barang : row.id}
              </small>
            </strong>
            {loan && (
              <>
                <span className="min-w-24 flex-1 break-words">
                  {name("peminjam", row.peminjam)}
                </span>
                <span
                  className={
                    "rounded-full px-3 py-1 text-sm " +
                    (row.status === "Dipinjam"
                      ? "bg-amber-100 text-amber-900"
                      : "bg-teal-100 text-teal-900")
                  }
                >
                  {row.status}
                </span>
              </>
            )}
            {!preview && (
              <div className="flex gap-2">
                <button
                  disabled={busy}
                  className="soft"
                  onClick={() => {
                    setEdit(row);
                    setMsg("");
                  }}
                >
                  Ubah
                </button>
                <button
                  disabled={busy}
                  className="soft text-red-700"
                  onClick={() => {
                    if (confirm("Hapus catatan ini?")) save("DELETE", row.id);
                  }}
                >
                  Hapus
                </button>
              </div>
            )}
          </div>
        ))}
      </article>
    </>
  );
}
