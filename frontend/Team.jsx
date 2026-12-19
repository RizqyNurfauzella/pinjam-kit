import React, { useRef, useState } from "react";
import { ArrowUpRight, ArrowRight, ArrowLeft, X } from "lucide-react";
const members = [
  { initial: "KS", name: "Krisnia Syahwadani", nim: "" /* anggota-1 */ },
  {
    initial: "SZ",
    name: "Siti Zahra Alysa Shafiyyah",
    nim: "" /* anggota-2 */,
  },
  { initial: "FN", name: "Fajar Nurrohman Sahab", nim: "" /* anggota-3 */ },
  { initial: "RN", name: "Rizqy Nurfauzella", nim: "" /* anggota-4 */ },
];
export default function Team() {
  const [index, setIndex] = useState(0);
  const dialog = useRef(null);
  const current = members[index];
  function move(delta) {
    setIndex((i) => (i + members.length + delta) % members.length);
  }
  return (
    <div className="team">
      <section className="wrap section">
        <div className="institutions">
          <img src="/media/tu.png" alt="Telkom University" />
          <img
            src="/media/fif.png"
            alt="Fakultas Informatika Telkom University"
          />
        </div>
        <h1>
          Tim <em>Nia Pren</em>
        </h1>
        <p>
          Pengembang PinjamKit untuk mata kuliah Komputasi Awan dan
          Terdistribusi.
        </p>
        <p>S1 Informatika · Fakultas Informatika · Telkom University</p>

        <ul className="people">
          {members.map(({ initial, name, nim }, i) => (
            <li key={name}>
              <span aria-hidden="true">{initial}</span>
              <h2>{name}</h2>
              {nim && <small>{nim}</small>}
              <button
                aria-haspopup="dialog"
                aria-label={"Lihat profil " + name}
                onClick={() => {
                  setIndex(i);
                  dialog.current.showModal();
                }}
              >
                Lihat profil{" "}
                <span>
                  <ArrowUpRight size={16} />
                </span>
              </button>
            </li>
          ))}
        </ul>
        <dialog
          ref={dialog}
          aria-labelledby="memberName"
          data-member={index}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") move(-1);
            if (e.key === "ArrowRight") move(1);
          }}
        >
          <button
            className="dismiss"
            aria-label="Tutup profil"
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
          <div aria-live="polite">
            <div key={index} className="reveal">
              <span className="monogram">{current.initial}</span>
              <h2 id="memberName">{current.name}</h2>
              {current.nim && <small>{current.nim}</small>}
              <p>S1 Informatika · Telkom University</p>
            </div>
          </div>
          <div className="controls">
            <button aria-label="Anggota sebelumnya" onClick={() => move(-1)}>
              <ArrowLeft />
            </button>
            <span>
              {index + 1} / {members.length}
            </span>
            <button aria-label="Anggota berikutnya" onClick={() => move(1)}>
              <ArrowRight />
            </button>
          </div>
        </dialog>
      </section>
    </div>
  );
}
