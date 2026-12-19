import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { api } from "./client";
import Dashboard from "./Dashboard";
import { Header, Home, Profile } from "./Home";
import "./style.css";

function Login({ onLogin, notice, register, preview }) {
  const [show, setShow] = useState(false),
    [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(notice),
    [email, setEmail] = useState("");
  function switchMode(next, text = "") {
    location.hash = next ? "daftar" : "masuk";
    setShow(false);
    setMsg(text);
  }
  async function submit(e) {
    e.preventDefault();
    if (preview || busy) return;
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
    <div className="auth">
      <article className="panel">
        <h2 className="mb-5 text-2xl font-bold">
          {register ? "Daftar akun petugas" : "Masuk ke PinjamKit"}
        </h2>
        {preview && (
          <p className="demoNotice">
            Versi ini hanya menampilkan contoh. Akun memerlukan server
            laboratorium.{" "}
            <a className="underline" href="#dasbor">
              Lihat demo dasbor
            </a>
          </p>
        )}
        <form key={String(register)} onSubmit={submit}>
          <fieldset className="grid gap-4" disabled={preview}>
            {register && (
              <label>
                Nama lengkap
                <input
                  name="nama"
                  autoComplete="name"
                  maxLength={60}
                  required
                />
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
          </fieldset>
        </form>
        <button
          disabled={busy}
          onClick={() => switchMode(!register)}
          className="mt-5 text-sm font-bold text-sea"
        >
          {register ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar"}
        </button>
        <p className="mt-6 text-sm text-slate-600">
          Gunakan data latihan. Akun dan transaksi dihapus saat server dimulai
          ulang.
        </p>
      </article>
    </div>
  );
}

function App() {
  const [user, setUser] = useState();
  const [mode, setMode] = useState("loading");
  const [notice, setNotice] = useState("");
  const [route, setRoute] = useState(location.hash);
  const preview = mode === "preview";
  const home = !["#masuk", "#daftar", "#profil", "#dasbor"].includes(route);
  function exit(message) {
    setNotice(message);
    setUser(null);
    location.hash = "masuk";
  }
  async function logout() {
    try {
      await api("/auth/logout", "POST", {});
      exit("Kamu sudah keluar.");
    } catch (err) {
      setNotice(err.message);
    }
  }
  async function restore() {
    try {
      const data = await api("/auth/session");
      setUser(data.user);
      setMode("api");
    } catch (err) {
      setMode(err.status === 404 ? "preview" : "error");
      setUser(null);
    }
  }
  useEffect(() => {
    function navigate() {
      setRoute(location.hash);
    }
    function resume(e) {
      if (e.persisted) restore();
    }
    restore();
    window.addEventListener("hashchange", navigate);
    window.addEventListener("pageshow", resume);
    return () => {
      window.removeEventListener("hashchange", navigate);
      window.removeEventListener("pageshow", resume);
    };
  }, []);
  useEffect(() => {
    const section = document.getElementById(route.slice(1));
    if (section) section.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [route]);
  return (
    <>
      <Header home={home} user={user} preview={preview} />
      {home ? (
        <main id="beranda">
          <Home user={user} preview={preview} />
        </main>
      ) : (
        <main className="workspace">
          {mode === "loading" ? (
            <p role="status">Memeriksa sesi…</p>
          ) : mode === "error" ? (
            <div className="panel" role="alert">
              <h1 className="text-xl font-bold">Layanan belum dapat diakses</h1>
              <p className="my-4">
                Sesi belum dapat diperiksa. Periksa koneksi lalu coba lagi.
              </p>
              <button className="primary" onClick={restore}>
                Coba lagi
              </button>
            </div>
          ) : user && route === "#profil" ? (
            <>
              {notice && <p role="alert">{notice}</p>}
              <Profile user={user} logout={logout} />
            </>
          ) : user || (preview && route === "#dasbor") ? (
            <>
              {preview && (
                <div
                  role="status"
                  className="demoNotice flex flex-wrap justify-between items-center gap-3"
                >
                  Pratinjau statis · Data contoh hanya dapat dibaca.
                  <button className="soft" onClick={restore}>
                    Coba lagi
                  </button>
                </div>
              )}
              <Dashboard
                key={user?.email || "demo"}
                preview={preview}
                user={user}
                exit={exit}
              />
            </>
          ) : (
            <Login
              register={route === "#daftar"}
              preview={preview}
              notice={notice}
              onLogin={(profile) => {
                setNotice("");
                setUser(profile);
                location.hash = "dasbor";
              }}
            />
          )}
        </main>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
