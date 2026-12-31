/* Sekiz özgün karakter. Hepsi basit şekillerden kuruluyor, model dosyası yok.
   Ortak iskelet: kok > ust (sallanan gövde) > bas. Yüz +z yönüne bakar, tabure yüzeyi y=1. */
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const KARAKTER = [
  { ad: "Huhu", tur: "Baykuş" }, { ad: "Mürekkep", tur: "Ahtapot" }, { ad: "Dişlek", tur: "Timsah" }, { ad: "Diken", tur: "Kaktüs" },
  { ad: "Tırtık", tur: "Rakun" }, { ad: "Kaptan", tur: "Mors" }, { ad: "Pembe", tur: "Flamingo" }, { ad: "Paslı", tur: "Robot" }];

const mt = {}, m = (renk, r = .75, ek = {}) => mt[renk + r + JSON.stringify(ek)] ||= new T.MeshStandardMaterial({ color: renk, roughness: r, ...ek });
const ag = (g, mat, p, x = 0, y = 0, z = 0, s, d) => { const a = new T.Mesh(g, mat); a.position.set(x, y, z); if (s) Array.isArray(s) ? a.scale.set(...s) : a.scale.setScalar(s); if (d) a.rotation.set(...d); a.castShadow = true; a.receiveShadow = true; p.add(a); return a };
const KURE = new T.SphereGeometry(1, 28, 20), KONI = new T.ConeGeometry(1, 1, 20), SIL = new T.CylinderGeometry(1, 1, 1, 28), YARIM = new T.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
const kaps = (r, l) => new T.CapsuleGeometry(r, l, 8, 18), kutu = (w, h, d, r = .08) => new RoundedBoxGeometry(w, h, d, 4, r);
const boru = (n, r, seg = 24) => new T.TubeGeometry(new T.CatmullRomCurve3(n.map(p => new T.Vector3(...p))), seg, r, 12);
const grup = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g };

const KOYU = "#1d1626", BEYAZ = "#fffaf0";
/* Gözler: her biri kapağıyla ayrı grup, surat değişince ölçeklenir */
function goz(bas, dx, y, z, r, { ak = BEYAZ, bebek = KOYU, kapak, oran = .52 } = {}) {
  return [-1, 1].map(s => {
    const g = grup(bas, s * dx, y, z); ag(KURE, m(ak, .25), g, 0, 0, 0, r);
    const b = grup(g); ag(KURE, m(bebek, .15), b, -s * r * .12, 0, r * .62, r * oran); ag(KURE, m("#ffffff", .1, { emissive: "#ffffff", emissiveIntensity: .5 }), b, -s * r * .12 + r * .16, r * .2, r * 1.08, r * .13);
    const k = grup(g); ag(YARIM, m(kapak || ak, .8), k, 0, 0, 0, r * 1.08); k.rotation.x = -.95; return { g, b, k, s };
  });
}
/* Ağız: beş hâl, biri görünür */
function agiz(bas, y, z, s = 1, renk = KOYU) {
  const g = grup(bas, 0, y, z); g.scale.setScalar(s); const M = m(renk, .6), h = {};
  h.duz = ag(new T.TorusGeometry(.09, .016, 8, 20, Math.PI), M, g, 0, .03, 0, 1, [0, 0, Math.PI]);
  const si = h.sirit = grup(g); const yr = new T.Shape(); yr.moveTo(-.17, .05); yr.quadraticCurveTo(0, .1, .17, .05); yr.quadraticCurveTo(.12, -.13, 0, -.13); yr.quadraticCurveTo(-.12, -.13, -.17, .05);
  ag(new T.ExtrudeGeometry(yr, { depth: .02, bevelEnabled: false }), M, si); ag(kutu(.27, .055, .02, .01), m(BEYAZ, .3), si, 0, .035, .022);
  h.islik = ag(new T.TorusGeometry(.035, .02, 8, 16), M, g, .03, 0, .02);
  h.sok = ag(KURE, M, g, 0, -.03, 0, [.075, .11, .03]);
  h.kiz = ag(new T.TorusGeometry(.09, .018, 8, 20, Math.PI), M, g, 0, -.06, 0);
  return h;
}
const kol = (ust, renk, x, y, el = renk, r = .1) => [-1, 1].map(s => { // omuzdan masaya
  const g = grup(ust, s * x, y, .05); ag(boru([[0, 0, 0], [s * .16, -.22, .22], [s * -.02, -.28, .56], [s * -(x - .2), -.2, .74]], r), m(renk), g); ag(KURE, m(el), g, s * -(x - .2), -.2, .76, r * 1.45); return g });
const papyon = (ust, renk, y, z, s = 1) => { const g = grup(ust, 0, y, z); g.scale.setScalar(s); [-1, 1].forEach(k => ag(KONI, m(renk, .6), g, k * .11, 0, 0, [.1, .2, .06], [0, 0, k * Math.PI / 2])); ag(KURE, m(renk, .5), g, 0, 0, .02, .05) };

const YAP = [
  /* Huhu: baykuş, monokl, hardal papyon */
  (u, B) => { const g = "#6d5078", a = "#e6cfa0";
    ag(KURE, m(g), u, 0, .48, 0, [.54, .66, .48]); ag(KURE, m(a), u, 0, .42, .16, [.4, .5, .36]);
    for (let i = 0; i < 3; i++) for (let j = -1; j < 2; j++) ag(KURE, m("#b98f5c"), u, j * .16 + (i % 2) * .07 - .03, .32 + i * .15, .5 - i * .012 - Math.abs(j) * .05, [.05, .035, .03]);
    [-1, 1].forEach(s => ag(KURE, m("#513a5c"), u, s * .5, .48, .1, [.13, .42, .32], [.35, 0, s * .22])); papyon(u, "#f0b93a", .86, .42, 1.1);
    B.position.y = 1.18; ag(KURE, m(g), B, 0, .08, 0, [.6, .5, .48]); [-1, 1].forEach(s => { ag(KONI, m("#513a5c"), B, s * .4, .5, 0, [.13, .42, .1], [0, 0, -s * .45]); ag(KURE, m(a), B, s * .23, .1, .3, [.29, .3, .17]) });
    ag(KONI, m("#f08a3c", .5), B, 0, -.04, .55, [.08, .24, .1], [2.5, 0, 0]);
    ag(new T.TorusGeometry(.225, .022, 10, 32), m("#f0b93a", .25, { metalness: .8 }), B, .23, .12, .5); ag(boru([[.44, .1, .46], [.52, -.2, .4], [.45, -.5, .3]], .009), m("#f0b93a", .25, { metalness: .8 }), B);
    return { goz: goz(B, .23, .12, .4, .17, { ak: "#ffd76a", kapak: g }), agiz: agiz(B, -.27, .42, .8), tepe: 1.95 } },
  /* Mürekkep: ahtapot, melon şapka */
  (u, B) => { const g = "#e4604f", k = "#c2443c", v = "#ffc3a6";
    ag(KURE, m(g), u, 0, .3, 0, [.44, .42, .4]);
    for (let i = 0; i < 6; i++) { const a = (i - 2.5) * .62, x = Math.sin(a), z = Math.cos(a); const e = [x * .78 + (x < 0 ? .1 : -.1), .7, z * .8]; ag(boru([[x * .25, .35, z * .22], [x * .66, .3, z * .5], [x * .86, .5, z * .72], e], .1), m(i % 2 ? g : k), u); ag(KURE, m(i % 2 ? g : k), u, ...e, .1); for (let j = 0; j < 3; j++) ag(KURE, m(v), u, x * (.8 + j * .035), .42 + j * .1, z * (.7 + j * .05) + .07, .035) }
    B.position.y = .78; ag(KURE, m(g), B, 0, .32, -.06, [.56, .62, .52]); [[.36, .62, .2, .07], [-.4, .5, .22, .05], [.1, .82, .3, .06]].forEach(([x, y, z, r]) => ag(KURE, m(k), B, x, y, z, r));
    ag(SIL, m("#2d2438", .6), B, 0, .8, -.06, [.52, .04, .5], [-.08, 0, .1]); ag(YARIM, m("#2d2438", .6), B, 0, .8, -.06, [.35, .36, .34], [-.08, 0, .1]); ag(SIL, m("#4fc2b0", .6), B, 0, .85, -.06, [.355, .07, .345], [-.08, 0, .1]);
    [-1, 1].forEach(s => ag(KURE, m("#f58b77"), B, s * .36, .12, .36, [.09, .06, .05]));
    return { goz: goz(B, .2, .34, .4, .165, { kapak: k }), agiz: agiz(B, .04, .45, 1.05), tepe: 2.2, kolsuz: 1 } },
  /* Dişlek: timsah, yelek, uzun çene */
  (u, B) => { const g = "#5a9a58", a = "#d9dd93", y = "#7a3f93";
    ag(kaps(.42, .42), m(g), u, 0, .5, 0, [1, 1, .88]); ag(KURE, m(a), u, 0, .48, .14, [.33, .5, .3]); [-1, 1].forEach(s => ag(KURE, m(y), u, s * .23, .46, .05, [.27, .5, .41])); [0, 1, 2].forEach(i => ag(KURE, m("#f0b93a", .3, { metalness: .7 }), u, 0, .28 + i * .16, .45 - i * .005, .03)); papyon(u, "#e4604f", .84, .38);
    B.position.y = 1.12; ag(KURE, m(g), B, 0, .1, -.04, [.42, .36, .38]);
    ag(kutu(.5, .17, .62, .08), m(g), B, 0, .06, .4); const c = grup(B, 0, -.05, .12); ag(kutu(.44, .11, .58, .05), m(a), c, 0, -.03, .28);
    [-1, 1].forEach(s => { for (let i = 0; i < 4; i++) ag(KONI, m(BEYAZ, .3), B, s * .215, -.055, .28 + i * .125, [.032, .09, .032], [Math.PI, 0, 0]); ag(KURE, m("#437a44"), B, s * .1, .16, .66, [.045, .03, .045]); ag(KURE, m(g), B, s * .2, .36, .08, [.17, .17, .17]) });
    for (let i = 0; i < 3; i++) ag(KONI, m("#437a44"), B, 0, .42 - i * .13, -.24 - i * .08, [.07, .15, .1], [-.5 - i * .4, 0, 0]);
    ag(SIL, m("#2d2438", .55), B, .04, .56, -.06, [.24, .03, .24], [0, 0, -.14]); ag(SIL, m("#2d2438", .55), B, .07, .72, -.06, [.155, .32, .155], [0, 0, -.14]); ag(SIL, m("#e4604f", .55), B, .05, .61, -.06, [.16, .07, .16], [0, 0, -.14]);
    return { goz: goz(B, .2, .39, .15, .125, { ak: "#fff2b8", kapak: "#437a44" }), agiz: agiz(B, .055, .722, .8), cene: c, kol: kol(u, g, .4, .72), tepe: 2.2 } },
  /* Diken: saksıda kaktüs, tepesinde çiçek */
  (u, B) => { const g = "#3f9a6c", k = "#2f7a55";
    ag(new T.CylinderGeometry(.46, .34, .42, 28), m("#c8693c", .9), u, 0, .12, 0); ag(SIL, m("#d97b4a", .9), u, 0, .34, 0, [.51, .11, .51]); ag(SIL, m("#4a2f22"), u, 0, .4, 0, [.44, .02, .44]);
    ag(kaps(.37, .7), m(g), u, 0, .92, 0); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; ag(kaps(.028, .72), m(k), u, Math.sin(a) * .36, .92, Math.cos(a) * .36) }
    [[-1, .78, .32], [1, .95, .26]].forEach(([s, y, h]) => ag(boru([[s * .3, y, 0], [s * .58, y, .04], [s * .66, y + .12, .05], [s * .66, y + h + .1, .05]], .12), m(g), u)); [[-1, 1.2], [1, 1.31]].forEach(([s, y]) => ag(KURE, m(g), u, s * .66, y, .05, .12));
    B.position.y = 1.02; for (let i = 0; i < 30; i++) { const a = (Math.floor(i / 3) + .5) / 10 * 6.283, y = -.38 + (i % 3) * .3; if (Math.cos(a) > .7 && y > -.3) continue; const d = grup(B, 0, y, 0); d.rotation.y = a; ag(KONI, m("#f6ecc6", .5), d, 0, 0, .4, [.016, .1, .016], [Math.PI / 2, 0, 0]) }
    const c = grup(B, .08, .62, 0); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; ag(KURE, m("#f06a9b", .6), c, Math.sin(a) * .14, .04, Math.cos(a) * .14, [.1, .05, .1], [0, a, .3]) } ag(KURE, m("#f0b93a"), c, 0, .08, 0, .075);
    return { goz: goz(B, .14, .22, .3, .115, { kapak: k }), agiz: agiz(B, .02, .375, .95), tepe: 2, kolsuz: 1 } },
  /* Tırtık: rakun, kasa bekçisi siperliği */
  (u, B) => { const g = "#8f94a8", k = "#3b3a4d", a = "#e8e6ee";
    ag(KURE, m(g), u, 0, .42, 0, [.48, .58, .42]); ag(KURE, m(a), u, 0, .4, .16, [.33, .44, .3]); const q = boru([[.3, .2, -.2], [.75, .3, -.35], [.95, .8, -.3], [.85, 1.15, -.25]], .15, 30); ag(q, m(g), u); [.25, .5, .75].forEach(t => { const p = q.parameters.path.getPointAt(t); ag(KURE, m(k), u, p.x, p.y, p.z, [.165, .11, .165]) }); ag(KURE, m(k), u, .85, 1.17, -.25, .15);
    B.position.y = 1.12; ag(KURE, m(g), B, 0, .1, 0, [.52, .43, .42]); [-1, 1].forEach(s => { ag(KURE, m(g), B, s * .36, .46, -.02, [.15, .18, .08]); ag(KURE, m("#e8a0a8"), B, s * .36, .46, .04, [.09, .11, .04]); ag(KURE, m(k), B, s * .22, .1, .27, [.23, .15, .16], [0, 0, -s * .28]); ag(KURE, m(a), B, s * .36, -.07, .22, [.14, .13, .14]) });
    ag(KURE, m(a), B, 0, -.06, .36, [.18, .13, .17]); ag(KURE, m(KOYU, .2), B, 0, .03, .53, [.065, .05, .05]);
    ag(new T.TorusGeometry(.47, .035, 10, 40), m("#2b7a6c"), B, 0, .3, 0, [1, .84, 1.6], [Math.PI / 2 - .12, 0, 0]); const s = ag(new T.CylinderGeometry(.62, .62, .03, 32, 1, false, -.95, 1.9), m("#4fd3b4", .15, { transparent: true, opacity: .72 }), B, 0, .29, .12, 1, [.22, 0, 0]); s.castShadow = false;
    return { goz: goz(B, .19, .12, .35, .115, { kapak: k }), agiz: agiz(B, -.11, .53, .75), kol: kol(u, g, .42, .68, k), tepe: 1.95 } },
  /* Kaptan: mors, dişler ve şapka */
  (u, B) => { const g = "#8a6470", a = "#c79f98";
    ag(KURE, m("#28446e"), u, 0, .42, -.02, [.64, .64, .54]); ag(KURE, m(BEYAZ), u, 0, .46, .1, [.36, .54, .46]); [-1, 1].forEach(s => [0, 1].forEach(i => ag(KURE, m("#f0b93a", .3, { metalness: .8 }), u, s * .24, .3 + i * .2, .5 - i * .03, .042)));
    B.position.y = 1.14; ag(KURE, m(g), B, 0, .1, 0, [.52, .46, .44]); [-1, 1].forEach(s => { ag(KURE, m(a), B, s * .15, -.05, .37, [.2, .15, .16]); ag(new T.ConeGeometry(.06, .46, 14), m("#fff3d4", .3), B, s * .15, -.33, .42, 1, [Math.PI + .1, 0, s * -.06]); for (let i = 0; i < 3; i++) ag(kaps(.007, .2), m("#4a333d"), B, s * .33, -.03 - i * .05, .44, 1, [0, 0, s * (1.35 - i * .22)]) }); ag(KURE, m(KOYU, .2), B, 0, .06, .5, [.09, .055, .05]);
    ag(SIL, m(BEYAZ), B, 0, .52, -.03, [.44, .17, .42], [-.1, 0, 0]); ag(SIL, m("#28446e"), B, 0, .43, 0, [.41, .1, .39], [-.1, 0, 0]); ag(KURE, m("#1d1626", .3), B, 0, .39, .32, [.3, .025, .17], [.25, 0, 0]); ag(KURE, m("#f0b93a", .3, { metalness: .8 }), B, 0, .5, .4, [.07, .07, .03]);
    return { goz: goz(B, .19, .2, .34, .1, { kapak: g }), agiz: agiz(B, -.19, .46, .7), kol: kol(u, "#28446e", .52, .68, g, .12), tepe: 2 } },
  /* Pembe: flamingo, uzun boyun, tüylü atkı */
  (u, B) => { const g = "#f28aa6", k = "#d9638a";
    ag(KURE, m(g), u, 0, .36, -.05, [.44, .44, .52]); [-1, 1].forEach(s => { ag(KURE, m(k), u, s * .38, .4, -.02, [.12, .32, .42], [.3, 0, s * .15]) }); for (let i = -1; i < 2; i++) ag(KURE, m(k), u, i * .14, .5, -.55, [.08, .1, .28], [.7, i * -.3, 0]);
    ag(boru([[0, .55, .2], [0, .85, .42], [0, 1.15, .22], [0, 1.42, -.02], [0, 1.68, .06]], .115, 40), m(g), u);
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; ag(KURE, m(i % 2 ? "#4fc2b0" : "#73dccb", .95), u, Math.sin(a) * .27, .72 + Math.cos(a) * -.06, .24 + Math.cos(a) * .24, .115) }
    B.position.set(0, 1.72, .08); ag(KURE, m(g), B, 0, .02, .02, [.25, .24, .28]); ag(boru([[0, .02, .24], [0, .01, .42], [0, -.07, .55]], .085), m("#ffe7dc", .4), B); ag(KONI, m(KOYU, .3), B, 0, -.15, .57, [.085, .22, .085], [2.95, 0, 0]);
    for (let i = -1; i < 2; i++) ag(KURE, m(k), B, i * .07, .29, -.04, [.035, .16, .05], [-.2, 0, -i * .45]);
    return { goz: goz(B, .16, .07, .15, .105, { kapak: k }), agiz: agiz(B, -.17, .17, .5), tepe: 2.3, kanat: 1 } },
  /* Paslı: teneke robot */
  (u, B) => { const g = "#5f9aa3", k = "#c8693c", M = { metalness: .55 };
    ag(kutu(.84, .78, .62, .12), m(g, .45, M), u, 0, .42, 0); ag(kutu(.5, .36, .04, .04), m("#2d3f48", .4), u, 0, .46, .31); ag(SIL, m(BEYAZ, .4), u, -.1, .48, .335, [.11, .02, .11], [Math.PI / 2, 0, 0]); ag(kutu(.015, .09, .02, .004), m("#e4604f"), u, -.08, .51, .35, 1, [0, 0, -.6]); ["#e4604f", "#f0b93a", "#7ad67a"].forEach((r, i) => ag(KURE, m(r, .3, { emissive: r, emissiveIntensity: .6 }), u, .13, .57 - i * .1, .335, .035)); [[-.36, .1], [.36, .1], [-.36, .74], [.36, .74]].forEach(([x, y]) => ag(KURE, m(k, .5, M), u, x, y, .3, .03));
    ag(SIL, m("#8fa5a8", .3, { metalness: .9 }), u, 0, .88, 0, [.13, .16, .13]);
    B.position.y = 1.1; ag(kutu(.86, .62, .62, .14), m(g, .45, M), B, 0, .16, 0); ag(kutu(.7, .42, .04, .06), m("#2d3f48", .4), B, 0, .17, .31); [-1, 1].forEach(s => { ag(SIL, m(k, .5, M), B, s * .46, .16, 0, [.12, .1, .12], [0, 0, Math.PI / 2]) }); ag(SIL, m("#8fa5a8", .3, { metalness: .9 }), B, 0, .6, 0, [.018, .3, .018]); ag(KURE, m("#ff7a4a", .3, { emissive: "#ff5a2a", emissiveIntensity: 1.4 }), B, 0, .78, 0, .075); ag(YARIM, m(k, .5, M), B, 0, .45, 0, [.13, .08, .13]);
    return { goz: goz(B, .18, .24, .3, .11, { ak: "#ffe27a", kapak: g, oran: .45 }), agiz: agiz(B, .055, .335, .85, "#7ff0dc"), kol: kol(u, "#8fa5a8", .46, .66, k, .075), tepe: 2.05 } }];

/* Her suratın pozu: [göz açıklığı (kapak), göz ölçeği y, ağız] */
export const SURAT = {
  duz: { k: -.95, g: 1, a: "duz" }, sirit: { k: -.55, g: .8, a: "sirit" }, ter: { k: -1.15, g: 1.08, a: "kiz" }, islik: { k: -.9, g: 1, a: "islik", yan: 1 },
  kiz: { k: -.25, g: .85, a: "kiz", kas: 1 }, sok: { k: -1.5, g: 1.25, a: "sok" }, goz: { k: -.95, g: 1, a: "sirit", kirp: 1 } };

export function karakterYap(no) {
  const kok = new T.Group(), ust = grup(kok, 0, 1.02, 0), bas = grup(ust), p = YAP[no](ust, bas);
  p.tepeY = 1.02 + p.tepe; Object.assign(p, { kok, ust, bas, no, faz: Math.random() * 9, kirpT: 1 + Math.random() * 3, bakX: 0, bakY: 0, surat: "duz" });
  p.basY = bas.position.y; suratYap(p, "duz"); return p;
}
export function suratYap(p, ad) { p.surat = SURAT[ad] ? ad : "duz"; const s = SURAT[p.surat]; for (const k in p.agiz) p.agiz[k].visible = k === s.a }
/* Her karede: nefes, göz kırpma, bakış, surat hareketi */
export function karakterOyna(p, t, dt, az) {
  const s = SURAT[p.surat], y = 1 - Math.exp(-dt * 12), k = (a, h) => a + (h - a) * y, f = t + p.faz;
  p.kirpT -= dt; if (p.kirpT < -.13) p.kirpT = 1.8 + Math.random() * 3.5;
  const kap = p.kirpT < 0;
  p.goz.forEach(g => { g.k.rotation.x = kap || (s.kirp && g.s > 0) ? .35 : k(g.k.rotation.x, s.k); g.k.rotation.z = k(g.k.rotation.z, s.kas ? g.s * .42 : 0); g.g.scale.y = k(g.g.scale.y, s.g); g.b.rotation.y = k(g.b.rotation.y, s.yan ? .65 : p.bakX); g.b.rotation.x = k(g.b.rotation.x, s.yan ? -.4 : p.bakY) });
  const n = az ? 0 : 1; p.ust.scale.y = 1 + Math.sin(f * 1.9) * .012 * n; p.ust.rotation.z = Math.sin(f * .8) * .022 * n + (p.surat === "kiz" ? Math.sin(t * 38) * .02 * n : 0);
  p.bas.rotation.y = k(p.bas.rotation.y, p.bakX * .8 + (s.yan ? .3 : 0)); p.bas.rotation.x = k(p.bas.rotation.x, p.surat === "ter" ? .12 : p.surat === "sok" ? -.14 : p.bakY * .4); p.bas.rotation.z = k(p.bas.rotation.z, p.surat === "sirit" ? .1 : p.surat === "goz" ? -.14 : 0);
  p.bas.position.y = p.basY + (p.surat === "sok" ? .07 : 0) + (p.surat === "sirit" ? Math.abs(Math.sin(t * 9)) * .03 * n : 0) + Math.sin(f * 1.9 + .6) * .01 * n;
  if (p.cene) p.cene.rotation.x = k(p.cene.rotation.x, p.surat === "sok" ? .5 : p.surat === "sirit" ? .2 + Math.sin(t * 9) * .06 * n : .02);
}
const HAY = new T.MeshStandardMaterial({ color: "#bfe6ff", emissive: "#5aa6d8", emissiveIntensity: .45, transparent: true, opacity: .34, roughness: .5, depthWrite: false });
const HAYG = new T.MeshStandardMaterial({ color: "#1b2c48", transparent: true, opacity: .75 });
/* Düşen oyuncunun hayaleti: aynı karakter, saydam */
export function hayaletYap(no) { const p = karakterYap(no), g = new Set(p.goz.flatMap(e => e.b.children)); const a = new Set(); Object.values(p.agiz).forEach(x => x.traverse(y => a.add(y))); p.kok.traverse(o => { if (o.isMesh) { o.material = g.has(o) || a.has(o) ? HAYG : HAY; o.castShadow = false } }); p.hayalet = true; return p }
export { m, ag, grup, kutu, KURE, SIL, KONI };
