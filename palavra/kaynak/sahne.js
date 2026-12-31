/* Palavra 3D sahnesi: sirk çadırı, masa, kartlar, rulet çarkı, kapaklar ve kamera */
import * as T from "three";
import { KARAKTER, karakterYap, hayaletYap, suratYap, karakterOyna, m, ag, grup, kutu, KURE, SIL, KONI } from "./karakterler.js";

const R = 2.85, MY = 1.42, ACI = [180, -56, 0, 56], LACI = [-21, 21, 62, -62], TAU = Math.PI * 2;
const az = matchMedia("(prefers-reduced-motion:reduce)").matches, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), V3 = (x, y, z) => new T.Vector3(x, y, z);
const yon = a => V3(Math.sin(a * Math.PI / 180), 0, -Math.cos(a * Math.PI / 180));
const E = { cik: x => 1 - (1 - x) ** 3, gir: x => x * x, ikisi: x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, geri: x => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2, zip: x => { const n = 7.56, d = 2.75; return x < 1 / d ? n * x * x : x < 2 / d ? n * (x -= 1.5 / d) * x + .75 : x < 2.5 / d ? n * (x -= 2.25 / d) * x + .9375 : n * (x -= 2.625 / d) * x + .984 } };
let r3, sahne, kam, saat = 0, son = 0, tw = [], ses = () => { }, hudAlt = 0, solB = 0, ustB = 50, W = 1, H = 1, sars = 0;
const tween = (sn, fn, e = E.cik, bekle = 0, bit) => { const t = { b: saat + bekle, sn: az ? Math.min(sn, .01) : sn, fn, e, bit }; tw.push(t); return t };
const sonra = (sn, fn) => tween(.001, () => { }, E.cik, sn, fn);

/* ---- Kart yüzleri: ekrandaki el de aynı çizimi kullanır ---- */
const YUZ = { K: ["#b5303f", "Papaz"], Q: ["#2c6f86", "Kız"], A: ["#4a3a7a", "As"], J: ["#d98a1f", "Joker"] };
function kartCiz(tip) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 368; const x = c.getContext("2d");
  const yr = (X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r) };
  if (tip === "arka") { yr(0, 0, 256, 368, 26); x.fillStyle = "#fff6e2"; x.fill(); yr(13, 13, 230, 342, 16); x.fillStyle = "#7c2f5b"; x.fill(); x.save(); x.clip(); x.fillStyle = "#93406d"; for (let i = 0; i < 24; i++) { x.save(); x.translate(128, 184); x.rotate(i / 24 * TAU); if (i % 2) { x.beginPath(); x.moveTo(0, 0); x.lineTo(300, -40); x.lineTo(300, 40); x.fill() } x.restore() } x.restore();
    x.beginPath(); x.arc(128, 184, 62, 0, TAU); x.fillStyle = "#f0b93a"; x.fill(); x.beginPath(); x.arc(128, 184, 50, 0, TAU); x.fillStyle = "#7c2f5b"; x.fill(); x.fillStyle = "#fff6e2"; x.font = "78px Palavra,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("P", 128, 189); return c }
  const [renk, ad] = YUZ[tip]; yr(0, 0, 256, 368, 26); x.fillStyle = "#fff6e2"; x.fill(); x.lineWidth = 5; x.strokeStyle = renk; yr(12, 12, 232, 344, 17); x.stroke();
  x.fillStyle = renk; const kose = () => { x.font = "64px Palavra,sans-serif"; x.textAlign = "center"; x.textBaseline = "alphabetic"; tip === "J" ? yildiz(54, 56, 29, 12) : x.fillText(tip, 54, 80) };
  const yildiz = (X, Y, a, b, n = 5) => { x.beginPath(); for (let i = 0; i < n * 2; i++) { const q = i / (n * 2) * TAU - Math.PI / 2, r = i % 2 ? b : a; x.lineTo(X + Math.cos(q) * r, Y + Math.sin(q) * r) } x.closePath(); x.fill() };
  kose(); x.save(); x.translate(256, 368); x.rotate(Math.PI); kose(); x.restore();
  x.save(); x.translate(128, 184);
  if (tip === "K") { x.beginPath(); x.moveTo(-62, 42); x.lineTo(-74, -34); x.lineTo(-34, 0); x.lineTo(0, -62); x.lineTo(34, 0); x.lineTo(74, -34); x.lineTo(62, 42); x.closePath(); x.fill(); x.fillRect(-62, 50, 124, 16); x.fillStyle = "#f0b93a";[[-74, -40], [0, -68], [74, -40]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 11, 0, TAU); x.fill() });[-30, 0, 30].forEach(a => { x.beginPath(); x.arc(a, 26, 7, 0, TAU); x.fill() }) }
  if (tip === "Q") { for (let i = 0; i < 7; i++) { x.save(); x.translate(0, 48); x.rotate((i - 3) * .36); x.beginPath(); x.moveTo(0, 0); x.lineTo(-20, -96); x.quadraticCurveTo(0, -122, 20, -96); x.closePath(); x.fillStyle = i % 2 ? "#5aa9bd" : renk; x.fill(); x.restore() } x.fillStyle = "#f0b93a"; x.beginPath(); x.arc(0, 48, 14, 0, TAU); x.fill(); x.fillRect(-4, 58, 8, 24) }
  if (tip === "A") { yildiz(0, 0, 80, 34); x.fillStyle = "#f0b93a"; yildiz(0, 0, 36, 15) }
  if (tip === "J") { [["#d98a1f", -1], ["#b5303f", 1]].forEach(([r, s]) => { x.fillStyle = r; x.beginPath(); x.moveTo(0, 46); x.lineTo(0, -50); x.quadraticCurveTo(s * 64, -78, s * 78, 0); x.quadraticCurveTo(s * 46, -26, s * 46, 46); x.closePath(); x.fill(); x.fillStyle = "#4a3a7a"; x.beginPath(); x.arc(s * 78, 8, 12, 0, TAU); x.fill() }); x.fillStyle = "#4a3a7a"; x.fillRect(-52, 48, 104, 16) }
  x.restore(); x.fillStyle = renk; x.font = "25px Palavra,sans-serif"; x.textAlign = "center"; x.fillText(ad, 122, 304); return c;
}
const kartUrl = {}, kartMat = {};
function kartlariHazirla() { for (const k of ["K", "Q", "A", "J", "arka"]) { const c = kartCiz(k); kartUrl[k] = c.toDataURL(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (kartMat[k]) { kartMat[k].map = t; kartMat[k].needsUpdate = true } else kartMat[k] = new T.MeshStandardMaterial({ map: t, roughness: .55, transparent: true, alphaTest: .4 }) } }
const KG = new T.PlaneGeometry(.5, .72);
function kart(tip, p) { const g = new T.Group(), o = new T.Mesh(KG, kartMat[tip]), a = new T.Mesh(KG, kartMat.arka); o.position.z = .004; a.position.z = -.004; a.rotation.y = Math.PI; o.castShadow = a.castShadow = true; g.add(o, a); p?.add(g); return g }

/* ---- Mekân ---- */
function doku(w, h, fn, tx = 1, ty = 1) { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d")); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(tx, ty); t.anisotropy = 8; return t }
let ampul, isik, kirIsik, yesIsik, toz, konfeti, masaKart, masaGr;
function mekan() {
  sahne.background = new T.Color("#160d1c"); sahne.fog = new T.Fog("#160d1c", 34, 70);
  sahne.add(new T.HemisphereLight("#b79ad6", "#6a3a3c", 1.25));
  isik = new T.SpotLight("#ffd9a0", 150, 26, .74, .55, 1.7); isik.position.set(0, 9.2, 1.2); isik.target.position.set(0, .8, -.4); isik.castShadow = true; isik.shadow.mapSize.set(1536, 1536); isik.shadow.bias = -.0004; isik.shadow.normalBias = .03; isik.shadow.camera.near = 3; sahne.add(isik, isik.target);
  const on = new T.DirectionalLight("#ffe3c4", 1.25); on.position.set(1.5, 5, 9); sahne.add(on);[["#e2557f", -7, -5], ["#3fb8b0", 7, -5]].forEach(([r, x, z]) => { const l = new T.PointLight(r, 34, 15, 1.6); l.position.set(x, 3.4, z); sahne.add(l) });
  kirIsik = new T.PointLight("#ff2a2a", 0, 14, 1.4); kirIsik.position.set(0, 4, 0); yesIsik = new T.PointLight("#5dff9a", 0, 12, 1.4); yesIsik.position.set(0, 3.4, 0); sahne.add(kirIsik, yesIsik);
  // çadır
  const cz = doku(512, 64, x => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? "#d8b27c" : "#7c2f4b"; x.fillRect(i * 64, 0, 64, 64) } }, 4, 1), cm = new T.MeshStandardMaterial({ map: cz, side: T.BackSide, roughness: 1 });
  const du = new T.Mesh(new T.CylinderGeometry(11, 11, 7, 64, 1, true), cm); du.position.y = 3.5; const ca = new T.Mesh(new T.ConeGeometry(11.4, 6, 64, 1, true), cm); ca.position.y = 10; sahne.add(du, ca);
  const nb = 96, bt = new T.InstancedMesh(new T.SphereGeometry(.075, 10, 8), new T.MeshBasicMaterial({ color: "#ffffff" }), nb), M = new T.Matrix4(); // ampul dizisi
  for (let i = 0; i < nb; i++) { const a = i / nb * TAU, s = (i % 8) / 8, y = 5.7 - Math.sin(s * Math.PI) * .75; M.setPosition(Math.cos(a) * 10.3, y, Math.sin(a) * 10.3); bt.setMatrixAt(i, M); bt.setColorAt(i, new T.Color("#ffc66b")) } ampul = bt; sahne.add(bt);
  // sahne tahtası, dört kapak deliğiyle
  const f = new T.Shape(); f.absarc(0, 0, 11.2, 0, TAU); ACI.forEach(a => { const d = yon(a), h = new T.Path(), q = .66, u = V3(-d.z, 0, d.x), k = (s, e) => { const p = d.clone().multiplyScalar(R + e * q).addScaledVector(u, s * q); return [p.x, -p.z] }; h.moveTo(...k(-1, -1)); h.lineTo(...k(1, -1)); h.lineTo(...k(1, 1)); h.lineTo(...k(-1, 1)); h.closePath(); f.holes.push(h) });
  tahta = doku(512, 512, x => { for (let i = 0; i < 8; i++) { x.fillStyle = `hsl(${20 + Math.random() * 6} 42% ${25 + Math.random() * 6}%)`; x.fillRect(0, i * 64, 512, 64); for (let j = 0; j < 40; j++) { x.fillStyle = `rgba(${Math.random() < .5 ? "20,8,4" : "210,150,100"},${Math.random() * .1})`; x.fillRect(Math.random() * 512, i * 64 + Math.random() * 62, 60 + Math.random() * 300, 1 + Math.random() * 1.6) } x.fillStyle = "#1a0d0b"; x.fillRect(0, i * 64, 512, 3); x.fillRect((i * 197) % 512, i * 64, 3, 64) } }, .28, .28);
  const ze = new T.Mesh(new T.ShapeGeometry(f, 64), new T.MeshStandardMaterial({ map: tahta, roughness: .8 })); ze.rotation.x = -Math.PI / 2; ze.receiveShadow = true; sahne.add(ze);
  // masa
  masaGr = grup(sahne); const ah = m("#5b3020", .5), pr = m("#d9a441", .28, { metalness: .85 });
  ag(new T.CylinderGeometry(2.02, 1.86, .2, 72), ah, masaGr, 0, MY - .13); ag(new T.TorusGeometry(1.99, .062, 12, 90), pr, masaGr, 0, MY - .035, 0, 1, [Math.PI / 2, 0, 0]);
  const ku = doku(512, 512, x => { x.fillStyle = "#0f4f4d"; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? "0,0,0" : "190,255,235"},${Math.random() * .07})`; x.fillRect(Math.random() * 512, Math.random() * 512, 2, 2) } x.strokeStyle = "#e6c476"; x.lineWidth = 4; x.beginPath(); x.arc(256, 256, 226, 0, TAU); x.stroke(); x.lineWidth = 2; x.beginPath(); x.arc(256, 256, 214, 0, TAU); x.stroke() });
  const ust = new T.Mesh(new T.CircleGeometry(1.95, 72), new T.MeshStandardMaterial({ map: ku, roughness: .95 })); ust.rotation.x = -Math.PI / 2; ust.position.y = MY - .028; ust.receiveShadow = true; masaGr.add(ust);
  ag(new T.CylinderGeometry(.42, .78, MY - .2, 32), ah, masaGr, 0, (MY - .2) / 2); ag(new T.TorusGeometry(.62, .05, 10, 40), pr, masaGr, 0, .5, 0, 1, [Math.PI / 2, 0, 0]);
  // parçacıklar
  const pg = n => { const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3).fill(-99), 3)); return g };
  toz = { p: new T.Points(pg(70), new T.PointsMaterial({ color: "#d9b98c", size: .16, transparent: true, opacity: 0, depthWrite: false })), v: [], t: 9 };
  const kg = pg(260), kc = new Float32Array(780), pal = ["#f0b93a", "#e4604f", "#4fc2b0", "#f28aa6", "#fff6e2"].map(c => new T.Color(c)); for (let i = 0; i < 260; i++)pal[i % 5].toArray(kc, i * 3); kg.setAttribute("color", new T.BufferAttribute(kc, 3));
  konfeti = { p: new T.Points(kg, new T.PointsMaterial({ size: .13, vertexColors: true })), v: [], t: 99 };[toz.p, konfeti.p].forEach(p => { p.frustumCulled = false; sahne.add(p) });
}
let tahta;

/* ---- Koltuklar: tabure, kapak, karakter ---- */
const kol = []; // rel -> {grp, tab, k1, k2, kar, no, hal, yelp}
function koltuklar() {
  for (let i = 0; i < 4; i++) {
    const d = yon(ACI[i]), k = { d, grp: grup(sahne), tab: null, kar: null, no: -1, hal: "", yelp: null, n: -1 }; k.grp.position.copy(d).multiplyScalar(R); k.grp.rotation.y = Math.atan2(-d.x, -d.z);
    k.dus = grup(k.grp); k.tab = grup(k.dus); ag(new T.CylinderGeometry(.42, .42, .13, 32), m("#b5303f", .6), k.tab, 0, .95); ag(new T.TorusGeometry(.42, .035, 8, 32), m("#d9a441", .28, { metalness: .85 }), k.tab, 0, .9, 0, 1, [Math.PI / 2, 0, 0]); ag(SIL, m("#5a5563", .4, { metalness: .7 }), k.tab, 0, .46, 0, [.07, .86, .07]); ag(new T.CylinderGeometry(.24, .32, .06, 28), m("#5a5563", .4, { metalness: .7 }), k.tab, 0, .035);
    const cu = grup(k.grp), ic = new T.MeshStandardMaterial({ color: "#3a1d22", side: T.BackSide, roughness: 1 }), q = new T.Mesh(new T.BoxGeometry(1.32, 7, 1.32), [ic, ic, ic, new T.MeshBasicMaterial({ color: "#050208", side: T.BackSide }), ic, ic]); q.position.y = -3.52; q.material[2] = new T.MeshBasicMaterial({ visible: false }); cu.add(q); k.cukur = cu; cu.visible = false;
    k.kp = [-1, 1].map(s => { const g = grup(k.grp, s * .66, -.02, 0), a = ag(kutu(.655, .05, 1.31, .015), new T.MeshStandardMaterial({ map: tahta, color: "#d9b0a0", roughness: .8 }), g, -s * .33); a.castShadow = false;[-.42, .42].forEach(z => ag(kutu(.5, .02, .09, .008), m("#d9a441", .35, { metalness: .8 }), g, -s * .3, .028, z)); return { g, s } });
    k.yelp = grup(k.grp, 0, MY + .28, .86); kol.push(k);
  }
}
function konum(lobi) { kol.forEach((k, i) => { const d = yon(lobi ? LACI[i] : ACI[i]); k.dus.position.set(0, 0, 0); k.kaydir = lobi; if (lobi) { const p = d.clone().multiplyScalar(R + .1); k.grp.updateMatrixWorld(); k.grp.worldToLocal(p); k.dus.position.copy(p); k.dus.rotation.y = Math.atan2(-d.x, -d.z) - k.grp.rotation.y } else k.dus.rotation.y = 0 }) }
function koltukKur(i, no, hal) { // hal: can | hayalet | bos
  const k = kol[i]; if (k.no === no && k.hal === hal) return; if (k.kar) k.dus.remove(k.kar.kok); const eski = k.hal; k.no = no; k.hal = hal; k.kar = null; k.tab.visible = hal === "can"; if (!k.kaydir) k.dus.position.set(0, 0, 0); k.tab.rotation.set(0, 0, 0);
  if (hal === "bos") return; k.kar = hal === "can" ? karakterYap(no) : hayaletYap(no); k.dus.add(k.kar.kok);
  if (eski && !az) { const a = k.kar.kok, y0 = hal === "hayalet" ? -2.4 : 0; tween(hal === "hayalet" ? 1.5 : .45, x => { a.position.y = y0 * (1 - x); a.scale.setScalar(hal === "hayalet" ? .4 + .6 * x : .6 + .4 * x) }, hal === "hayalet" ? E.cik : E.geri) }
}
function yelpaze(i, n) { // rakibin elindeki kapalı kartlar
  const k = kol[i]; if (k.n === n) return; k.n = n; k.yelp.clear(); for (let j = 0; j < n; j++) { const a = (j - (n - 1) / 2) * .2, c = kart("arka", k.yelp); c.scale.setScalar(.6); c.position.set(Math.sin(a) * .62, Math.cos(a) * .62 - .62, j * .008); c.rotation.set(-.12, 0, -a) }
}

/* ---- Rulet çarkı ---- */
let cark; const DIL = TAU / 6;
function carkYap() {
  const g = grup(sahne, 0, -1, 0), don = grup(g), pr = m("#d9a441", .25, { metalness: .9 }), ah = m("#4a2418", .45); g.visible = false;
  ag(new T.CylinderGeometry(1.52, 1.4, .24, 72), ah, g, 0, 0); ag(new T.TorusGeometry(1.46, .075, 14, 90), pr, g, 0, .15, 0, 1, [Math.PI / 2, 0, 0]);
  const yol = new T.Mesh(new T.RingGeometry(1.12, 1.42, 72), new T.MeshStandardMaterial({ color: "#2b1712", roughness: .35, side: T.DoubleSide })); yol.rotation.x = -Math.PI / 2; yol.position.y = .125; yol.receiveShadow = true; g.add(yol);
  const im = t => new T.MeshStandardMaterial({ map: doku(256, 256, x => { x.translate(128, 128); x.lineCap = "round"; if (t) { x.strokeStyle = "#fff6e2"; x.lineWidth = 34; x.beginPath(); x.moveTo(-62, -62); x.lineTo(62, 62); x.moveTo(62, -62); x.lineTo(-62, 62); x.stroke() } else { x.fillStyle = "#1c7a73"; x.beginPath(); for (let i = 0; i < 10; i++) { const q = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 40 : 92; x.lineTo(Math.cos(q) * r, Math.sin(q) * r) } x.fill() } }), transparent: true, roughness: .6 }), I = [im(0), im(1)];
  const dl = Array.from({ length: 6 }, (_, i) => { const mt = new T.MeshStandardMaterial({ color: "#f3dfb4", roughness: .5, emissive: "#000000" }), d = new T.Mesh(new T.CircleGeometry(1.13, 16, i * DIL, DIL), mt); d.rotation.x = -Math.PI / 2; d.position.y = .13; d.receiveShadow = true; don.add(d); const a = (i + .5) * DIL, ik = new T.Mesh(new T.PlaneGeometry(.34, .34), I[0]); ik.position.set(Math.cos(a) * .72, .136, -Math.sin(a) * .72); ik.rotation.set(-Math.PI / 2, 0, a - Math.PI / 2); don.add(ik); const b = i * DIL; ag(kutu(.78, .09, .035, .012), pr, don, Math.cos(b) * .73, .17, -Math.sin(b) * .73, 1, [0, b, 0]); return { mt, ik } });
  ag(new T.CylinderGeometry(.2, .36, .17, 32), pr, don, 0, .2); ag(new T.CylinderGeometry(.05, .09, .3, 20), pr, don, 0, .4); ag(KURE, pr, don, 0, .57, 0, .085);[0, 1].forEach(i => { ag(SIL, pr, don, 0, .47, 0, [.022, .5, .022], [0, i * Math.PI / 2, Math.PI / 2]) });[0, 1, 2, 3].forEach(i => ag(KURE, m("#b5303f", .4), don, Math.cos(i * Math.PI / 2) * .26, .47, Math.sin(i * Math.PI / 2) * .26, .05));
  const top = ag(KURE, m("#ffffff", .12), don, 1.27, .2, 0, .085); cark = { g, don, dl, top, I, kir: [] };
}
function dilimBoya(i, kir, yum) { const d = cark.dl[i], h = new T.Color(kir ? "#c22a37" : "#f3dfb4"); d.ik.material = cark.I[kir ? 1 : 0]; if (yum) { const b = d.mt.color.clone(); tween(.5, x => d.mt.color.lerpColors(b, h, x)) } else { d.mt.color.copy(h); d.mt.emissive.set("#000") } }
let carkAn = null;
function carkAc(rel, kir) { // masadan yükselir
  cark.g.visible = true; cark.g.position.y = MY - .85; cark.don.rotation.y = 0; cark.top.position.set(1.27, .2, 0); carkAn = null; kir.forEach((k, i) => dilimBoya(i, k)); ses("kalk"); tween(1.1, x => { cark.g.position.y = MY - .85 + .98 * x }, E.geri, .5);
}
function carkCevir(dilim, yandi, rel, kir) {
  const T0 = 5.4, son = (dilim + .5) * DIL + (Math.sin(dilim * 7 + kir.length + saat) * .27) * DIL, d0 = cark.don.rotation.y % TAU; let sonD = -1; ses("top");
  tween(T0, (x, h) => {
    const w = d0 + TAU * 3.2 * (1 - (1 - h) ** 2.6), rel_ = son + TAU * 9 * (1 - h) ** 2.4; cark.don.rotation.y = w;
    const i = clamp((h - .56) / .3), z = i <= 0 ? 0 : E.zip(i), r = 1.27 - z * (1.27 - .9), y = .2 + (i > 0 && i < 1 ? Math.abs(Math.sin(i * Math.PI * 3)) * .17 * (1 - i) : 0) - z * .005; cark.top.position.set(Math.cos(rel_) * r, y, -Math.sin(rel_) * r);
    const q = Math.floor(rel_ / DIL); if (q !== sonD) { sonD = q; ses("tik", h) }
  }, x => x, 0, () => {
    const d = cark.dl[dilim]; d.mt.emissive.set(yandi ? "#ff2020" : "#39d07a"); tween(.9, x => { d.mt.emissiveIntensity = .25 + Math.abs(Math.sin(x * Math.PI * 3)) * .9 }, x => x);
    const k = kol[rel];
    if (yandi) { ses("yandi"); if (k.kar) suratYap(k.kar, "sok"); kirIsik.intensity = 0; tween(1.1, x => { kirIsik.intensity = 90 * Math.abs(Math.sin(x * Math.PI * 3.5)) }, x => x, 0, () => { kirIsik.intensity = 0 }); sonra(.85, () => dusur(rel)) }
    else { ses("oh"); if (k.kar) { suratYap(k.kar, "sirit"); const a = k.kar.kok; tween(.9, x => { a.position.y = Math.abs(Math.sin(x * Math.PI * 3)) * .2 * (1 - x) }, x => x) } tween(.8, x => { yesIsik.intensity = 50 * Math.sin(x * Math.PI) }, x => x); sonra(1.15, () => { d.mt.emissive.set("#000"); dilimBoya(dilim, 1, 1); ses("kirmizi") }) }
  });
}
function carkKapat() { if (!cark.g.visible) return; const y = cark.g.position.y; tween(.6, x => { cark.g.position.y = y - .98 * x }, E.gir, 0, () => { cark.g.visible = false }) }

/* Kapak açılır, tabure ve oyuncu düşer */
function dusur(rel) {
  const k = kol[rel]; cekim = { ad: "delik", rel }; k.cukur.visible = true; ses("kapak"); sars = .5;
  k.kp.forEach(({ g, s }) => tween(.45, x => { g.rotation.z = -s * -1.5 * x * -1 }, E.zip, .35)); k.yelp.clear(); k.n = -1; const u = k.dus, kr = k.kar;
  sonra(.35, () => { ses("dusus"); toz.t = 0; toz.v = []; const p = toz.p.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.random() * TAU, q = V3(Math.cos(a) * .7, .1, Math.sin(a) * .7).add(k.grp.position); p.setXYZ(i, q.x, q.y, q.z); toz.v.push(V3(Math.cos(a) * (.6 + Math.random() * 1.6), .5 + Math.random() * 1.4, Math.sin(a) * (.6 + Math.random() * 1.6))) } });
  tween(1.7, (x, h) => { const y = h < .12 ? Math.sin(h / .12 * Math.PI) * .12 : -7.4 * ((h - .12) / .88) ** 1.7; u.position.y = y; k.tab.rotation.z = h * 2.6; k.tab.rotation.x = h * 1.4; if (kr) { kr.kok.rotation.z = Math.sin(h * 26) * .07; kr.kok.rotation.x = -h * .16 } }, x => x, .42, () => { ses("gum"); u.visible = false });
  sonra(3.1, () => { k.kp.forEach(({ g, s }) => { const z = g.rotation.z; tween(.4, x => { g.rotation.z = z * (1 - x) }, E.gir) }) }); sonra(3.6, () => { k.cukur.visible = false });
}

/* ---- Atılan kartlar ---- */
let yigin = []; // {g, son}
function kartAt(rel, n, ilk) {
  yigin.forEach(y => y.son = false); const d = kol[rel].d, b = d.clone().multiplyScalar(rel ? 1.95 : 2.7).setY(MY + (rel ? .35 : .9));
  for (let i = 0; i < n; i++) { const g = kart("arka", sahne), q = V3((Math.random() - .5) * .7 + d.x * .35, MY + .004 + yigin.length * .006, (Math.random() - .5) * .5 + d.z * .3), a = Math.random() * TAU; yigin.push({ g, son: true }); g.scale.setScalar(.92); const kn = o => { g.position.lerpVectors(b, q, o); g.position.y += Math.sin(o * Math.PI) * .45; g.rotation.set(Math.PI / 2, 0, a * o + (1 - o) * 3, "YXZ") }; if (ilk) kn(1); else { kn(0); g.visible = false; tween(.5, x => { g.visible = true; kn(x) }, E.cik, i * .09, () => { }); sonra(i * .09, () => ses("kart")) } }
}
function yiginSil() { yigin.forEach(({ g }) => { const p = g.position.clone(); tween(.4, x => { g.position.y = p.y - .3 * x; g.scale.setScalar(.92 * (1 - x) + .001) }, E.gir, 0, () => sahne.remove(g)) }); yigin = [] }
function kartAc(kartlar, uygun) { // son atılanlar kalkar, tek tek döner
  let l = yigin.filter(y => y.son).slice(-kartlar.length); while (l.length < kartlar.length) { const g = kart("arka", sahne); g.position.set(0, MY, 0); g.rotation.x = Math.PI / 2; l.push({ g }); yigin.push(l.at(-1)) }
  const n = l.length; kam.updateMatrixWorld(); l.forEach((y, i) => { const g = y.g; g.children[0].material = kartMat[kartlar[i]]; const p = g.position.clone(), q0 = g.quaternion.clone(), h = V3((i - (n - 1) / 2) * .66, MY + .78, .55), yz = new T.Quaternion().setFromEuler(new T.Euler(-.62, 0, 0)), ar = yz.clone().multiply(new T.Quaternion().setFromAxisAngle(V3(0, 1, 0), Math.PI)), don = new T.Quaternion();
    tween(.7, x => { g.position.lerpVectors(p, h, x); g.quaternion.slerpQuaternions(q0, ar, x); g.scale.setScalar(.92 + .28 * x) }, E.ikisi, .15);
    tween(.5, x => { don.setFromAxisAngle(V3(0, 1, 0), Math.PI * (1 - x)); g.quaternion.copy(yz).multiply(don); g.position.y = h.y + Math.sin(x * Math.PI) * .16 }, E.ikisi, 1.15 + i * .42, () => ses(uygun[i] ? "iyi" : "kotu"));
  });
}
/* Turun kartı masada, ortada ayakta */
function masaKartiKoy(tip, ilk) { if (masaKart) sahne.remove(masaKart); masaKart = null; if (!tip) return; const g = masaKart = kart(tip, sahne), kn = x => { g.userData.x = x }; ag(kutu(.56, .06, .12, .02), m("#d9a441", .28, { metalness: .85 }), g, 0, -.37, .02); ag(kutu(.3, .5, .03, .01), m("#5b3020", .5), g, 0, 0, -.03); if (ilk) kn(1); else tween(1, kn, E.cik, .25) }

/* ---- Sembol baloncukları: ter, nota, öfke ---- */
const sem = {}; function sembol(ad) { return sem[ad] ||= new T.SpriteMaterial({ transparent: true, depthWrite: false, map: doku(128, 128, x => { x.translate(64, 64); x.lineCap = x.lineJoin = "round"; if (ad === "ter") { x.fillStyle = "#8fdcff"; x.beginPath(); x.moveTo(0, -46); x.bezierCurveTo(44, 8, 30, 44, 0, 44); x.bezierCurveTo(-30, 44, -44, 8, 0, -46); x.fill(); x.fillStyle = "#ffffffaa"; x.beginPath(); x.ellipse(-12, 16, 6, 13, .3, 0, TAU); x.fill() } if (ad === "islik") { x.fillStyle = x.strokeStyle = "#ffe08a"; x.lineWidth = 9; x.beginPath(); x.ellipse(-16, 30, 18, 14, -.3, 0, TAU); x.fill(); x.beginPath(); x.moveTo(0, 28); x.lineTo(0, -42); x.quadraticCurveTo(30, -30, 26, -4); x.stroke() } if (ad === "kiz") { x.strokeStyle = "#ff5a4a"; x.lineWidth = 13;[0, 1, 2, 3].forEach(i => { x.save(); x.rotate(i * Math.PI / 2); x.beginPath(); x.moveTo(12, -46); x.quadraticCurveTo(14, -14, 46, -12); x.stroke(); x.restore() }) } if (ad === "sok") { x.fillStyle = "#ffe08a"; x.beginPath(); x.moveTo(-13, -50); x.lineTo(13, -50); x.lineTo(7, 14); x.lineTo(-7, 14); x.fill(); x.beginPath(); x.arc(0, 36, 11, 0, TAU); x.fill() } if (ad === "goz") { x.fillStyle = "#ffe08a"; x.beginPath(); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU, r = i % 2 ? 12 : 46; x.lineTo(Math.cos(q) * r, Math.sin(q) * r) } x.fill() } if (ad === "sirit") { x.strokeStyle = "#ffe08a"; x.lineWidth = 11;[-.5, 0, .5].forEach(a => { x.save(); x.rotate(a); x.beginPath(); x.moveTo(0, -20); x.lineTo(0, -46); x.stroke(); x.restore() }) } }) }) }
function suratGoster(rel, ad) {
  const k = kol[rel]; if (!k?.kar) return; suratYap(k.kar, ad); clearTimeout(k.st); k.st = setTimeout(() => k.kar && suratYap(k.kar, "duz"), 3000); ses("surat", ad);
  for (let i = 0; i < 3; i++) { const s = new T.Sprite(sembol(ad)), y = k.kar.tepeY - .3, yn = ad === "kiz" || ad === "sok" || ad === "sirit" ? 0 : i % 2 ? .5 : -.5; s.scale.setScalar(.001); k.dus.add(s); tween(1.1, x => { s.scale.setScalar(.34 * Math.min(1, x * 5)); s.position.set(yn + (ad === "islik" ? x * .5 : 0) + (i - 1) * .1, y + (ad === "ter" ? .25 - x * .7 : x * .6), .35); s.material.opacity = 1 }, x => x, i * .42, () => k.dus.remove(s)); if (["kiz", "sok", "sirit"].includes(ad) && i === 1) break }
}

/* ---- Kamera ---- */
let cekim = { ad: "ev" }, elde = false;
/* Oyuncunun seçtiği bakış: az = çevrede dönüş, eg = eğim (null: ekrana göre), zm = uzaklık çarpanı */
const bakis = { az: 0, eg: null, zm: 1 };
export function bak(o, surukle = false) { Object.assign(bakis, o); elde = surukle; const e = bakis.eg ?? (W / H < .8 ? 34 : 25); return { ...bakis, eg: e } } const kp = V3(0, 9, 14), kb = V3(0, 1, 0), hp = V3(0, 0, 0), hb = V3(0, 0, 0);
function hedef() {
  const c = cekim, d = c.rel != null ? kol[c.rel].d : null, tan = Math.tan(kam.fov * Math.PI / 360), en = (W - solB) / H, acik = clamp((H - hudAlt - ustB - 6) / H, .3, 1);
  const uzak = (yariW, yariH) => Math.max(yariW / (tan * en), yariH / (tan * acik)), koy = (x, y, z, u, egim, yn) => { hb.set(x, y, z); const e = egim * Math.PI / 180; hp.set(x + yn.x * Math.cos(e) * u, y + Math.sin(e) * u, z + yn.z * Math.cos(e) * u) }, dik = en < .8, on = V3(0, 0, 1);
  if (c.ad === "ev") {
    const a = bakis.az * Math.PI / 180, yn = V3(Math.sin(a), 0, Math.cos(a)), e0 = dik ? 34 : 25, e = bakis.eg ?? e0, t = clamp((e - e0) / (74 - e0)), ar = (p, q) => p + (q - p) * t, s2 = Math.sin(a) ** 2, geri = ar(.72, 0);
    koy(-yn.x * geri, ar(dik ? 1.25 : 1.85, 1.3), -yn.z * geri, uzak(ar(dik ? 2.8 : 3.17, 3.4) + s2 * .45, ar(dik ? 2.5 : 1.95, 3.3)) * bakis.zm, e, yn);
  }
  else if (c.ad === "lobi") koy(0, 1.65, -1.6, uzak(3.65, 1.5), 9, on);
  else if (c.ad === "kart") koy(0, MY + .65, .3, uzak(1.15, 1.15), 38, on);
  else if (c.ad === "cark") koy(d.x * .85, MY + .28, d.z * .85, uzak(1.75, 1.75), 40, d.clone().negate());
  else if (c.ad === "delik") koy(d.x * (R + .1), .55, d.z * (R + .1), uzak(1.45, 1.7), 50, d.clone().applyAxisAngle(V3(0, 1, 0), d.x > 0 ? -1.15 : 1.15));
  else if (c.ad === "kazanan") { const b = d.clone().negate().applyAxisAngle(V3(0, 1, 0), .35); koy(d.x * (R - .1), 1.95, d.z * (R - .1), uzak(1.35, 1.3), 10, b) }
}
function kamera(dt) {
  hedef(); const y = az ? 1 : 1 - Math.exp(-dt * (elde && cekim.ad === "ev" ? 16 : cekim.ad === "delik" ? 5 : 3)); kp.lerp(hp, y); kb.lerp(hb, y); kam.position.copy(kp); if (sars > 0 && !az) { sars = Math.max(0, sars - dt); const s = sars * .16; kam.position.x += (Math.random() - .5) * s; kam.position.y += (Math.random() - .5) * s } kam.lookAt(kb);
  const c = cekim, d = c.rel != null ? kol[c.rel].d : null; kol.forEach((k, i) => { let g = true; if (i === 0) g = c.ad !== "ev" && c.ad !== "kart"; if (c.ad === "ev") { const u = Math.hypot(kp.x, kp.z) || 1, ay = (k.d.x * kp.x + k.d.z * kp.z) / u; g = ay < .72 || Math.atan2(kp.y - 1.3, u) > .95 } if (d && i !== c.rel && c.ad !== "kazanan" && k.d.dot(d) < -.25) g = false; if (c.ad === "kazanan" && i !== c.rel) g = k.d.dot(d) > -.3 && i !== 0; k.dus.userData.g = g; const dustu = k.dus.position.y < -7; k.dus.visible = g && !dustu; k.yelp.visible = g && !!k.kar && c.ad !== "kazanan" && c.ad !== "lobi" });
  if (masaKart) { masaKart.visible = c.ad === "ev"; const x = masaKart.userData.x ?? 1, a = Math.atan2(kp.x, kp.z); masaKart.scale.setScalar(1.1 * x + .001); masaKart.position.set(-Math.sin(a), MY + .2 + (1 - x) * 1.6, -Math.cos(a)); masaKart.rotation.set(-1.02, a, (1 - x) * 9, "YXZ") }
}
function boyut() { W = innerWidth; H = innerHeight; r3.setPixelRatio(Math.min(devicePixelRatio, 2)); r3.setSize(W, H, false); kam.aspect = W / H; gorus() }
function gorus() { kam.setViewOffset(W, H, -solB / 2, (hudAlt - ustB) / 2, W, H); kam.updateProjectionMatrix() }

/* ---- Oyun durumuyla eşitleme ---- */
let V = null, kareler = [], etiketFn = null;
const relOf = (v, i) => (i - v.ben + 4) % 4;
function guncelle(v) {
  const o = V, ilk = !o || o.kod !== v.kod; V = v; const lobi = v.faz === "lobi", yeni = ilk || o.faz !== v.faz || o.turNo !== v.turNo; if (ilk || (o.faz === "lobi") !== lobi) { konum(lobi); yiginSil() }
  v.kisi.forEach((p, i) => { const r = relOf(v, i); if (!(v.faz === "cark" && v.cark.k === i && v.cark.yandi)) { koltukKur(r, p.tur, lobi || p.can ? "can" : p.donus ? "bos" : "hayalet"); kol[r].dus.visible = true; if (!lobi) kol[r].dus.position.y = 0 } yelpaze(r, !lobi && p.can ? p.n : 0) });
  if (lobi) { cekim = { ad: "lobi" }; masaKartiKoy(null); carkKapat(); return }
  if (ilk || o.masa !== v.masa || o.turNo !== v.turNo) { yiginSil(); masaKartiKoy(v.masa, ilk); if (!ilk) ses("dagit") }
  if (v.son && v.sonNo !== (ilk || o.turNo !== v.turNo ? 0 : o.sonNo)) kartAt(relOf(v, v.son.k), v.son.n, ilk);
  if (v.faz === "cark") { const r = relOf(v, v.cark.k); if (yeni) { yiginSil(); cekim = { ad: "cark", rel: r }; carkAc(r, v.kisi[v.cark.k].kir) } if (v.cark.dilim != null && (yeni || o.cark?.dilim == null)) carkCevir(v.cark.dilim, v.cark.yandi, r, v.kisi[v.cark.k].kir) }
  else {
    if (yeni) carkKapat(); if (v.faz === "ac") { if (yeni) { cekim = { ad: "kart" }; kartAc(v.acilan.kart.map(x => x[0]), v.acilan.kart.map(x => x[1])) } } else if (v.faz === "son") { if (yeni) { cekim = { ad: "kazanan", rel: relOf(v, v.kazanan) }; ses("kazan"); const k = kol[cekim.rel]; if (k.kar) suratYap(k.kar, "sirit"); konfeti.t = 0; konfeti.v = []; const p = konfeti.p.geometry.attributes.position; for (let i = 0; i < p.count; i++) { p.setXYZ(i, k.d.x * R + (Math.random() - .5) * 5, 3.5 + Math.random() * 5, k.d.z * R + (Math.random() - .5) * 5); konfeti.v.push(V3((Math.random() - .5) * .8, -.9 - Math.random() * .9, (Math.random() - .5) * .8)) } } }
    else { if (o?.faz === "cark" || o?.faz === "son") kol.forEach(k => k.dus.rotation.y = 0); cekim = { ad: "ev" } }
  }
}
function vitrin(l) { V = null; konum(true); yiginSil(); masaKartiKoy(null); carkKapat(); l.forEach((n, i) => { koltukKur(i, n, "can"); kol[i].dus.visible = true; yelpaze(i, 0) }); cekim = { ad: "lobi" } }

const v3 = V3(0, 0, 0);
function kare(ms) {
  requestAnimationFrame(kare); const dt = Math.min(.05, (ms - son) / 1000 || .016); const gercek = Math.min(1, (ms - son) / 1000 || .016); son = ms; saat += gercek;
  for (const t of [...tw]) { const h = clamp((saat - t.b) / t.sn); if (saat < t.b) continue; t.fn(t.e(h), h); if (h >= 1) { tw.splice(tw.indexOf(t), 1); t.bit?.() } }
  kol.forEach((k, i) => { if (!k.kar) return; const c = k.kar; let bx = 0, by = 0; if (V && V.faz !== "lobi") { const s = V.faz === "cark" ? V.cark.k : V.faz === "ac" ? -1 : V.sira, r = s < 0 ? -1 : relOf(V, s); if (r >= 0 && r !== i) { const q = kol[r].d.clone().multiplyScalar(R).sub(k.d.clone().multiplyScalar(R)), a = Math.atan2(q.x, q.z) - k.grp.rotation.y; bx = clamp(Math.atan2(Math.sin(a), Math.cos(a)), -.7, .7) } else by = .22 } else bx = Math.sin(saat * .5 + i * 2) * .4; c.bakX += (bx - c.bakX) * Math.min(1, dt * 4); c.bakY += (by - c.bakY) * Math.min(1, dt * 4); karakterOyna(c, saat, dt, az); if (c.hayalet && !az) { c.ust.position.y = 1.2 + Math.sin(saat * 1.6 + i) * .1 } });
  if (!az) { const n = Math.floor(saat * 3); if (n !== kare.n) { kare.n = n; const c = new T.Color(); for (let i = 0; i < ampul.count; i++) ampul.setColorAt(i, c.set((i + n) % 3 ? "#ffc66b" : "#fff3cf")); ampul.instanceColor.needsUpdate = true } }
  for (const [p, om] of [[toz, 1.1], [konfeti, 6]]) if (p.t < om && p.v.length) { p.t += dt; const a = p.p.geometry.attributes.position; p.v.forEach((v, i) => a.setXYZ(i, a.getX(i) + v.x * dt, Math.max(p === konfeti ? .05 : -9, a.getY(i) + v.y * dt), a.getZ(i) + v.z * dt)); a.needsUpdate = true; if (p === toz) p.p.material.opacity = .7 * (1 - p.t / om); else if (p.t >= om) { a.array.fill(-99); a.needsUpdate = true } }
  kamera(dt); r3.render(sahne, kam);
  if (etiketFn) for (let i = 0; i < 4; i++) { const k = kol[i], s = k.kar; if (!s) { etiketFn(i, null); continue } k.dus.getWorldPosition(v3); v3.y = Math.max(v3.y, 0) + s.tepeY + (s.hayalet ? .25 : 0) + .12; v3.project(kam); etiketFn(i, { x: (v3.x + 1) / 2 * W, y: (1 - v3.y) / 2 * H, g: k.dus.visible && v3.z < 1, cekim: cekim.ad, rel: cekim.rel }) }
}
export function kur(tuval, s, et) {
  ses = s; etiketFn = et; r3 = new T.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: "high-performance" }); r3.shadowMap.enabled = true; r3.shadowMap.type = T.PCFSoftShadowMap; r3.toneMapping = T.ACESFilmicToneMapping; r3.toneMappingExposure = 1.05;
  sahne = new T.Scene(); kam = new T.PerspectiveCamera(38, 1, .1, 60); kartlariHazirla(); mekan(); koltuklar(); carkYap(); boyut(); addEventListener("resize", boyut); requestAnimationFrame(kare);
}
export const altBosluk = (h, sol = 0, ust = 50) => { if (Math.abs(h - hudAlt) > 1 || sol !== solB || ust !== ustB) { hudAlt = h; solB = sol; ustB = ust; if (r3) gorus() } };
export const fontGeldi = () => { kartlariHazirla() };
export { guncelle, vitrin, suratGoster, kartUrl, KARAKTER };
export const _t = () => ({ cekim, saat, tw: tw.length, kol, kp });
