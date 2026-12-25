"use client;

import { useMemo, useState } from "react";

const SAMPLE = [
  "LOGIKA | Cara berpikir runtut untuk menarik kesimpulan",
  "DATA | Kumpulan fakta atau angka yang dapat dianalisis",
  "BUKTI | Informasi yang mendukung suatu pernyataan",
  "IDE | Gagasan yang muncul dalam pikiran",
  "FAKTA | Hal yang dapat diperiksa kebenarannya",
  "TEKS | Rangkaian kata atau kalimat tertulis",
  "AKAL | Kemampuan memahami dan menalar",
  "NALAR | Proses berpikir untuk memahami sesuatu",
  "RISIKO | Kemungkinan terjadinya dampak yang tidak diinginkan",
  "SISTEM | Sekumpulan bagian yang saling berhubungan",
  "POLA | Susunan yang berulang atau memiliki keteraturan",
  "KONSEP | Gambaran umum tentang suatu gagasan"
];
const N = 31, MID = 15;
const parseWords = (raw) => {
  const seen = new Set();
  return raw.split("\n").map(line => {
    const [head, ...tail] = line.split("|");
    return { answer: (head || "").trim().toUpperCase().replace(/[^A-Z]/g, ""), clue: tail.join("|").trim() };
  }).filter(x => x.answer.length >= 2 && x.clue && !seen.has(x.answer) && seen.add(x.answer));
};

function buildPuzzle(entries, seed) {
  const board = new Map(), placed = [];
  const key = (r,c) => `${r},${c}`;
  const at = (r,c) => board.get(key(r,c));
  const words = [...entries].sort((a,b) => b.answer.length-a.answer.length);
  const put = (w,r,c,dir) => {
    const dr = dir === "down" ? 1 : 0, dc = dir === "across" ? 1 : 0;
    [...w.answer].forEach((letter,i) => board.set(key(r+dr*i,c+dc*i), {letter}));
    placed.push({...w,row:r,col:c,dir});
  };
  const valid = (word,r,c,dir) => {
    const dr = dir === "down" ? 1 : 0, dc = dir === "across" ? 1 : 0;
    if (at(r-dr,c-dc) || at(r+dr*word.answer.length,c+dc*word.answer.length)) return -1;
    let crosses = 0;
    for (let i=0;i<word.answer.length;i++) {
      const rr=r+dr*i, cc=c+dc*i, old=at(rr,cc);
      if (rr<1 || cc<1 || rr>=N-1 || cc>=N-1 || (old && old.letter!==word.answer[i])) return -1;
      if (old) crosses++;
      const side1 = dir==="across" ? at(rr-1,cc) : at(rr,cc-1);
      const side2 = dir==="across" ? at(rr+1,cc) : at(rr,cc+1);
      if (!old && (side1 || side2)) return -1;
    }
    return crosses;
  };
  put(words[0], MID, MID-Math.floor(words[0].answer.length/2), "across");
  for (const word of words.slice(1)) {
    const candidates=[];
    for (const old of placed) {
      for (let i=0;i<old.answer.length;i++) for (let j=0;j<word.answer.length;j++) {
        if (old.answer[i]!==word.answer[j]) continue;
        const cr=old.row+(old.dir==="down"?i:0), cc=old.col+(old.dir==="across"?i:0);
        const dir=old.dir==="across"?"down":"across";
        const r=dir==="down"?cr-j:cr, c=dir==="across"?cc-j:cc;
        const score=valid(word,r,c,dir);
        if(score>0) candidates.push({r,c,dir,score});
      }
    }
    if(candidates.length) {
      candidates.sort((a,b)=>b.score-a.score);
      const best=candidates.filter(x=>x.score===candidates[0].score);
      const pick=best[(seed+placed.length*7)%best.length];
      put(word,pick.r,pick.c,pick.dir);
    }
  }
  if (!placed.length) return null;
  const coords=[...board.keys()].map(k=>k.split(",").map(Number));
  const minR=Math.min(...coords.map(x=>x[0])), maxR=Math.max(...coords.map(x=>x[0]));
  const minC=Math.min(...coords.map(x=>x[1])), maxC=Math.max(...coords.map(x=>x[1]));
  const nums=new Map(); let n=0;
  for(let r=minR;r<=maxR;r++) for(let c=minC;c<=maxC;c++) {
    if(!at(r,c)) continue;
    const across=!at(r,c-1)&&at(r,c+1), down=!at(r-1,c)&&at(r+1,c);
    if(across||down) nums.set(key(r,c),++n);
  }
  const grid=[];
  for(let r=minR;r<=maxR;r++) {
    const row=[];
    for(let c=minC;c<=maxC;c++) {
      const cell=at(r,c); row.push(cell?{...cell,number:nums.get(key(r,c))||null}:null);
    }
    grid.push(row);
  }
  const clues={across:[],down:[]};
  placed.forEach(w=>clues[w.dir].push({number:nums.get(key(w.row,w.col)),clue:w.clue,answer:w.answer}));
  clues.across.sort((a,b)=>a.number-b.number); clues.down.sort((a,b)=>a.number-b.number);
  return {grid,clues,placed:placed.length,total:entries.length,width:maxC-minC+1};
}

export default function CrosswordPage() {
  const [title,setTitle]=useState("Reasoning & Pengetahuan Umum");
  const [level,setLevel]=useState("Sedang");
  const [quantity,setQuantity]=useState(5);
  const [raw,setRaw]=useState(SAMPLE.join("\n"));
  const [puzzles,setPuzzles]=useState([]);
  const [active,setActive]=useState(0);
  const [answers,setAnswers]=useState(false);
  const [error,setError]=useState("");
  const entries=useMemo(()=>parseWords(raw),[raw]);

  function generate() {
    setError("");
    if(entries.length<3) return setError("Masukkan minimal 3 pasangan kata dan petunjuk yang valid.");
    const result=Array.from({length:Math.min(20,Math.max(1,Number(quantity)||1))},(_,i)=>buildPuzzle(entries,i+13)).filter(Boolean);
    if(!result.length||result[0].placed<3) return setError("Belum cukup kata yang saling bersilangan. Tambahkan kata dengan huruf yang lebih beragam.");
    setPuzzles(result); setActive(0); setAnswers(false);
  }

  return <main className="cw">
    <style jsx global>{`
      *{box-sizing:border-box} body{margin:0;background:#f5f4f0;color:#17201d;font-family:Inter,system-ui,sans-serif}
      .cw{min-height:100vh;padding:26px 16px 60px}.wrap{max-width:1000px;margin:auto}
      .top{display:flex;justify-content:space-between;margin:0 0 30px}.brand{font-size:12px;font-weight:850;letter-spacing:.15em;color:#476458}
      a{color:#476458;text-decoration:none;font-size:13px;font-weight:700}
      .hero{background:#173b30;color:white;border-radius:22px;padding:30px;margin-bottom:18px}
      .kicker{font-size:11px;letter-spacing:.15em;color:#b8d4c4;font-weight:800}.hero h1{font-size:clamp(30px,6vw,48px);line-height:1.05;margin:12px 0}
      .hero p{max-width:650px;color:#d4e2da;line-height:1.6;margin:0;font-size:14px}
      .card{background:white;border:1px solid #e4e6e0;border-radius:17px;padding:21px;margin-bottom:17px}
      h2{font-size:17px;margin:0 0 15px}.fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
      label{display:block;font-size:11px;font-weight:800;color:#59655e;margin-bottom:7px}
      input,select,textarea{width:100%;border:1px solid #d9ded8;border-radius:10px;padding:12px;font:inherit;color:#17201d;background:white}
      textarea{min-height:240px;resize:vertical;font-size:13px;line-height:1.5}
      .hint{font-size:12px;color:#7b857e;line-height:1.5;margin-top:7px}
      button{border:0;border-radius:10px;padding:12px 16px;font-weight:800;cursor:pointer;background:#d2f078;color:#173b30}
      button.alt{background:#edf1ec;color:#294b3e}.actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:15px}
      .error{color:#a33b31;font-size:13px;margin-top:10px}.tabs{display:flex;gap:7px;overflow:auto;padding:8px 0 14px}
      .tab{background:white;border:1px solid #dce2da;color:#526158;border-radius:30px;white-space:nowrap;font-size:12px}
      .tab.on{background:#173b30;color:white}.puzzle{display:none;border-top:1px solid #e8ebe5;padding:18px 0}
      .puzzle.selected{display:block}.puzzle h3{margin:0 0 4px}.meta{font-size:12px;color:#7c877f;margin-bottom:14px}
      .boardwrap{overflow:auto;padding:4px 0 15px}.board{display:grid;gap:2px;width:max-content;margin:auto;background:#253d32;padding:3px}
      .cell{width:clamp(19px,4vw,27px);height:clamp(19px,4vw,27px);background:white;position:relative;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800}
      .black{background:#253d32}.num{position:absolute;top:1px;left:2px;font-size:7px;color:#60746a}
      .clues{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.clues h4{font-size:11px;letter-spacing:.12em;color:#567064;text-transform:uppercase}
      .clue{display:flex;gap:8px;font-size:12px;line-height:1.5;margin:7px 0}.clue b{min-width:18px}.answer{color:#8a5b1c;font-weight:800}
      .foot{text-align:center;color:#8b948d;font-size:11px;margin-top:22px}
      @media(max-width:620px){.fields,.clues{grid-template-columns:1fr}.card{padding:16px}.hero{padding:23px}}
      @media print{@page{size:A4;margin:14mm}body{background:white!important}.no-print{display:none!important}.cw{padding:0}.hero{background:white!important;color:#111;padding:0 0 14px}.hero p,.kicker{color:#444}.card{border:0;padding:0;box-shadow:none}.puzzle{display:block!important;break-after:page;page-break-after:always}.puzzle:last-child{break-after:auto;page-break-after:auto}.cell{width:23px;height:23px}}
    `}</style>
    <div className="wrap">
      <header className="top no-print"><div className="brand">LIAOS · CREATIVE TOOLS</div><a href="/">← Kembali ke NRI</a></header>
      <section className="hero"><div className="kicker">PUZZLE BOOK STUDIO</div><h1>Crossword Generator.</h1><p>Ubah bank kata dan petunjuk menjadi teka-teki silang. Buat beberapa variasi sekaligus, susun halaman, lalu cetak atau simpan sebagai PDF.</p></section>
      <section className="card no-print"><h2>01 · Atur buku teka-teki</h2><div className="fields">
        <div><label>TOPIK / JUDUL BUKU</label><input value={title} onChange={e=>setTitle(e.target.value)}/></div>
        <div><label>TINGKAT KESULITAN</label><select value={level} onChange={e=>setLevel(e.target.value)}><option>Mudah</option><option>Sedang</option><option>Sulit</option></select></div>
        <div><label>JUMLAH PUZZLE (1–20)</label><input type="number" min="1" max="20" value={quantity} onChange={e=>setQuantity(Math.max(1,Math.min(20,Number(e.target.value)||1)))}/></div>
        <div><label>JUMLAH KATA VALID</label><input value={entries.length+" kata"} readOnly/></div>
      </div></section>
      <section className="card no-print"><h2>02 · Bank kata dan petunjuk</h2><label>FORMAT: JAWABAN | PETUNJUK (SATU PASANG PER BARIS)</label>
        <textarea value={raw} onChange={e=>setRaw(e.target.value)} spellCheck="false"/>
        <div className="hint">Jawaban menggunakan huruf A–Z tanpa spasi. Petunjuk boleh berupa kalimat. Minimal 3 pasangan valid. Contoh: PLANET | Benda langit yang mengorbit bintang.</div>
        <div className="actions"><button onClick={generate}>Generate {quantity} Puzzle</button><button className="alt" onClick={()=>{setRaw(SAMPLE.join("\n"));setPuzzles([]);setError("")}}>Pulihkan contoh</button></div>{error&&<div className="error">{error}</div>}
      </section>
      {puzzles.length>0&&<section className="card">
        <div className="no-print" style={{display:"flex",justifyContent:"space-between",gap:10,flexWrap:"wrap"}}><div><h2>03 · Hasil puzzle book</h2><div className="hint">{title} · {level} · {puzzles.length} puzzle</div></div><div className="actions" style={{margin:0}}><button className="alt" onClick={()=>setAnswers(!answers)}>{answers?"Sembunyikan jawaban":"Tampilkan jawaban"}</button><button onClick={()=>window.print()}>Cetak / Simpan PDF</button></div></div>
        <nav className="tabs no-print">{puzzles.map((p,i)=><button key={i} className={"tab "+(active===i?"on":"")} onClick={()=>setActive(i)}>Puzzle {String(i+1).padStart(2,"0")}</button>)}</nav>
        {puzzles.map((p,i)=><article key={i} className={"puzzle "+(active===i?"selected":"")}><h3>{title} · {String(i+1).padStart(2,"0")}</h3><div className="meta">{level} · {p.placed} kata tersusun dari {p.total} · lebar {p.width} kotak</div>
          <div className="boardwrap"><div className="board" style={{gridTemplateColumns:`repeat(${p.width},auto)`}}>{p.grid.flatMap((row,ri)=>row.map((cell,ci)=><div key={ri+"-"+ci} className={"cell "+(!cell?"black":"")}>{cell?.number&&<span className="num">{cell.number}</span>}{cell&&answers?cell.letter:""}</div>))}</div></div>
          <div className="clues">{["across","down"].map(dir=><div key={dir}><h4>{dir==="across"?"Mendatar":"Menurun"}</h4>{p.clues[dir].map(c=><div className="clue" key={c.number}><b>{c.number}.</b><span>{c.clue}{answers&&<span className="answer"> · {c.answer}</span>}</span></div>)}</div>)}</div>
        </article>)}
        <div className="foot">Dibuat dengan Crossword Generator · yuliahartati.com/crossword</div>
      </section>}
      <div className="foot no-print">LiaOS Creative Tools · MVP 0.1</div>
    </div>
  </main>;
}
