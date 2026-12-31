/* Palavra: oyunun kuralları ve bilgisayar oyuncular. Oda sahibinin cihazında çalışır, ekrana dokunmaz. */
const Kural = (() => {
  const TIPLER = ["K", "Q", "A"], ADLAR = { K: "papaz", Q: "kız", A: "as", J: "joker" };
  const SURE = 35, TANIK = 9; // saniye
  // 0-5 papaz, 6-11 kız, 12-17 as, 18-19 joker
  const tip = id => id > 17 ? "J" : TIPLER[Math.floor(id / 6)];
  const uyar = (id, masa) => tip(id) === "J" || tip(id) === masa;
  const rast = n => Math.floor(Math.random() * n), sec = a => a[rast(a.length)];
  const karis = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rast(i + 1); [a[i], a[j]] = [a[j], a[i]] } return a };
  const kirSay = p => p.kir.filter(Boolean).length;
  const bosOyuncu = () => ({ el: [], can: true, donus: false, donecek: false, kir: [0, 0, 0, 0, 0, 0], seri: 0, kupa: 0 });

  const sure = (S, sn) => { S.bitis = Date.now() + sn * 1000 };
  const bekle = p => p.bot || !p.conn;
  const yasayan = S => S.oy.filter(p => p.can);
  const sonraki = (S, i) => { for (let j = 1; j < 4; j++) { const q = (i + j) % 4; if (S.oy[q].can && S.oy[q].el.length) return q } return i };
  const zorunlu = (S, i) => !!S.son && S.oy.every((p, j) => j === i || !p.can || !p.el.length);

  function basla(S) {
    S.oy.forEach(p => { Object.assign(p, bosOyuncu(), { kupa: p.kupa || 0, kir: karis([1, S.kisa ? 1 : 0, 0, 0, 0, 0]) }) });
    S.turNo = 0; S.sira = rast(4); S.kazanan = null; yeniTur(S);
  }
  function yeniTur(S) {
    S.oy.forEach(p => { if (p.donecek) { p.donecek = false; p.can = true; p.donus = true; p.seri = 0; p.kir = karis([1, 1, 1, 0, 0, 0]) } p.el = [] });
    const d = karis(Array.from({ length: 20 }, (_, i) => i)); yasayan(S).forEach(p => p.el = d.splice(0, 5));
    S.turNo++; S.masa = sec(TIPLER); S.son = S.itiraz = S.acilan = S.cark = null; S.yigin = S.sonNo = 0;
    if (!S.oy[S.sira].can) S.sira = sonraki(S, S.sira);
    S.faz = "yeni"; sure(S, 3.2);
  }
  function siraBasla(S) { S.faz = "oyna"; const p = S.oy[S.sira]; sure(S, bekle(p) ? 1.6 + Math.random() * 2 : SURE) }

  /* Hamleler: başarılıysa null, değilse açıklama döner */
  const HAMLE = {
    at(S, p, i, m) {
      if (S.faz !== "oyna" || S.sira !== i) return "Sıra sende değil.";
      const k = m.k; if (!Array.isArray(k) || !k.length || k.length > 3 || new Set(k).size !== k.length || !k.every(x => p.el.includes(x))) return "1 ile 3 arası kart seç.";
      if (zorunlu(S, i)) return "Kartı kalan son kişisin, yalancı demek zorundasın.";
      p.el = p.el.filter(x => !k.includes(x)); S.son = { k: i, kart: karis(k) }; S.yigin += k.length; S.sonNo++; S.sira = sonraki(S, i); siraBasla(S);
    },
    yalanci(S, p, i) {
      if (S.faz !== "oyna" || S.sira !== i) return "Sıra sende değil."; if (!S.son) return "Daha kimse kart atmadı.";
      S.itiraz = { k: i, h: S.son.k, oy: {} }; S.faz = "tanik"; sure(S, TANIK);
      S.oy.forEach((q, j) => { if (tanikMi(S, j) && bekle(q)) q.oyZaman = Date.now() + 1200 + Math.random() * 3200 });
    },
    oy(S, p, i, m) {
      if (S.faz !== "tanik" || !tanikMi(S, i)) return "Şu an tanık değilsin."; if (S.itiraz.oy[i] != null) return "Kararını verdin.";
      S.itiraz.oy[i] = !!m.yalan; if (S.oy.every((q, j) => !tanikMi(S, j) || S.itiraz.oy[j] != null)) sure(S, .7);
    },
    cevir(S, p, i) { if (S.faz !== "cark" || S.cark.k !== i || S.cark.dilim != null) return "Çark sende değil."; cevir(S) }
  };
  const tanikMi = (S, i) => !!S.itiraz && i !== S.itiraz.k && i !== S.itiraz.h && (S.oy[i].can || !S.oy[i].donus);
  function ac(S) {
    const t = S.itiraz, yalan = S.son.kart.some(x => !uyar(x, S.masa)), yanan = yalan ? t.h : t.k, odul = [], bilen = [];
    S.oy.forEach((p, i) => {
      if (!tanikMi(S, i)) return; if (t.oy[i] !== yalan) { p.seri = 0; return }
      p.seri++; bilen.push(i);
      if (p.can && p.seri >= 2) { p.seri = 0; if (kirSay(p) > 1) { p.kir[sec(p.kir.map((x, j) => x ? j : -1).filter(j => j >= 0))] = 0; odul.push({ k: i, tip: "dilim" }) } }
      else if (!p.can && p.seri >= 3) { p.seri = 0; p.donecek = true; odul.push({ k: i, tip: "donus" }) }
    });
    S.acilan = { kart: S.son.kart, yalan, yanan, bilen, odul }; S.faz = "ac"; sure(S, 5.4 + (odul.length ? 1.4 : 0));
  }
  function carkAc(S) { const k = S.acilan.yanan; S.cark = { k, dilim: null, yandi: null }; S.faz = "cark"; sure(S, bekle(S.oy[k]) ? 2.6 : 9) }
  function cevir(S) { const c = S.cark, d = rast(6); c.dilim = d; c.yandi = !!S.oy[c.k].kir[d]; sure(S, 6.2 + (c.yandi ? 4.6 : 2.4)) }
  function carkBitti(S) {
    const c = S.cark, p = S.oy[c.k]; if (c.yandi) { p.can = false; p.seri = 0; p.el = [] } else p.kir[c.dilim] = 1;
    const kalan = S.oy.filter(q => q.can || q.donecek);
    if (kalan.length < 2) { const i = S.oy.indexOf(kalan[0]); S.kazanan = i; kalan[0].can = true; kalan[0].kupa++; S.faz = "son"; S.bitis = 0; return }
    S.sira = c.k; if (!p.can) for (let j = 1; j < 4; j++) { const q = (c.k + j) % 4; if (S.oy[q].can) { S.sira = q; break } }
    yeniTur(S);
  }

  /* Bilgisayar: eldeki kartlara bakıp son atışın doğru olma ihtimalini hesaplar */
  function dogruluk(S, i) {
    const p = S.oy[i], n = S.son.kart.length, benim = p.can ? p.el.filter(x => uyar(x, S.masa)).length : 0, bilinen = p.can ? p.el.length : 0;
    let kal = 8 - benim, tum = 20 - bilinen, o = 1; for (let j = 0; j < n; j++) o *= Math.max(0, kal - j) / (tum - j);
    const onsel = o ** .55; return Math.min(.97, onsel * (n === 1 ? 1.25 : n === 2 ? 1.05 : .8)); // herkes elinde olanı seçip attığı için ihtimal düz hesaptan yüksek
  }
  function botOyna(S) {
    const i = S.sira, p = S.oy[i], iyi = karis(p.el.filter(x => uyar(x, S.masa))), kotu = karis(p.el.filter(x => !uyar(x, S.masa)));
    if (S.son) { const g = dogruluk(S, i), h = S.oy[S.son.k], esik = .34 + (h.el.length === 0 ? .22 : 0) - (kirSay(p) - 1) * .035 + (Math.random() - .5) * .3; if (zorunlu(S, i) || g < esik) return HAMLE.yalanci(S, p, i) }
    let k; if (iyi.length && Math.random() < .8) { k = iyi.slice(0, 1 + rast(Math.min(3, iyi.length))); if (kotu.length && k.length < 3 && Math.random() < .22) k.push(kotu[0]) }
    else k = (kotu.length ? kotu : iyi).slice(0, Math.random() < .72 ? 1 : 2);
    HAMLE.at(S, p, i, { k });
    p.surat = Math.random() < .5 ? (k.every(x => uyar(x, S.masa)) ? sec(["sirit", "islik", "ter"]) : sec(["ter", "islik", "sirit", "goz"])) : null;
  }
  function botTanik(S, zorla) {
    let d = false; if (S.faz !== "tanik") return d;
    S.oy.forEach((p, i) => { if (bekle(p) && tanikMi(S, i) && S.itiraz.oy[i] == null && (zorla || Date.now() >= (p.oyZaman || 0))) { HAMLE.oy(S, p, i, { yalan: dogruluk(S, i) + (Math.random() - .5) * .3 < .66 }); d = true } });
    return d;
  }
  /* Süre dolunca oyun kendini ilerletir */
  function ilerle(S) {
    if (S.faz === "yeni") siraBasla(S);
    else if (S.faz === "oyna") {
      const p = S.oy[S.sira]; if (bekle(p)) botOyna(S);
      else if (zorunlu(S, S.sira)) HAMLE.yalanci(S, p, S.sira);
      else { const iyi = p.el.filter(x => uyar(x, S.masa)); HAMLE.at(S, p, S.sira, { k: [iyi[0] ?? p.el[0]] }) }
    } else if (S.faz === "tanik") { botTanik(S, true); ac(S) }
    else if (S.faz === "ac") carkAc(S);
    else if (S.faz === "cark") S.cark.dilim == null ? cevir(S) : carkBitti(S);
  }
  return { ADLAR, tip, uyar, HAMLE, basla, ilerle, botTanik, tanikMi, zorunlu, bosOyuncu, kirSay, SURE, TANIK };
})();
