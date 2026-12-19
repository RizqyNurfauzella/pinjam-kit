import {
  BrowserRouter,
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import Team from "./Team";
const pages = {
  "/": "Beranda",
  "/tim": "Tim kami",
  "/katalog": "Katalog alat",
  "/panduan": "Cara meminjam",
  "/dasbor": "Dasbor",
  "/profil": "Profil",
  "/masuk": "Masuk",
  "/daftar": "Daftar petugas",
};
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { api } from "./client";
import Dashboard from "./Dashboard";
import { Header, Home, Profile, Catalog, Guide, Footer } from "./Home";
import "./style.css";

function Login({ onLogin, notice, register, preview }) {
  const navigate = useNavigate();
  const [show, setShow] = useState(false),
    [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(notice),
    [email, setEmail] = useState("");
  function switchMode(next, text = "") {
    navigate(next ? "/daftar" : "/masuk");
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
      <article key={String(register)} className="panel">
        <Link className="backLink" to="/">
          ← Beranda
        </Link>
        <h1 className="mb-5 text-2xl font-bold">
          {register ? "Daftar akun petugas" : "Masuk ke PinjamKit"}
        </h1>
        {preview && (
          <p className="demoNotice">
            Versi ini hanya menampilkan contoh. Akun memerlukan server
            laboratorium.{" "}
            <Link className="underline" to="/dasbor">
              Lihat demo dasbor
            </Link>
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
          Gunakan data fiktif dan kata sandi khusus latihan. Data dibagikan
          antarpetugas dan dapat hilang saat server berganti.
        </p>
      </article>
    </div>
  );
}

function App() {
  const [user, setUser] = useState();
  const [mode, setMode] = useState("loading");
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const route = pathname.replace(/\/+$/, "") || "/";
  const preview = mode === "preview";
  const auth = route === "/masuk" || route === "/daftar";
  const workspace = auth || route === "/profil" || route === "/dasbor";
  function exit(message) {
    setNotice(message);
    setUser(null);
    navigate("/masuk", { replace: true });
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
    function resume(e) {
      if (e.persisted) restore();
    }
    restore();
    window.addEventListener("pageshow", resume);
    return () => {
      window.removeEventListener("pageshow", resume);
    };
  }, []);
  useEffect(() => {
    document.title =
      (pages[route] || "Halaman tidak ditemukan") + " · PinjamKit";
    window.scrollTo(0, 0);
    document.querySelector("main")?.focus({ preventScroll: true });
  }, [route]);
  if (route === "/tim.html") return <Navigate replace to="/tim" />;
  if (route === "/" && hash) {
    const legacy = "/" + hash.slice(1);
    if (legacy in pages || hash === "#beranda")
      return <Navigate replace to={hash === "#beranda" ? "/" : legacy} />;
  }
  if (user && auth) return <Navigate replace to="/dasbor" />;
  if (
    !user &&
    !auth &&
    workspace &&
    (mode === "api" || (preview && route === "/profil"))
  )
    return <Navigate replace to="/masuk" />;
  const shared = { user, preview };
  if (!workspace)
    return (
      <>
        <Header {...shared} />
        <main
          key={route}
          tabIndex={-1}
          className={route === "/" ? "landing" : "page"}
        >
          {route === "/" ? (
            <Home {...shared} />
          ) : route === "/tim" ? (
            <Team />
          ) : route === "/katalog" ? (
            <Catalog user={user} standalone />
          ) : route === "/panduan" ? (
            <Guide standalone />
          ) : (
            <section className="wrap section">
              <h1>Halaman tidak ditemukan</h1>
              <Link to="/">Ke beranda</Link>
            </section>
          )}
        </main>
        <Footer {...shared} />
      </>
    );
  return (
    <>
      {!auth && <Header {...shared} />}
      <main tabIndex={-1} className={auth ? "workspace account" : "workspace"}>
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
        ) : user && route === "/profil" ? (
          <>
            {notice && <p role="alert">{notice}</p>}
            <Profile user={user} logout={logout} />
          </>
        ) : user || (preview && route === "/dasbor") ? (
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
            register={route === "/daftar"}
            preview={preview}
            notice={notice}
            onLogin={(profile) => {
              setNotice("");
              setUser(profile);
              navigate("/dasbor", { replace: true });
            }}
          />
        )}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
