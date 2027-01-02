/* Palavra: ekran, ses ve bağlantı. Kurallar kural.js'te, 3D sahne sahne.min.js'te (kaynağı kaynak/ klasöründe). */
const $ = id => document.getElementById(id), KAR = Sahne.KARAKTER;
function el(t, cls, txt) { const e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e }
function dugme(txt, cls, fn) { const b = el("button", cls, txt); b.type = "button"; b.onclick = fn; return b }
const yerel = { al(k) { try { return localStorage.getItem(k) } catch { return null } }, yaz(k, v) { try { localStorage.setItem(k, v) } catch { } } };
const buyuk = s => s[0].toLocaleUpperCase("tr") + s.slice(1);

/* ================= Ses: hepsi burada üretiliyor ================= */
let ctx = null, sesAcik = yerel.al("palavraSes") !== "0", cikisN = null, gurultu = null;
function sesHazir() { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C(); cikisN = ctx.createGain(); cikisN.gain.value = .5; cikisN.connect(ctx.destination); gurultu = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = gurultu.getChannelData(0); for (let i = 0; i < d.length; i++)d[i] = Math.random() * 2 - 1 } if (ctx.state === "suspended") ctx.resume() }
["pointerdown", "keydown"].forEach(o => addEventListener(o, sesHazir, { passive: true }));
function nota(f, b, sn, tip = "sine", g = .3, f2) { const t = ctx.currentTime + b, o = ctx.createOscillator(), k = ctx.createGain(); o.type = tip; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + sn); k.gain.setValueAtTime(.0001, t); k.gain.linearRampToValueAtTime(g, t + .012); k.gain.exponentialRampToValueAtTime(.0001, t + sn); o.connect(k).connect(cikisN); o.start(t); o.stop(t + sn + .05) }
function his(b, sn, f, g = .3, f2, q = 1) { const t = ctx.currentTime + b, o = ctx.createBufferSource(), s = ctx.createBiquadFilter(), k = ctx.createGain(); o.buffer = gurultu; s.type = "bandpass"; s.Q.value = q; s.frequency.setValueAtTime(f, t); if (f2) s.frequency.exponentialRampToValueAtTime(f2, t + sn); k.gain.setValueAtTime(g, t); k.gain.exponentialRampToValueAtTime(.0001, t + sn); o.connect(s).connect(k).connect(cikisN); o.start(t, Math.random()); o.stop(t + sn + .05) }
const SES = {
  kart: () => his(0, .11, 2600, .5, 900), dagit: () => [0, .09, .18, .27, .36].forEach(b => his(b, .09, 2800, .35, 1100)), sec: () => nota(520, 0, .07, "triangle", .16),
  kalk: () => { nota(70, 0, 1.3, "sawtooth", .08, 130); his(0, 1.2, 240, .2, 500) }, top: () => his(0, 5, 900, .16, 380, 3), tik: h => { nota(1500 - h * 500, 0, .035, "square", .05 + h * .07); his(0, .03, 3200, .25) },
  oh: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * .09, .35, "triangle", .22)), kirmizi: () => nota(300, 0, .3, "sawtooth", .07, 150), yandi: () => { [0, .28, .56].forEach(b => nota(185, b, .24, "sawtooth", .17, 160)) },
  kapak: () => { his(0, .3, 420, .7, 140); nota(120, .3, .25, "square", .15, 60) }, dusus: () => nota(1250, 0, 1.5, "sine", .2, 170), gum: () => { nota(75, 0, .5, "sine", .6, 34); his(0, .4, 170, .8, 60) },
  iyi: () => nota(880, 0, .18, "triangle", .2), kotu: () => nota(170, 0, .26, "sawtooth", .15, 120), yalanci: () => { nota(330, 0, .16, "sawtooth", .14); nota(233, .15, .36, "sawtooth", .17, 200) }, sira: () => { nota(660, 0, .12, "triangle", .18); nota(880, .1, .2, "triangle", .18) },
  kazan: () => [523, 523, 523, 698, 880, 784, 1047].forEach((f, i) => nota(f, [0, .13, .26, .4, .56, .72, .88][i], i > 5 ? .9 : .2, "square", .1)),
  surat: ad => ({ islik: () => { nota(1050, 0, .22, "sine", .14, 1500); nota(1500, .24, .3, "sine", .14, 1100) }, sirit: () => [0, .1, .2].forEach((b, i) => nota(420 + i * 50, b, .09, "triangle", .16)), ter: () => nota(900, 0, .3, "sine", .1, 420), kiz: () => nota(120, 0, .4, "sawtooth", .12, 90), sok: () => nota(420, 0, .25, "triangle", .18, 950), goz: () => nota(1250, 0, .12, "sine", .13, 1700) })[ad]?.() };
const ses = (ad, x) => { if (sesAcik && ctx?.state === "running" && !document.hidden) SES[ad]?.(x) };

/* ================= Oda sahibi ================= */
let S = null, K = null, V = null, sureBitis = 0;
const BEN = { open: true, send(m) { alindi(structuredClone(m)) }, close() { } };
const benim = () => S?.oy.find(p => p.kimlik === "ev"), rast = a => a[Math.floor(Math.random() * a.length)];
const bosTur = () => rast(KAR.map((_, i) => i).filter(i => !S.oy.some(x => x.tur === i)));
const adBul = (kok, haric) => { let ad = kok, i = 2; while (S.oy.some(x => x !== haric && x.ad === ad)) ad = `${kok} ${i++}`; return ad };
const botYap = () => { const tur = bosTur(); return { ...Kural.bosOyuncu(), ad: adBul(KAR[tur].ad), bot: true, kimlik: null, tur } };
function gorunum(p) {
  const b = S.oy.indexOf(p), oy = S.faz !== "lobi", t = S.itiraz;
  return { faz: S.faz, kod: S.kod, evSahibi: p.kimlik === "ev", ben: b, kisa: S.kisa, kalan: S.bitis ? Math.max(0, S.bitis - Date.now()) : 0,
    kisi: S.oy.map(x => ({ ad: x.ad, tur: x.tur, bot: !!x.bot, var: !!x.bot || !!x.conn, can: x.can, donus: x.donus, donecek: x.donecek, n: x.el.length, kir: x.kir, seri: x.seri, kupa: x.kupa })),
    ...(oy ? { turNo: S.turNo, masa: S.masa, sira: S.sira, sonNo: S.sonNo, yigin: S.yigin, kazanan: S.kazanan, el: p.el, son: S.son && { k: S.son.k, n: S.son.kart.length }, zorunlu: S.faz === "oyna" && S.sira === b && Kural.zorunlu(S, b), tanik: S.faz === "tanik" && Kural.tanikMi(S, b), itiraz: t && { k: t.k, h: t.h, benim: t.oy[b] ?? null }, acilan: S.acilan && { ...S.acilan, kart: S.acilan.kart.map(x => [Kural.tip(x), Kural.uyar(x, S.masa)]) }, cark: S.cark } : {}) };
}
function hepsine() { S.oy.forEach(p => yolla(p.conn, { t: "gor", v: gorunum(p) })); sakla(); window.Masalar?.oda({ ad: benim().ad, n: S.oy.filter(p => !p.bot).length, cok: 4, oyunda: S.faz !== "lobi" }, () => { const v = gorunum(benim()); v.evSahibi = false; v.izleyici = true; return { t: "gor", v } }, true) }
function suratYay(k, e) { S.oy.forEach(p => yolla(p.conn, { t: "surat", k, e })); window.Masalar?.yansit({ t: "surat", k, e }) }
const SURATLAR = ["sirit", "ter", "islik", "goz", "sok", "kiz"];
function komut(p, m) {
  const i = S.oy.indexOf(p);
  if (m.t === "surat") { if (SURATLAR.includes(m.e) && Date.now() - (p.suratZ || 0) > 900) { p.suratZ = Date.now(); suratYay(i, m.e) } return }
  if (S.faz === "lobi") { if (m.t === "tur" && KAR[m.no] && !S.oy.some(x => x !== p && !x.bot && x.tur === m.no)) { const o = S.oy.find(x => x.tur === m.no && x !== p); if (o) { o.tur = p.tur; o.ad = adBul(KAR[o.tur].ad, o) } p.tur = m.no; hepsine() } return }
  if (!Object.hasOwn(Kural.HAMLE, m.t)) return; const h = Kural.HAMLE[m.t](S, p, i, m); if (h) yolla(p.conn, { t: "uyari", m: h }); else hepsine();
}
setInterval(() => {
  if (S && S.faz !== "lobi") {
    if (Kural.botTanik(S)) hepsine();
    if (S.bitis && Date.now() >= S.bitis) { const i = S.faz === "oyna" ? S.sira : -1; Kural.ilerle(S); hepsine(); const p = S.oy[i]; if (p?.surat) { suratYay(i, p.surat); p.surat = null } if (S.faz === "tanik") { const h = S.oy[S.itiraz.h]; if (h.bot && Math.random() < .6) suratYay(S.itiraz.h, rast(["ter", "kiz", "sok", "islik"])) } }
  }
  sureYaz();
}, 200);

/* ================= Bağlantı ================= */
const ONEK = "palavra-oyun-";
const depo = { al(k) { try { return JSON.parse(sessionStorage.getItem(k)) } catch { return null } }, yaz(k, v) { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v) } catch { } } };
const kodUret = (n = 5) => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => "ABCDEFGHKLMNPRSTUVYZ23456789"[x % 28]).join("");
const yolla = (c, m) => { try { if (c && c.open) c.send(m) } catch { } };
const uyanik = () => navigator.wakeLock?.request("screen").catch(() => { });
const peerAyar = () => window.PEER_AYAR || {};
let girisHata = "", odaDurum = "";
function sakla() { depo.yaz("palavraOda", S && JSON.stringify(S, (k, v) => k === "conn" || k === "gor" ? undefined : v)) }
function odaAc(ad) { S = { kod: kodUret(), faz: "lobi", kisa: false, oy: [] }; S.oy.push({ ...botYap(), ad, bot: false, kimlik: "ev" }); while (S.oy.length < 4) S.oy.push(botYap()); odaBaslat() }
function odaBaslat() { const b = benim(); b.conn = BEN; b.gor = Infinity; hakemPeer(); hepsine(); uyanik() }
function hakemPeer() {
  const s = S, p = new Peer(ONEK + s.kod, peerAyar()); hakemPeer.p = p; odaDurum = "Oda açılıyor…";
  p.on("open", () => { if (S === s) { odaDurum = ""; hepsine() } });
  p.on("connection", c => { c.on("data", m => { if (S === s && m) gelen(c, m) }); c.on("close", () => { if (S !== s) return; const q = s.oy.find(x => x.conn === c); if (q) { q.conn = null; hepsine() } }) });
  const onar = () => setTimeout(() => { if (S !== s || hakemPeer.p !== p) return; if (p.destroyed) hakemPeer(); else if (p.disconnected) p.reconnect() }, 3000);
  p.on("disconnected", onar); p.on("error", e => { if (e.type !== "peer-unavailable") onar() });
}
function gelen(c, m) {
  if (m.t === "kat") {
    const kimlik = String(m.kimlik || "").slice(0, 40); if (!kimlik || kimlik === "ev") return; let p = S.oy.find(x => x.kimlik === kimlik);
    if (!p) { p = S.oy.find(x => x.bot && x.can) || S.oy.find(x => x.bot); if (!p) return yolla(c, { t: "at", neden: "Bu masa dolu." }); Object.assign(p, { ad: adBul(String(m.ad || "").trim().slice(0, 10) || "Oyuncu", p), kimlik, bot: false }); if (S.faz === "oyna" && S.oy[S.sira] === p) S.bitis = Date.now() + Kural.SURE * 1000 } // bilgisayarın yerine oturur
    const e = p.conn; p.conn = c; p.gor = Date.now(); if (e && e !== c) e.close(); return hepsine();
  }
  const p = S.oy.find(x => x.conn === c); if (!p) return; p.gor = Date.now(); if (m.t === "p") return yolla(c, { t: "p" }); if (m.t === "cik") return cikan(p); komut(p, m);
}
function cikan(p) { const c = p.conn; p.conn = null; setTimeout(() => c?.close(), 300); Object.assign(p, { bot: true, kimlik: null, ad: adBul(KAR[p.tur].ad, p) }); if (S.faz === "oyna" && S.oy[S.sira] === p) S.bitis = Date.now() + 1500; hepsine() }
function cikis() {
  if (S) { if (confirm("Masayı sen kurdun. Çıkarsan oda herkes için kapanır. Çıkılsın mı?")) odaKapat(); return }
  if (!K || !confirm("Oyundan çıkmak istiyor musun?")) return; const k = K; yolla(k.conn, { t: "cik" }); K = null; setTimeout(() => k.peer?.destroy(), 400); $("bag").hidden = true; girisHata = ""; giris();
}
function gonder(m) { S ? komut(benim(), m) : yolla(K?.conn, m) }
function katil(kod, ad) { let kimlik = depo.al("palavraKimlik"); if (!kimlik) { kimlik = kodUret(20); depo.yaz("palavraKimlik", JSON.stringify(kimlik)) } K = { kod, ad, kimlik }; girisHata = ""; $("menu").replaceChildren(el("h2", "", "Masaya bağlanılıyor…"), el("p", "soluk", `Oda kodu: ${kod}`), dugme("Vazgeç", "tam", () => ayril())); baglan(); uyanik() }
function baglan() {
  const k = K; k.peer?.destroy(); k.conn = null; k.son = Date.now(); $("bag").hidden = !k.girdi; const p = k.peer = new Peer(peerAyar()), bu = () => K === k && k.peer === p;
  p.on("open", () => { if (!bu() || k.conn) return; const c = k.conn = p.connect(ONEK + k.kod, { reliable: true }); c.on("open", () => { k.son = Date.now(); yolla(c, { t: "kat", ad: k.ad, kimlik: k.kimlik }) }); c.on("data", m => { if (!bu() || !m) return; k.son = Date.now(); $("bag").hidden = true; if (m.t === "gor") k.girdi = true; if (m.t === "at") ayril(m.neden); else alindi(m) }); c.on("close", () => { if (bu()) k.son = 0 }) });
  p.on("error", e => { if (bu() && e.type === "peer-unavailable" && !k.girdi) ayril("Bu kodla açık bir masa yok. Kodu kontrol et.") });
}
function ayril(neden) { const p = K?.peer; K = null; p?.destroy(); $("bag").hidden = true; girisHata = neden || ""; giris() }
function odaKapat() { S.oy.forEach(p => yolla(p.conn, { t: "at", neden: "Oda sahibi masayı kapattı." })); const p = hakemPeer.p; hakemPeer.p = null; S = null; depo.yaz("palavraOda", null); setTimeout(() => p?.destroy(), 500); giris() }
setInterval(() => {
  if (K) { if (Date.now() - K.son > 12000) baglan(); else yolla(K.conn, { t: "p" }) }
  if (S) { let d = false; for (const p of S.oy) if (p.conn && Date.now() - p.gor > 15000) { p.conn.close(); p.conn = null; d = true } if (d) hepsine() }
}, 3000);
document.addEventListener("visibilitychange", () => { if (!document.hidden && (S || K)) uyanik() });
function alindi(m) { if (m.t === "gor") goster(m.v); else if (m.t === "uyari") uyar(m.m); else if (m.t === "surat" && V) Sahne.suratGoster((m.k - V.ben + 4) % 4, m.e) }

/* ================= Ekran ================= */
const secili = new Set(); let zaman = [];
const sonra = (sn, fn) => zaman.push(setTimeout(fn, sn * 1000));
function uyar(y) { const u = $("uyari"); u.textContent = y; u.hidden = false; clearTimeout(u._z); u._z = setTimeout(() => u.hidden = true, 2600) }
function damga(y, renk, alt, sn = 2.2) { const d = $("damga"); d.hidden = true; void d.offsetWidth; d.replaceChildren(y, ...(alt ? [el("small", "", alt)] : [])); d.style.setProperty("--dr", renk); d.hidden = false; sonra(sn, () => d.hidden = true) }
const kisaEkran = matchMedia("(orientation:landscape) and (max-height:520px)");
const pasta = kir => `conic-gradient(from 90deg,${kir.map((k, i) => `${k ? "#e23b49" : "#3c8f80"} ${i * 60}deg ${i * 60 + 60}deg`).join()})`;
const kacKir = p => p.kir.filter(Boolean).length;
const etk = Array.from({ length: 4 }, () => { const d = el("div", "etk"), k = el("div"); d.append(k); d.hidden = true; $("etk").append(d); return d });
/* Etiketler kafanın üstünde durur, sahne her karede yerini söyler */
function etiketYeri(r, y) { const e = etk[r]; if (!y || !V || !y.g || y.cekim === "kart" || y.cekim === "delik" || (y.cekim === "cark" && r !== y.rel) || (y.cekim === "ev" && r === 0)) { if (!e.hidden) e.hidden = true; return } if (e.hidden) e.hidden = false; const g = (e.g ||= 60); e.style.transform = `translate(${Math.round(Math.min(innerWidth - g - 6, Math.max(g + 6, y.x)))}px,${Math.round(Math.max(e.h || 100, y.y))}px)` }
function etiketCiz(v) {
  v.kisi.forEach((p, i) => {
    const r = (i - v.ben + 4) % 4, e = etk[r], k = e.firstChild, lobi = v.faz === "lobi", ic = [];
    let b = null; if (v.faz === "oyna" && v.son?.k === i) b = `${v.son.n} ${Kural.ADLAR[v.masa]}`; else if (v.faz === "tanik") b = v.itiraz.k === i ? "Yalancı!" : v.itiraz.h === i ? `${v.son.n} ${Kural.ADLAR[v.masa]}` : null;
    const im = JSON.stringify([p.ad, p.n, p.kir, p.can, p.donus, p.var, b, v.sonNo, v.turNo, lobi, v.faz === "ac", ["cark", "son"].includes(v.faz)]); e.className = "etk" + (v.faz === "oyna" && v.sira === i ? " sirasi" : "") + (!lobi && !p.can ? " hay" : ""); if (e.im === im) return; e.im = im;
    if (b) ic.push(el("div", "balon" + (b === "Yalancı!" ? " bagir" : ""), b));
    const n = el("div", "isim" + (lobi || !p.can ? " yalin" : "")); if (!lobi && p.can) { const c = el("i", "cember"); c.style.setProperty("--k", pasta(v.faz === "ac" && e.kir ? e.kir : p.kir)); if (v.faz !== "ac") e.kir = p.kir; n.append(c) } n.append(el("span", "", p.ad + (lobi && i === v.ben ? " (sen)" : !p.var ? " (koptu)" : ""))); if (!lobi && p.can && !["cark", "son"].includes(v.faz)) { const a = el("i", "adet", p.n); a.style.fontStyle = "normal"; a.setAttribute("aria-label", `elinde ${p.n} kart`); n.append(a) } if (!lobi && !p.can && p.donus) return k.replaceChildren(); ic.push(n); k.replaceChildren(...ic); e.hidden = false; e.g = k.offsetWidth / 2; e.h = k.offsetHeight + (kisaEkran.matches ? 6 : 72);
  });
}
function goster(v) {
  const o = V?.kod === v.kod ? V : null; V = v; sureBitis = Date.now() + v.kalan; const lobi = v.faz === "lobi"; $("masa").hidden = lobi; $("menu").hidden = !lobi && v.faz !== "son" || false;
  if (!o || o.faz !== v.faz) { zaman.forEach(clearTimeout); zaman = []; $("damga").hidden = true }
  Sahne.guncelle(v); etiketCiz(v); if (lobi) { lobiCiz(v); return yerlesim() }
  hud(v, o); yerlesim();
}
/* Panelin kapladığı yeri sahneye bildir, kamera ona göre ortalar */
function yerlesim() { const m = $("menu"), yan = matchMedia("(min-width:900px),(orientation:landscape) and (max-height:520px)").matches, sol = !m.hidden && yan ? Math.round(Math.min(460, innerWidth * .44)) : 0; document.documentElement.style.setProperty("--sol", sol + "px"); const alt = $("alt").offsetHeight; if (alt) document.documentElement.style.setProperty("--alt", alt + "px"); Sahne.altBosluk(!m.hidden ? (yan ? 0 : m.offsetHeight) : alt, sol, kisaEkran.matches ? 4 : innerWidth < 900 ? 64 : 76) }
addEventListener("resize", () => requestAnimationFrame(yerlesim));
function elCiz(v) {
  const bs = v.faz === "oyna" && v.sira === v.ben && !v.zorunlu;[...secili].forEach(x => { if (!v.el.includes(x)) secili.delete(x) });
  const s = [...v.el].sort((a, b) => Kural.uyar(b, v.masa) - Kural.uyar(a, v.masa) || a - b);
  $("el").replaceChildren(...s.map(x => { const t = Kural.tip(x), u = Kural.uyar(x, v.masa), b = dugme("", "kt" + (secili.has(x) ? " sec" : "") + (u ? " uy" : ""), () => { if (secili.has(x)) secili.delete(x); else if (secili.size > 2) return uyar("En fazla 3 kart atabilirsin."); else secili.add(x); ses("sec"); elCiz(V); dugCiz(V) }); b.style.backgroundImage = `url(${Sahne.kartUrl[t]})`; b.disabled = !["oyna", "yeni", "tanik"].includes(v.faz) || v.zorunlu; b.setAttribute("aria-label", buyuk(Kural.ADLAR[t]) + (u ? ", masaya uyuyor" : "")); b.setAttribute("aria-pressed", secili.has(x)); return b }));
}
function dugCiz(v) {
  const d = $("dug"), ben = v.kisi[v.ben], ad = Kural.ADLAR[v.masa], b = [];
  if (v.faz === "oyna" && ben.can) { const s = v.sira === v.ben, y = dugme("Yalancı!", "kir", () => gonder({ t: "yalanci" })); y.disabled = !s || !v.son; const a = dugme(secili.size ? `${secili.size} ${ad} at` : "Kart seç", "ana", () => { const k = [...secili]; secili.clear(); gonder({ t: "at", k }) }); a.disabled = !s || !secili.size || v.zorunlu; b.push(y, a) }
  else if (v.tanik && v.itiraz.benim == null) b.push(dugme("Doğru söylüyor", "pet", () => gonder({ t: "oy", yalan: false })), dugme("Yalan atıyor", "kir", () => gonder({ t: "oy", yalan: true })));
  else if (v.faz === "cark" && v.cark.k === v.ben && v.cark.dilim == null) b.push(dugme("Çarkı çevir", "ana", () => gonder({ t: "cevir" })));
  d.replaceChildren(...b); d.style.visibility = b.length ? "" : "hidden";
}
function hud(v, o) {
  const ben = v.kisi[v.ben], ad = i => v.kisi[i].ad, kart = Kural.ADLAR[v.masa], yeniFaz = !o || o.faz !== v.faz, son = v.faz === "son";
  $("barKod").textContent = v.kod; $("masaK").classList.toggle("bos", son); $("kosKart").src = Sahne.kartUrl[v.masa]; $("kosAd").textContent = buyuk(kart); $("kosTop").textContent = `Toplam ${v.yigin + v.kisi.reduce((t, p) => t + p.n, 0)} kart`; $("kosSay").textContent = `Oynanan ${v.yigin}`;
  $("alt").hidden = son; $("menu").hidden = !son; $("el").hidden = v.faz === "cark" || !ben.can; if (v.turNo !== o?.turNo) secili.clear(); elCiz(v); dugCiz(v);
  const hay = !ben.can && !son ? ben.donecek ? " Sonraki turda geri dönüyorsun!" : ben.donus ? "" : ` Üst üste 3 kez doğru bilirsen dönersin (${ben.seri}/3).` : "";
  let y = "";
  if (v.faz === "yeni") y = `Yeni tur. Herkes ${kart} attığını söyleyecek.`;
  if (v.faz === "oyna") y = v.sira !== v.ben ? `Sıra: ${ad(v.sira)}.${hay}` : v.zorunlu ? "Senden başka kartı olan kalmadı, yalancı demek zorundasın." : !v.son ? `Sıra sende. 1–3 kart seç, hepsi ${kart} gibi at.` : `${ad(v.son.k)} ${v.son.n} ${kart} dedi. İnandıysan kart at, inanmadıysan yalancı de.`;
  if (v.faz === "tanik") y = v.tanik ? v.itiraz.benim == null ? `Tanıksın: ${ad(v.itiraz.h)} gerçekten ${v.son.n} ${kart} mı attı?${ben.can ? ` Üst üste 2 bilirsen bir kırmızın silinir (${ben.seri}/2).` : hay}` : "Kararın gizli. Kartlar açılıyor…" : v.itiraz.h === v.ben ? `${ad(v.itiraz.k)} sana yalancı dedi! Tanıklar karar veriyor.` : `${ad(v.itiraz.h)} için yalancı ${v.itiraz.k === v.ben ? "dedin" : "dendi"}. Tanıklar karar veriyor.`;
  if (v.faz === "cark") y = v.cark.dilim != null ? "Top kırmızıya düşerse kapak açılır…" : v.cark.k === v.ben ? `Çark sende. 6 dilimin ${kacKir(ben)} tanesi kırmızı.` : `${ad(v.cark.k)} çarkı çeviriyor. 6 dilimin ${kacKir(v.kisi[v.cark.k])} tanesi kırmızı.`;
  if (v.faz === "ac") y = "Kartlar açılıyor…"; if (v.faz !== "ac" || yeniFaz) $("yazi").textContent = y;
  if (yeniFaz && v.faz === "ac") {
    const a = v.acilan; sonra(1.75 + a.kart.length * .42, () => {
      damga(a.yalan ? "Palavra!" : "Doğruymuş!", a.yalan ? "#c22a37" : "#1c7a73", `${ad(a.yanan)} çarkı çevirecek`, 2.6); ses(a.yalan ? "yalanci" : "oh"); const o = a.odul.map(x => x.tip === "dilim" ? `${ad(x.k)} iki kez üst üste bildi, bir kırmızısı silindi.` : `${ad(x.k)} hayaletlikten geri dönüyor!`); $("yazi").textContent = o.length ? o.join(" ") : a.bilen.length ? `Doğru bilen tanık: ${a.bilen.map(ad).join(", ")}` : "Tanıkların hiçbiri bilemedi." });
  }
  if (v.cark?.dilim != null && o?.cark?.dilim == null && v.faz === "cark") { const c = v.cark, ben_ = c.k === v.ben; sonra(5.5, () => { c.yandi ? damga("Yandı!", "#c22a37", ben_ ? "Kapak açılıyor" : `${ad(c.k)} düşüyor`, 2.3) : damga("Kurtuldu!", "#1c7a73", "Topun durduğu dilim artık kırmızı", 2.1); $("yazi").textContent = "" }) }
  $("bKam").hidden = ["yeni", "ac", "cark", "son"].includes(v.faz); if (yeniFaz && v.faz === "yeni") damga(`${buyuk(kart)} masası`, "#7c2f5b", null, 2.4);
  if (yeniFaz && v.faz === "tanik") ses("yalanci"); if (v.faz === "oyna" && v.sira === v.ben && (yeniFaz || o.sira !== v.sira)) { ses("sira"); navigator.vibrate?.(60) }
  const cb = $("cemberim"); cb.hidden = !ben.can; if (v.faz !== "ac") { cb.style.setProperty("--k", pasta(ben.kir)); cb.title = `Çarkında ${kacKir(ben)} kırmızı dilim var`; cb.setAttribute("aria-label", cb.title) }
  $("surat").hidden = son; if (son) sonCiz(v);
}
function sureYaz() { if (!V || V.faz === "lobi") return; const s = $("sure"), k = Math.max(0, Math.ceil((sureBitis - Date.now()) / 1000)), g = (V.faz === "oyna" && !V.kisi[V.sira].bot) || V.faz === "tanik" || (V.faz === "cark" && V.cark.dilim == null && V.cark.k === V.ben); s.hidden = !g; s.textContent = k; s.classList.toggle("az", k <= (V.faz === "oyna" ? 8 : 3)) }
const YZ = { sirit: '<path d="M9 12q2-3 4 0M19 12q2-3 4 0" /><path d="M8 18h16q-1 8-8 8t-8-8z" fill="#fff6e2"/>', ter: '<path d="M10 13v1M21 13v1M11 23q5-4 10 0"/><path d="M26 6q4 6 0 8-4-2 0-8z" fill="#8fdcff" stroke="#3a7fa0"/>', islik: '<path d="M10 13v1M21 13v1"/><circle cx="16" cy="22" r="2.500"/><path d="M26 14V5l4 2" stroke="#ffe08a"/><circle cx="25" cy="14" r="1.600" fill="#ffe08a" stroke="#ffe08a"/>', goz: '<path d="M10 13v1M18 13h5M10 20q6 6 12 0"/>', sok: '<circle cx="10" cy="13" r="2.200"/><circle cx="21" cy="13" r="2.200"/><ellipse cx="16" cy="23" rx="2.500" ry="3.500" fill="#2a1606"/>', kiz: '<path d="M7 10l6 3M25 10l-6 3M11 15v1M20 15v1M11 25q5-5 10 0"/>' }, YA = { sirit: "Sırıt", ter: "Terle", islik: "Islık çal", goz: "Göz kırp", sok: "Şaşır", kiz: "Kız" };
$("surat").append(...SURATLAR.map(s => { const b = dugme("", "", () => gonder({ t: "surat", e: s })); b.innerHTML = `<svg viewBox="0 0 32 32" fill="none" stroke="#2a1606" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="16" cy="17" r="14" fill="${s === "kiz" ? "#e4604f" : "#f0b93a"}" stroke="none"/>${YZ[s]}</svg>`; b.setAttribute("aria-label", YA[s]); b.title = YA[s]; return b }));
function sesDug() { $("bSes").innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" stroke-linejoin="round"/>${sesAcik ? '<path d="M17 9q2 3 0 6M19.500 6.500q4 5.500 0 11" fill="none"/>' : '<path d="M17 9.500l5 5M22 9.500l-5 5"/>'}</svg>`; $("bSes").setAttribute("aria-label", sesAcik ? "Sesi kapat" : "Sesi aç") }
/* Kamera: sahneyi sürükleyerek döndür, iki parmakla ya da tekerlekle yaklaş, düğmeyle hazır açılar */
const ACILAR = [["Normal", { az: 0, eg: null, zm: 1 }], ["Yakın", { az: 0, eg: 18, zm: .72 }], ["Tepeden", { az: 0, eg: 76, zm: 1 }], ["Soldan", { az: -52, eg: 30, zm: 1 }], ["Sağdan", { az: 52, eg: 30, zm: 1 }]];
let aci = 0, bakis = null; const sinir = (x, a, b) => Math.min(b, Math.max(a, x));
function aciYaz() { $("bKam").lastChild.textContent = aci < 0 ? "Serbest" : ACILAR[aci][0]; $("bKam").setAttribute("aria-label", `Kamera açısı: ${$("bKam").lastChild.textContent}. Değiştir`) }
function bakisSakla() { yerel.yaz("palavraKamera", JSON.stringify({ aci, bakis })) }
function serbest(o) { aci = -1; const b = bakis; bakis = Sahne.bak({ az: ((b.az + (o.az || 0) + 540) % 360) - 180, eg: sinir(b.eg + (o.eg || 0), 8, 84), zm: sinir(b.zm * (o.zm || 1), .5, 1.35) }, true); aciYaz() }
$("bKam").onclick = () => { aci = (aci + 1) % ACILAR.length; bakis = Sahne.bak(ACILAR[aci][1]); aciYaz(); bakisSakla() };
{ const p = new Map(), c = $("c"), sahnede = () => V && ["yeni", "oyna", "tanik"].includes(V.faz), ara = () => { const [a, b] = [...p.values()]; return Math.hypot(a.x - b.x, a.y - b.y) }; let kay = 0;
  c.addEventListener("pointerdown", e => { if (!sahnede()) return; c.setPointerCapture(e.pointerId); if (!p.size) kay = 0; p.set(e.pointerId, { x: e.clientX, y: e.clientY }); bakis = Sahne.bak({}) });
  c.addEventListener("pointermove", e => { const q = p.get(e.pointerId); if (!q) return; const dx = e.clientX - q.x, dy = e.clientY - q.y; if (!sahnede()) return p.clear(); if (p.size === 1 && (kay += Math.hypot(dx, dy)) < 7) { q.x = e.clientX; q.y = e.clientY; return } const o = p.size === 2 ? ara() : 0; q.x = e.clientX; q.y = e.clientY; if (p.size === 1) serbest({ az: -dx * .38, eg: dy * .28 }); else if (p.size === 2) { kay = 99; serbest({ zm: o / Math.max(20, ara()) }) } });
  ["pointerup", "pointercancel"].forEach(t => c.addEventListener(t, e => { if (p.delete(e.pointerId) && kay >= 7) bakisSakla() }));
  c.addEventListener("wheel", e => { if (!sahnede()) return; e.preventDefault(); bakis = Sahne.bak({}); serbest({ zm: Math.exp(sinir(e.deltaY, -80, 80) * .0022) }); bakisSakla() }, { passive: false }) }
try { const k = JSON.parse(yerel.al("palavraKamera")); if (k) { aci = ACILAR[k.aci] ? k.aci : k.bakis ? -1 : 0; bakis = Sahne.bak(aci < 0 ? k.bakis : ACILAR[aci][1]) } } catch { } aciYaz();
$("bSes").onclick = () => { sesAcik = !sesAcik; yerel.yaz("palavraSes", sesAcik ? "1" : "0"); sesDug() }; sesDug(); $("barKod").onclick = () => davet(); $("barCik").onclick = cikis;

function sonCiz(v) {
  const k = v.kisi[v.kazanan], b = [el("h2", "", v.kazanan === v.ben ? "Son kalan sensin, kazandın!" : `Son kalan ${k.ad}, oyunu kazandı`)], u = el("ul", "liste");
  [...v.kisi].sort((a, b) => b.kupa - a.kupa).forEach(p => { const l = el("li"); l.append(el("b", "", p.ad), el("span", "soluk", `${p.kupa} galibiyet`)); u.append(l) }); b.push(u);
  if (v.evSahibi) b.push(dugme("Tekrar oyna", "ana tam", () => { Kural.basla(S); hepsine() }), dugme("Lobiye dön", "tam", () => { S.faz = "lobi"; S.bitis = 0; hepsine() })); else b.push(el("p", "", "Oda sahibi yeni oyunu başlatacak."));
  const m = $("menu"); m.replaceChildren(...b); m.hidden = false;
}
function kurallar() {
  const d = el("details"), u = el("ul"); d.append(el("summary", "", "Nasıl oynanır"), u);
  ["Her tur masanın bir kartı olur: papaz, kız ya da as. Sol üst köşede bu kart, o turdaki toplam kart sayısı ve kaçının oynandığı yazar.", "Oyunda kalan herkese 5 kart dağıtılır. Joker her karta uyar.", "Sıran gelince 1–3 kartı kapalı atarsın. Ne atarsan at, hepsinin masanın kartı olduğunu söylemiş olursun.", "Senden sonraki inanırsa o da kart atar, inanmazsa “Yalancı!” der ve kartlar açılır.", "Yalan çıkarsa atan, doğru çıkarsa itiraz eden çarkı çevirir.", "Çarkta 6 dilim var, biri kırmızı. Top kırmızıya düşerse kapak açılır ve düşersin. Kurtulursan topun durduğu dilim de kırmızı olur, yani her seferinde risk artar.", "Yalancı dendiğinde diğerleri tanık olur ve gizlice karar verir. Üst üste 2 kez bilenin bir kırmızı dilimi silinir.", "Düşen hayalet olarak tanıklığa devam eder. Üst üste 3 kez bilirse 3 kırmızı dilimle bir kereliğine döner.", "Alttaki suratlarla karakterine yüz yaptırabilirsin. Numaradan terlemek serbest.", "Kamerayı değiştirmek için sahneyi parmağınla sürükle, iki parmakla yaklaş. Hazır açılar için kamera düğmesine bas.", "Kartı biten o tur kart atmaz. Kartı kalan son kişi yalancı demek zorundadır.", "Son kalan kazanır."].forEach(x => u.append(el("li", "", x))); d.ontoggle = yerlesim; return d;
}
function lobiCiz(v) {
  const m = $("menu"), ac = m.querySelector("details")?.open, y = m.scrollTop, ks = el("div", "kodsat"), kd = el("div"); kd.append(el("div", "soluk", "Oda kodu"), el("div", "kod", v.kod)); ks.append(kd, dugme("Arkadaş çağır", "pet", davet)); const ic = [ks]; if (v.evSahibi && odaDurum) ic.push(el("p", "soluk", odaDurum));
  const g = el("div", "kar"); KAR.forEach((k, n) => { const s = v.kisi.find(p => p.tur === n), b = dugme(k.ad, s === v.kisi[v.ben] ? "sec" : "", () => gonder({ t: "tur", no: n })); b.disabled = !!s && !s.bot && s !== v.kisi[v.ben]; b.title = k.tur; b.setAttribute("aria-label", `${k.ad}, ${k.tur}`); b.setAttribute("aria-pressed", s === v.kisi[v.ben]); g.append(b) }); ic.push(el("p", "soluk", "Karakterini seç"), g);
  const u = el("ul", "liste"); v.kisi.forEach((p, i) => { if (p.bot || i === v.ben) return; const l = el("li"); l.append(el("b", "", p.ad), el("span", "soluk", p.var ? "hazır" : "bağlantısı koptu")); if (v.evSahibi) l.append(dugme("Çıkar", "", () => { const q = S.oy[i], c = q.conn; yolla(c, { t: "at", neden: "Oda sahibi seni çıkardı." }); setTimeout(() => c?.close(), 500); S.oy[i] = { ...botYap(), kupa: 0 }; hepsine() })); u.append(l) }); if (u.childElementCount) ic.push(u);
  if (v.evSahibi) { const s = el("div", "sira"), a = dugme("Normal", v.kisa ? "" : "pet", () => { S.kisa = false; hepsine() }), b = dugme("Kısa", v.kisa ? "pet" : "", () => { S.kisa = true; hepsine() }); a.setAttribute("aria-pressed", !v.kisa); b.setAttribute("aria-pressed", v.kisa); s.append(a, b); ic.push(el("p", "soluk", v.kisa ? "Kısa oyun: çark 2 kırmızıyla başlar" : "Normal oyun: çark 1 kırmızıyla başlar"), s, dugme("Oyunu başlat", "ana tam", () => { Kural.basla(S); hepsine() }), dugme("Masayı kapat", "tam", cikis)) } else ic.push(el("p", "", "Oda sahibi başlatınca oyun açılır."), dugme("Masadan kalk", "tam", cikis));
  const r = kurallar(); r.open = !!ac; ic.push(r); m.replaceChildren(...ic); m.scrollTop = y;
}
function giris() {
  V = null; $("masa").hidden = true; $("damga").hidden = true; zaman.forEach(clearTimeout); etk.forEach(e => { e.hidden = true; e.im = "" }); $("menu").hidden = false; const l = KAR.map((_, i) => i).sort(() => Math.random() - .5).slice(0, 4); Sahne.vitrin(l);
  const kod = new URLSearchParams(location.search).get("oda")?.toUpperCase().slice(0, 5) || "", ad = el("input"), k = el("input"); ad.maxLength = 10; ad.placeholder = "Adın"; ad.setAttribute("aria-label", "Adın"); ad.value = yerel.al("palavraAd") || ""; k.maxLength = 5; k.placeholder = "Oda kodu"; k.setAttribute("aria-label", "Oda kodu"); k.autocapitalize = "characters"; k.value = kod;
  const h = el("p", "hata", girisHata); h.setAttribute("role", "alert"); h.hidden = !girisHata; const de = t => { h.textContent = t; h.hidden = false; yerlesim() };
  const al = () => { const a = ad.value.trim(); if (!a) { de("Önce adını yaz."); ad.focus(); return null } if (!window.Peer) { de("Bağlantı dosyası yüklenmedi, sayfayı yenile."); return null } yerel.yaz("palavraAd", a); return a };
  const gir = () => { const a = al(), c = k.value.trim().toUpperCase(); if (a && c) katil(c, a); else if (a) de("Oda kodunu yaz.") }, kur = dugme("Masa kur", (kod ? "" : "ana ") + "tam", () => { const a = al(); if (a) odaAc(a) }), ks = el("div", "sira"); ks.append(k, dugme("Masaya otur", kod ? "ana" : "", gir)); ks.style.marginTop = "14px";
  const M = window.Masalar, sif = M ? [M.sifre()] : [], acik = M ? [M.kutu({ gir: c => { k.value = c; gir() }, izle: c => katil(c, "Yönetici") })] : [];
  $("menu").replaceChildren(el("h1", "", "Palavra"), el("p", "", "Yalanı yutturursan yaşarsın. Yakalanırsan çark döner."), h, ad, ...(kod ? [ks, ...sif, kur] : [...sif, kur, ...acik, ks]), kurallar()); yerlesim();
}
async function davet() {
  const url = `${location.origin}${location.pathname}?oda=${V.kod}`;
  if (navigator.share) { try { await navigator.share({ title: "Palavra", text: `Palavra masası kurdum, oda kodu ${V.kod}`, url }); return } catch (e) { if (e.name === "AbortError") return } }
  try { await navigator.clipboard.writeText(url); uyar("Davet linki kopyalandı.") } catch { prompt("Linki kopyala:", url) }
}
let acildi = false; try { Sahne.kur($("c"), ses, etiketYeri); acildi = true } catch (e) { console.warn(e); $("menu").replaceChildren(el("h1", "", "Palavra"), el("p", "", "Bu cihazda 3D görüntü açılamadı. Tarayıcıyı güncelleyip ya da başka bir tarayıcıyla tekrar dene.")) }
if (acildi) {
  document.fonts?.load("40px Palavra", "PapazşığİKQA").then(() => { Sahne.fontGeldi(); if (V && V.faz !== "lobi") { elCiz(V); $("kosKart").src = Sahne.kartUrl[V.masa] } }).catch(() => { });
  const eski = new URLSearchParams(location.search).has("oda") || location.search.includes("izle=") ? null : depo.al("palavraOda"); giris(); if (eski?.kod) { S = eski; S.oy.forEach(p => p.conn = null); if (S.bitis) S.bitis = Math.max(S.bitis, Date.now() + 1500); odaBaslat() }
}
