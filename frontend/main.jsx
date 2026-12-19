import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { api } from "./client";
import Dashboard from "./Dashboard";
import "./style.css";

function Login({ onLogin, notice }) {
  const [register, setRegister] = useState(false),
    [show, setShow] = useState(false),
    [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(notice),
    [email, setEmail] = useState("");
  function switchMode(next, text = "") {
    setRegister(next);
    setShow(false);
    setMsg(text);
  }
  async function submit(e) {
    e.preventDefault();
    const { nama, email, password, confirm } = Object.fromEntries(
      new FormData(e.currentTarget),
    );
    if (register && password !== confirm)
      return setMsg("Kedua kata sandi belum sama.");
    setBusy(true);
    setMsg("");
    try {
      if (register) {
        const result = await api("/auth/register", "POST", {
          nama,
          email,
          password,
        });
        setEmail(result.email);
        switchMode(false, "Akun berhasil dibuat. Silakan masuk.");
      } else {
        const result = await api("/auth/login", "POST", { email, password });
        onLogin(result.user);
      }
    } catch (err) {
      setMsg(err.message);
    } finally {
      setBusy(false);
    }
  }
  const type = show ? "text" : "password";
  return (
    <div className="mx-auto grid max-w-4xl items-center gap-8 py-5 md:grid-cols-2 md:gap-14 md:py-16">
      <div>
        <p className="eyebrow">Inventaris laboratorium</p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-5xl md:leading-tight">
          Siapa yang sedang meminjam alat?
        </h1>
        <p className="mt-4 leading-7 text-slate-600">
          Cek ketersediaan barang, catat peminjaman, dan tandai alat yang sudah
          kembali.
        </p>
        <p className="mt-6 border-l-2 border-teal-600 pl-4 text-sm text-slate-500">
          Versi latihan. Gunakan data contoh. Akun dan transaksi direset saat
          server dimulai ulang.
        </p>
      </div>
      <article className="panel">
        <h2 className="mb-5 text-2xl font-bold">
          {register ? "Daftar akun petugas" : "Masuk ke PinjamKit"}
        </h2>
        <form key={String(register)} className="grid gap-4" onSubmit={submit}>
          {register && (
            <label>
              Nama lengkap
              <input name="nama" autoComplete="name" maxLength={60} required />
            </label>
          )}
          <label>
            Email
            <input
              name="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@kampus.ac.id"
              maxLength={254}
              required
            />
          </label>
          <label>
            Kata sandi
            <input
              name="password"
              type={type}
              autoComplete={register ? "new-password" : "current-password"}
              required
              minLength={register ? 12 : 1}
              maxLength={128}
              placeholder={register ? "Minimal 12 karakter" : ""}
            />
          </label>
          {register && (
            <label>
              Ulangi kata sandi
              <input
                name="confirm"
                type={type}
                required
                autoComplete="new-password"
                maxLength={128}
              />
            </label>
          )}
          <label className="flex items-center font-normal">
            <input
              type="checkbox"
              checked={show}
              onChange={(e) => setShow(e.target.checked)}
            />
            Tampilkan kata sandi
          </label>
          {msg && (
            <p role="status" className="rounded-lg bg-slate-100 p-3 text-sm">
              {msg}
            </p>
          )}
          <button disabled={busy} className="primary">
            {busy ? "Memproses…" : register ? "Buat akun" : "Masuk"}
          </button>
        </form>
        <button
          disabled={busy}
          onClick={() => switchMode(!register)}
          className="mt-5 text-sm font-bold text-sea"
        >
          {register ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar"}
        </button>
      </article>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(undefined),
    [mode, setMode] = useState("api"),
    [notice, setNotice] = useState("");
  function exit(message) {
    setNotice(message);
    setUser(null);
  }
  async function restore() {
    try {
      const data = await api("/auth/session");
      setMode("api");
      setUser(data.user);
    } catch (error) {
      setMode(error.status === 404 ? "preview" : "error");
      setUser(null);
    }
  }
  useEffect(() => {
    restore();
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);
  return (
    <>
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <a href="/" className="flex items-center gap-3 text-xl font-bold">
            <img src="/pinjamkit.svg" alt="" width="40" height="40" />
            PinjamKit
          </a>
          <a className="text-sm font-semibold hover:underline" href="/tim.html">
            Profil tim ↗
          </a>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8">
        {mode === "error" ? (
          <div className="panel" role="alert">
            <h1 className="text-xl font-bold">Layanan belum dapat diakses</h1>
            <p className="my-4">Sesi belum dapat diperiksa. Periksa koneksi lalu coba lagi.</p>
            <button className="primary" onClick={restore}>Coba lagi</button>
          </div>
        ) : mode === "preview" ? (
          <>
            <div
              role="status"
              className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-amber-100 p-4 text-sm"
            >
              Pratinjau statis • Hubungkan API untuk masuk dan mengubah data.
              <button className="soft" onClick={restore}>
                Coba lagi
              </button>
            </div>
            <Dashboard preview />
          </>
        ) : user === undefined ? (
          <p>Memeriksa sesi…</p>
        ) : user ? (
          <Dashboard key={user.email} user={user} exit={exit} />
        ) : (
          <Login notice={notice} onLogin={setUser} />
        )}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
