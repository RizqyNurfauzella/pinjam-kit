import { Link, NavLink } from "react-router-dom";
import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  X,
  Menu,
  Search,
  ScanLine,
  Pause,
  Play,
  Check,
  ClipboardCheck,
  RotateCcw,
  CircleUserRound,
} from "lucide-react";
import catalog from "./catalog.json";

export const initials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

export function Brand() {
  return (
    <Link to="/" className="brand">
      <img width="38" height="38" src="/pinjamkit.svg" alt="" />
      PinjamKit
    </Link>
  );
}

export function Header({ user, preview }) {
  const [open, setOpen] = useState(false);
  const header = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.key === "Escape") {
        header.current.querySelector(".burger").focus();
        setOpen(false);
      } else if (!header.current.contains(e.target)) setOpen(false);
    };
    const events = ["keydown", "pointerdown", "focusin"];
    events.forEach((type) => document.addEventListener(type, close));
    return () =>
      events.forEach((type) => document.removeEventListener(type, close));
  }, [open]);
  return (
    <header
      ref={header}
      className="topbar"
      onClick={(e) => {
        if (e.target.closest("a")) setOpen(false);
      }}
    >
      <div className="wrap bar">
        <Brand />
        <nav
          id="navigation"
          className={open ? "links expanded" : "links"}
          aria-label="Utama"
        >
          <NavLink className="mobileLogin" to={user ? "/profil" : "/masuk"}>
            {user ? "Profil saya" : "Masuk"}
          </NavLink>
          <NavLink to="/katalog">Katalog alat</NavLink>
          <NavLink to="/panduan">Cara meminjam</NavLink>
          <NavLink to="/tim">Tim kami</NavLink>
          {preview && <NavLink to="/dasbor">Demo dasbor</NavLink>}
        </nav>
        <div className="actions">
          {user ? (
            <>
              <Link to="/profil" className="avatar" aria-label="Profil saya">
                {initials(user.nama)}
              </Link>
              <Link className="pill white" to="/dasbor">
                Dasbor
              </Link>
            </>
          ) : (
            <>
              <Link to="/masuk">Masuk</Link>
              <Link className="pill white" to="/daftar">
                Daftar<span className="wide"> petugas</span>
              </Link>
            </>
          )}
          <button
            className="burger"
            aria-expanded={open}
            aria-controls="navigation"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}

const slides = [
  [
    "studio",
    "Pinjam alat,",
    "wujudkan ide.",
    "Dari kamera hingga mikrofon, temukan perlengkapan untuk proyek kampusmu di satu tempat.",
  ],
  [
    "alpha",
    "Siapkan",
    "kamera terbaik.",
    "Kenali perlengkapan visual untuk merekam presentasi dan mendokumentasikan kegiatan kampus.",
  ],
  [
    "produksi",
    "Mulai dari",
    "balik layar.",
    "Temukan alat yang kamu butuhkan, lalu konfirmasi ketersediaannya dengan petugas lab.",
  ],
];

function Hero() {
  const [index, setIndex] = useState(0);
  const hero = useRef(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(hero.current);
    const change = () =>
      document.hidden ? observer.disconnect() : observer.observe(hero.current);
    const update = () => {
      if (document.hidden) setVisible(false);
      change();
    };
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  useEffect(() => {
    if (paused || !visible) return;
    const timer = setTimeout(() => setIndex((index + 1) % slides.length), 5000);
    return () => clearTimeout(timer);
  }, [paused, visible, index]);
  const [photo, line1, line2, copy] = slides[index];
  return (
    <section ref={hero} className="hero" aria-label="Sorotan laboratorium">
      {slides.map(([name], i) => (
        <img
          className={photo === name ? "scene current" : "scene"}
          key={name}
          src={"/media/" + name + ".jpg"}
          alt=""
          fetchPriority={i === 0 ? "high" : "low"}
        />
      ))}
      <div className="wrap heroInner">
        <div
          aria-live={paused ? "polite" : "off"}
          className="reveal"
          key={photo}
        >
          <h1>
            {line1}
            <br />
            {line2}
          </h1>
          <p>{copy}</p>
        </div>
        <div className="heroLinks">
          <Link className="pill white" to="/katalog">
            Jelajahi alat <ArrowRight />
          </Link>
          <Link to="/panduan" className="pill outline">
            Cara meminjam
          </Link>
        </div>
        <div className="slides">
          <span>0{index + 1}</span>
          <span className="track">
            <i style={{ transform: "translateX(" + index * 100 + "%)" }} />
          </span>
          03
          <button
            aria-label={paused ? "Putar sorotan" : "Jeda sorotan"}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play /> : <Pause />}
          </button>
          <button
            aria-label="Sorotan sebelumnya"
            onClick={() => setIndex((index + 2) % 3)}
          >
            <ArrowLeft />
          </button>
          <button
            aria-label="Sorotan berikutnya"
            onClick={() => setIndex((index + 1) % 3)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}

export function Catalog({ user, standalone = false }) {
  const Title = standalone ? "h1" : "h2";
  const [kind, setKind] = useState("Semua");
  const [query, setQuery] = useState("");
  const [selected, select] = useState(null);
  const modal = useRef(null);
  const results = catalog.filter(
    (x) =>
      (kind === "Semua" || kind === x.jenis) &&
      x.nama.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section className="wrap section" id="katalog">
      <div className="catalogHead">
        <Title>Jelajahi alat lab</Title>
        <label className="search">
          <Search size={20} />
          <input
            type="search"
            aria-label="Cari alat"
            placeholder="Cari alat"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <div className="filters">
        {["Semua", "Visual", "Audio", "Presentasi"].map((x) => (
          <button key={x} aria-pressed={kind === x} onClick={() => setKind(x)}>
            {x}
          </button>
        ))}
      </div>
      <div className="gallery" key={kind}>
        {results.map((x) => (
          <button
            className="product"
            key={x.id}
            onClick={() => {
              select(x);
              modal.current.showModal();
            }}
          >
            <img src={"/media/" + x.foto + ".jpg"} loading="lazy" alt="" />
            <span>
              <small>{x.jenis}</small>
              {x.nama}
            </span>
            <ArrowUpRight />
          </button>
        ))}
      </div>
      {!results.length && (
        <p role="status">
          Alat tidak ditemukan.{" "}
          <button
            className="underline"
            onClick={() => {
              setKind("Semua");
              setQuery("");
            }}
          >
            Tampilkan semua alat
          </button>
        </p>
      )}
      <p className="caption">
        Katalog contoh. Tanyakan ketersediaan unit kepada petugas laboratorium.
      </p>
      <dialog
        ref={modal}
        aria-label="Detail alat"
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close();
        }}
      >
        {selected && (
          <article>
            <img src={"/media/" + selected.foto + ".jpg"} alt={selected.nama} />
            <button
              className="dismiss"
              aria-label="Tutup detail"
              onClick={() => modal.current.close()}
            >
              <X />
            </button>
            <div>
              <small>{selected.jenis}</small>
              <h3>{selected.nama}</h3>
              <p>{selected.deskripsi}</p>
              <Link
                className="pill dark"
                onClick={() => modal.current.close()}
                to={user ? "/dasbor" : "/panduan"}
              >
                {user ? "Buka dasbor" : "Cara meminjam"} <ArrowRight />
              </Link>
            </div>
          </article>
        )}
      </dialog>
    </section>
  );
}

const steps = [
  [
    ScanLine,
    "Pilih alat",
    "Cari kamera di katalog. Tanyakan kepada petugas apakah ada unit yang bisa dipinjam.",
    "Cek ketersediaan",
  ],
  [
    ClipboardCheck,
    "Catat peminjaman",
    "Periksa kamera dan aksesori bersama petugas. Pastikan nama dan unit yang kamu bawa sudah dicatat.",
    "Dipinjam",
  ],
  [
    RotateCcw,
    "Kembalikan ke lab",
    "Serahkan kamera dan semua aksesori ke petugas. Pastikan status peminjaman sudah diubah menjadi kembali.",
    "Dikembalikan",
  ],
];

export function Guide({ standalone = false }) {
  const Title = standalone ? "h1" : "h2";
  const StepTitle = standalone ? "h2" : "h3";
  const [step, setStep] = useState(0);
  const [Icon, title, copy, status] = steps[step];
  return (
    <section className="guide" id="panduan">
      <div className="wrap section">
        <Title>Cara meminjam</Title>
        <ol>
          {steps.map(([Symbol, label], i) => (
            <li key={label}>
              <button aria-pressed={step === i} onClick={() => setStep(i)}>
                <span>{i < step ? <Check /> : <Symbol />}</span>0{i + 1} ·{" "}
                {label}
              </button>
            </li>
          ))}
        </ol>
        <div className="example" aria-live="polite">
          <div className="ticket reveal" key={status}>
            <img loading="lazy" src="/media/kamera.jpg" alt="" />
            <div>
              <small>Contoh peminjaman</small>
              <strong>Kamera Sony</strong>
              <span>
                <Icon size={16} />
                {status}
              </span>
            </div>
          </div>
          <div>
            <div key={title} className="reveal">
              <StepTitle>{title}</StepTitle>
              <p>{copy}</p>
            </div>
            {step < steps.length - 1 ? (
              <button className="pill white" onClick={() => setStep(step + 1)}>
                Langkah berikutnya <ArrowRight />
              </button>
            ) : (
              <Link className="pill white" to="/katalog">
                Pilih alat di katalog <ArrowRight />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Home({ user, preview }) {
  const target = user || preview ? "/dasbor" : "/masuk";
  return (
    <>
      <Hero />
      <Catalog user={user} />
      <Guide />
      <section className="wrap section promo">
        <img
          src="/media/produksi.jpg"
          alt="Operator menyiapkan kamera video"
          loading="lazy"
        />
        <div>
          <small>Untuk petugas laboratorium</small>
          <h2>Siapa yang masih meminjam alat?</h2>
          <p>
            Pantau stok, lihat peminjam, dan catat pengembalian dari satu
            dasbor.
          </p>
          <Link className="pill dark" to={target}>
            {preview
              ? "Coba demo dasbor"
              : user
                ? "Buka dasbor"
                : "Masuk sebagai petugas"}
            <ArrowRight />
          </Link>
        </div>
      </section>
    </>
  );
}
export function Footer({ user, preview }) {
  const target = user || preview ? "/dasbor" : "/masuk";
  return (
    <footer>
      <div className="wrap">
        <div className="footGrid">
          <div>
            <Brand />
          </div>
          <div>
            <b>Peminjaman</b>
            <Link to="/katalog">Katalog alat</Link>
            <Link to="/panduan">Cara meminjam</Link>
          </div>
          <div>
            <b>Petugas</b>
            <Link to={target}>
              {preview ? "Demo dasbor" : user ? "Dasbor" : "Masuk"}
            </Link>
            <Link to={user ? "/profil" : "/daftar"}>
              {user ? "Profil saya" : "Daftar petugas"}
            </Link>
          </div>
          <div>
            <b>PinjamKit</b>
            <Link to="/tim">Tim kami</Link>
            <a href="/media/sumber.txt">Kredit gambar</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function Profile({ user, logout }) {
  return (
    <section className="panel profile">
      <span className="avatar">{initials(user.nama)}</span>
      <h1>Profil saya</h1>
      <p>
        <CircleUserRound size={18} /> Petugas laboratorium
      </p>
      <dl>
        <dt>Nama lengkap</dt>
        <dd>{user.nama}</dd>
        <dt>Email</dt>
        <dd>{user.email}</dd>
      </dl>
      <div className="flex flex-wrap gap-3">
        <Link className="pill dark" to="/dasbor">
          Buka dasbor
        </Link>
        <button className="soft" onClick={logout}>
          Keluar
        </button>
      </div>
    </section>
  );
}
