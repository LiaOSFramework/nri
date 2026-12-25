"use client";

import { useMemo, useState } from "react";

const WORDS = [
  { a:"KOMPUTER", r:11, c:4, d:"A", q:"Perangkat elektronik untuk mengolah data." },
  { a:"PESAWAT", r:5, c:9, d:"D", q:"Kendaraan yang terbang di udara." },
  { a:"KERTAS", r:7, c:4, d:"A", q:"Bahan untuk menulis atau mencetak." },
  { a:"BENTUK", r:2, c:4, d:"D", q:"Rupa atau wujud suatu benda." },
  { a:"BURUNG", r:2, c:4, d:"A", q:"Hewan bersayap dan berbulu." },
  { a:"RADIO", r:11, c:11, d:"D", q:"Alat elektronik untuk menerima siaran suara." },
  { a:"BUKTI", r:1, c:7, d:"D", q:"Sesuatu yang menguatkan kebenaran." },
  { a:"MOTOR", r:15, c:10, d:"A", q:"Kendaraan roda dua bermesin." },
  { a:"PUISI", r:5, c:9, d:"A", q:"Karya sastra yang menggunakan bahasa indah." },
  { a:"MALAM", r:15, c:10, d:"D", q:"Waktu setelah matahari terbenam." },
  { a:"LAYAR", r:17, c:10, d:"A", q:"Bagian monitor tempat gambar ditampilkan." },
  { a:"HUJAN", r:4, c:0, d:"A", q:"Air yang jatuh dari awan." },
  { a:"KAKI", r:2, c:11, d:"D", q:"Anggota tubuh yang digunakan untuk berjalan." },
  { a:"DATA", r:16, c:7, d:"A", q:"Kumpulan fakta atau informasi." },
  { a:"BUMI", r:9, c:6, d:"D", q:"Planet tempat manusia tinggal." },
  { a:"BATU", r:15, c:8, d:"D", q:"Benda keras yang berasal dari alam." },
  { a:"MATA", r:3, c:10, d:"A", q:"Organ tubuh yang digunakan untuk melihat." },
  { a:"DAUN", r:13, c:11, d:"A", q:"Bagian tumbuhan yang umumnya berwarna hijau." },
  { a:"PETA", r:0, c:13, d:"D", q:"Gambar yang menunjukkan suatu wilayah." },
  { a:"IDE", r:5, c:13, d:"D", q:"Gagasan atau buah pikiran." }
];

const SIZE = 18;

export default function CrosswordGame() {
  const [letters, setLetters] = useState({});
  const [active, setActive] = useState(0);
  const [checked, setChecked] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);

  const puzzle = useMemo(() => {
    const cells = {};
    const words = WORDS.map((w, i) => ({
      ...w,
      id: i,
      direction: w.d === "A" ? "Mendatar" : "Menurun"
    }));

    words.forEach(w => {
      [...w.a].forEach((letter, i) => {
        const r = w.r + (w.d === "D" ? i : 0);
        const c = w.c + (w.d === "A" ? i : 0);
        const key = `${r}-${c}`;

        if (!cells[key]) {
          cells[key] = {
            solution: letter,
            words: [],
            number: null
          };
        }

        cells[key].words.push(w.id);
      });
    });

    let number = 0;

    Object.keys(cells)
      .map(key => {
        const [r, c] = key.split("-").map(Number);
        return { key, r, c };
      })
      .sort((a, b) => a.r - b.r || a.c - b.c)
      .forEach(({ key, r, c }) => {
        const starts = words.filter(w => w.r === r && w.c === c);
        if (starts.length) {
          number++;
          cells[key].number = number;
          starts.forEach(w => w.number = number);
        }
      });

    return { cells, words };
  }, []);

  const activeWord = puzzle.words[active];

  const activeCells = useMemo(() => {
    if (!activeWord) return [];
    return [...activeWord.a].map((_, i) => {
      const r = activeWord.r + (activeWord.d === "D" ? i : 0);
      const c = activeWord.c + (activeWord.d === "A" ? i : 0);
      return `${r}-${c}`;
    });
  }, [activeWord]);

  const score = puzzle.words.filter(w =>
    [...w.a].every((letter, i) => {
      const r = w.r + (w.d === "D" ? i : 0);
      const c = w.c + (w.d === "A" ? i : 0);
      return letters[`${r}-${c}`] === letter;
    })
  ).length;

  function selectCell(key) {
    const cell = puzzle.cells[key];
    if (cell?.words.length) setActive(cell.words[0]);
  }

  function updateLetter(key, value) {
    setLetters(prev => ({
      ...prev,
      [key]: value.toUpperCase().replace(/[^A-Z]/g, "").slice(-1)
    }));
    setChecked(false);
  }

  function resetGame() {
    setLetters({});
    setChecked(false);
    setShowAnswers(false);
    setActive(0);
  }

  return (
    <main className="game">
      <style jsx global>{`
        * { box-sizing: border-box; }
        body {
          margin: 0;
          background: #f4f6f3;
          color: #20352c;
          font-family: Arial, sans-serif;
        }
        .game {
          max-width: 850px;
          margin: auto;
          padding: 22px 14px 50px;
        }
        .hero {
          background: #173b30;
          color: white;
          border-radius: 20px;
          padding: 25px;
          margin-bottom: 18px;
        }
        .hero small {
          color: #c4dfce;
          letter-spacing: 2px;
          font-weight: bold;
        }
        .hero h1 {
          font-size: 34px;
          margin: 12px 0 6px;
        }
        .hero p {
          color: #d7e5dc;
          font-size: 14px;
          line-height: 1.5;
          margin: 0;
        }
        .stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 9px;
          margin-bottom: 18px;
        }
        .stat {
          background: white;
          border-radius: 13px;
          padding: 13px 7px;
          text-align: center;
          border: 1px solid #e4e9e3;
        }
        .stat strong {
          display: block;
          font-size: 23px;
          color: #276346;
        }
        .stat span {
          font-size: 11px;
          color: #718078;
        }
        .panel {
          background: white;
          border-radius: 16px;
          padding: 16px;
          margin-bottom: 16px;
          border: 1px solid #e5eae4;
        }
        .panel h2 {
          font-size: 17px;
          margin: 0 0 13px;
        }
        .board-scroll {
          overflow-x: auto;
          padding: 5px 0 12px;
        }
        .board {
          display: grid;
          grid-template-columns: repeat(18, 27px);
          gap: 2px;
          width: max-content;
          margin: auto;
        }
        .square {
          width: 27px;
          height: 27px;
          background: #263d32;
          position: relative;
        }
        .square.open {
          background: #fff;
          border: 1px solid #b9c9bd;
          border-radius: 3px;
        }
        .square.active {
          background: #d9f0ad;
          border-color: #6b9c55;
        }
        .square input {
          width: 100%;
          height: 100%;
          padding: 0;
          border: 0;
          outline: none;
          background: transparent;
          text-align: center;
          text-transform: uppercase;
          font-size: 14px;
          font-weight: bold;
          color: #173b30;
        }
        .square input:focus {
          background: #c8e6ff;
        }
        .square.correct input {
          color: #15803d;
        }
        .number {
          position: absolute;
          top: 1px;
          left: 2px;
          font-size: 8px;
          color: #60766a;
          pointer-events: none;
        }
        .clues {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 13px;
        }
        .clue-title {
          font-size: 13px;
          font-weight: bold;
          color: #286144;
          margin-bottom: 9px;
        }
        .clue {
          display: flex;
          gap: 7px;
          align-items: flex-start;
          border: 1px solid #e8ece7;
          border-radius: 9px;
          padding: 9px;
          margin-bottom: 7px;
          font-size: 12px;
          line-height: 1.5;
          cursor: pointer;
          background: white;
        }
        .clue.selected {
          background: #e9f3e9;
          border-color: #6b9c55;
        }
        .clue b {
          color: #276346;
          min-width: 17px;
        }
        .actions {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 15px;
        }
        .actions button {
          flex: 1;
          min-width: 110px;
          border: 0;
          border-radius: 10px;
          padding: 13px 10px;
          background: #246044;
          color: white;
          font-size: 13px;
          font-weight: bold;
          cursor: pointer;
        }
        .actions button.alt {
          background: #e9eee8;
          color: #315340;
        }
        .result {
          padding: 13px;
          border-radius: 10px;
          background: #edf5e9;
          color: #28543a;
          font-size: 14px;
          line-height: 1.6;
          margin-top: 13px;
        }
        .footer {
          text-align: center;
          font-size: 11px;
          color: #849087;
          margin-top: 25px;
        }
        @media(max-width:480px) {
          .hero h1 { font-size: 29px; }
          .clues { grid-template-columns: 1fr; }
          .game { padding-left: 10px; padding-right: 10px; }
        }
      `}</style>

      <section className="hero">
        <small>YULIAHARTATI.COM</small>
        <h1>🧩 MAIN TTS</h1>
        <p>Asah otakmu! Temukan 20 jawaban tersembunyi dalam teka-teki silang ini.</p>
      </section>

      <section className="stats">
        <div className="stat">
          <strong>20</strong>
          <span>Total kata</span>
        </div>
        <div className="stat">
          <strong>{score}</strong>
          <span>Kata benar</span>
        </div>
        <div className="stat">
          <strong>{Math.round(score / 20 * 100)}%</strong>
          <span>Progres</span>
        </div>
      </section>

      <section className="panel">
        <h2>Isi kotak teka-teki</h2>
        <p style={{fontSize:12,color:"#718078"}}>
          Ketuk petunjuk untuk memilih kata, lalu isi huruf pada kotak.
        </p>

        <div className="board-scroll">
          <div className="board">
            {Array.from({length: SIZE * SIZE}, (_, index) => {
              const r = Math.floor(index / SIZE);
              const c = index % SIZE;
              const key = `${r}-${c}`;
              const cell = puzzle.cells[key];

              if (!cell) {
                return <div key={key} className="square" />;
              }

              const isActive = activeCells.includes(key);
              const isCorrect = checked &&
                letters[key] === cell.solution;

              return (
                <div
                  key={key}
                  className={
                    "square open" +
                    (isActive ? " active" : "") +
                    (isCorrect ? " correct" : "")
                  }
                >
                  {cell.number && (
                    <span className="number">{cell.number}</span>
                  )}
                  <input
                    aria-label={`Kotak baris ${r + 1}, kolom ${c + 1}`}
                    maxLength={1}
                    value={
                      showAnswers
                        ? cell.solution
                        : (letters[key] || "")
                    }
                    onFocus={() => selectCell(key)}
                    onChange={e => updateLetter(key, e.target.value)}
                    readOnly={showAnswers}
                    autoComplete="off"
                    spellCheck={false}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="panel">
        <h2>Petunjuk permainan</h2>

        <div className="clues">
          <div>
            <div className="clue-title">→ MENDATAR (10)</div>
            {puzzle.words
              .filter(w => w.d === "A")
              .map(w => (
                <div
                  key={w.id}
                  className={"clue " + (active === w.id ? "selected" : "")}
                  onClick={() => setActive(w.id)}
                >
                  <b>{w.number}.</b>
                  <span>{w.q}</span>
                </div>
              ))}
          </div>

          <div>
            <div className="clue-title">↓ MENURUN (10)</div>
            {puzzle.words
              .filter(w => w.d === "D")
              .map(w => (
                <div
                  key={w.id}
                  className={"clue " + (active === w.id ? "selected" : "")}
                  onClick={() => setActive(w.id)}
                >
                  <b>{w.number}.</b>
                  <span>{w.q}</span>
                </div>
              ))}
          </div>
        </div>

        <div className="actions">
          <button onClick={() => {
            setChecked(true);
            setShowAnswers(false);
          }}>
            Periksa Jawaban
          </button>

          <button className="alt" onClick={() => {
            setShowAnswers(!showAnswers);
          }}>
            {showAnswers ? "Sembunyikan Kunci" : "Lihat Kunci"}
          </button>

          <button className="alt" onClick={resetGame}>
            Ulangi Permainan
          </button>
        </div>

        {checked && (
          <div className="result">
            <strong>Hasil permainan: {score} / 20 kata benar.</strong>
            <br />
            {score === 20
              ? "🎉 Hebat! Kamu berhasil menyelesaikan seluruh TTS!"
              : "Terus mencoba! Periksa kembali jawaban yang belum tepat."}
          </div>
        )}
      </section>

      <div className="footer">
        © 2026 Yulia Hartati · Teka-Teki Silang
      </div>
    </main>
  );
}
