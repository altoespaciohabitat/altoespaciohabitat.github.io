// Visor de Omnivitalia Capital Norte. Funciona sin internet: abre index.html con doble clic.
{
const $ = i => document.getElementById(i), dos = i => String(i).padStart(2, '0'), mod = (a, n) => (a % n + n) % n, N = 12, NIV = { 1: 11, 2: 13 };
const S = { m: 'm3', n: null, t: 2, giro: 0, p: 0 }; let sobre = null, dib = null, pedida = '', previa = null, t0 = 0;
const nombre = id => id === 'pb' ? 'Planta baja y plaza' : `Torre ${id[1]}, nivel ${id.slice(3)}`;
const cache = new Map();
function img(src) { if (cache.has(src)) return cache.get(src); const im = new Image(); cache.set(src, im); im.onload = () => { if (src === pedida) pinta(); }; im.src = src; return im; }
const cv = $('cv'), g = cv.getContext('2d'), cap = document.createElement('canvas'), gc = cap.getContext('2d');
const traza = (c, p, b) => { c.beginPath(); p.forEach(([u, v], i) => c[i ? 'lineTo' : 'moveTo'](b.x + u * b.w, b.y + v * b.h)); c.closePath(); };
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
function pinta() {
  if (S.m !== 'torre') return; const W = cv.clientWidth, H = cv.clientHeight; if (!W) return;
  const i = mod(Math.round(S.giro * N), N), src = `giro/${dos(i)}.webp`, im = img(src);
  if (src !== pedida) { const a = pedida && cache.get(pedida); if (a && a.naturalWidth) { previa = a; t0 = performance.now(); } pedida = src; }
  $('carga').hidden = !!im.naturalWidth; if (!im.naturalWidth) return;
  const d = Math.min(devicePixelRatio || 1, 2), cw = Math.round(W * d), ch = Math.round(H * d); if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  g.setTransform(d, 0, 0, d, 0, 0); g.imageSmoothingQuality = 'high';
  // la foto llena el marco: en pantallas anchas se recorta cielo y primer plano
  const f = Math.max(W, Math.min(H, W * 1.25)) , l = Math.max(f, Math.min(H, W)), w = l, h = l, x = (W - w) / 2, y = h > H ? -(h - H) * .62 : (H - h) / 2, b = { x, y, w, h };
  if (y > 0) { g.drawImage(im, 0, 0, im.naturalWidth, 2, x, 0, w, y + 1); g.drawImage(im, 0, im.naturalHeight - 2, im.naturalWidth, 2, x, y + h - 1, w, y + 2); }
  const k = previa && !quieto ? Math.min(1, (performance.now() - t0) / 180) : 1;
  if (k < 1) g.drawImage(previa, x, y, w, h); g.globalAlpha = k; g.drawImage(im, x, y, w, h); g.globalAlpha = 1;
  dib = { z: ZONAS[i], b }; if (k < 1) { requestAnimationFrame(pinta); return; } previa = null;
  const id = sobre ?? S.n; if (id) resalta(ZONAS[i], id, b, d);
}
function resalta(z, id, b, d) {
  const k = z.findIndex(v => v[0] === id); if (k < 0) return;
  cap.width = cv.width; cap.height = cv.height; gc.setTransform(d, 0, 0, d, 0, 0); traza(gc, z[k][1], b); gc.fillStyle = '#ff7a2e80'; gc.fill(); gc.lineWidth = 2; gc.strokeStyle = '#fff'; gc.stroke();
  gc.globalCompositeOperation = 'destination-out'; gc.fillStyle = '#000'; for (let j = 0; j < k; j++) { traza(gc, z[j][1], b); gc.fill(); } gc.globalCompositeOperation = 'source-over';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cap, 0, 0); g.restore();
  const p = z[k][1], xs = p.map(v => v[0]), ys = p.map(v => v[1]); rotulo(nombre(id), b.x + Math.max(...xs) * b.w + 76, b.y + (Math.min(...ys) + Math.max(...ys)) / 2 * b.h, 0);
}
function rotulo(t, x, y, an) {
  g.font = `600 ${an && an < 60 ? 11 : 14}px "Avenir Next",system-ui,sans-serif`; let ls = [t];
  if (an && g.measureText(t).width > an - 14) ls = t.split(' ').reduce((a, p) => { const q = a.length ? a[a.length - 1] + ' ' + p : p; if (a.length && g.measureText(q).width <= an - 14) a[a.length - 1] = q; else a.push(p); return a; }, []);
  const w = Math.max(...ls.map(l => g.measureText(l).width)) + (an && an < 60 ? 6 : 14), h = ls.length * 17 + 8; x = Math.max(w / 2 + 4, Math.min(cv.clientWidth - w / 2 - 4, x));
  g.fillStyle = '#2c2622e6'; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 6); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; ls.forEach((l, i) => g.fillText(l, x, y + (i - (ls.length - 1) / 2) * 17 + 1));
}
const dentro = (p, u, v) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [q, r] = p[j]; if (b > v !== r > v && u < (q - a) * (v - b) / (r - b) + a) c = !c; } return c; };
function busca(e) { if (!dib) return null; const r = cv.getBoundingClientRect(), u = (e.clientX - r.left - dib.b.x) / dib.b.w, v = (e.clientY - r.top - dib.b.y) / dib.b.h, h = dib.z.find(q => dentro(q[1], u, v)); return h ? h[0] : null; }
let ges = null;
cv.onpointerdown = e => { if (e.button) return; ges = { x: e.clientX, y: e.clientY, g: S.giro, mov: false }; cv.setPointerCapture(e.pointerId); };
cv.onpointermove = e => {
  if (!ges) { if (e.pointerType === 'mouse') { const h = busca(e); if (h !== sobre) { sobre = h; cv.style.cursor = h ? 'pointer' : ''; pinta(); } } return; }
  const dx = e.clientX - ges.x; if (Math.hypot(dx, e.clientY - ges.y) > 7) ges.mov = true; if (!ges.mov) return;
  sobre = null; cv.classList.add('g'); S.giro = ges.g - dx / Math.max(320, cv.clientWidth * .8); pinta();
};
cv.onpointerup = e => { const q = ges; ges = null; cv.classList.remove('g'); if (q && !q.mov) { const h = busca(e); if (h) { S.n = h; if (h !== 'pb') S.t = +h[1]; sobre = null; ve('torre'); } } };
cv.onpointercancel = () => { ges = null; cv.classList.remove('g'); };
cv.onpointerleave = () => { if (sobre && !ges) { sobre = null; pinta(); } };
const gira = s => { if (S.m === 'm3') M3?.gira(s); else if (S.m === 'pano') { V.y += s * 20; mira(); } else { S.giro = (Math.round(S.giro * N) + s) / N; pinta(); } };
cv.onkeydown = $('pano').onkeydown = e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); gira(s); } };
$('izq').onclick = () => gira(-1); $('der').onclick = () => gira(1);
// vista 360°: cubo de seis imágenes
const V = window.V360_ = { y: 0, x: 0, ve: () => mira() }, CARAS = ['', 'rotateY(-90deg)', 'rotateY(180deg)', 'rotateY(90deg)', 'rotateX(-90deg)', 'rotateX(90deg)'] /* frente, derecha, atrás, izquierda, techo, piso */;
let PG = null; try { PG = Pano360($('pano')); } catch (e) { PG = null; }   // si no hay tarjeta de video, queda el cubo de imágenes
function mira() { V.x = Math.max(-75, Math.min(75, V.x)); const pp = Math.max($('pano').clientHeight * .6, $('pano').clientWidth * .46); if (PG) return PG.mira(V.y, V.x, pp); $('pano').style.perspective = pp + 'px'; $('cubo').style.transform = `translateZ(${pp}px) rotateX(${-V.x}deg) rotateY(${V.y}deg)`; }
function cubo() {
  if ($('cubo').dataset.p !== String(S.p)) {
    $('cubo').dataset.p = S.p; V.y = V.x = 0; let k = 0; const p0 = S.p; $('carga').hidden = false;
    $('cubo').replaceChildren(...CARAS.map((t, i) => { const m = new Image(); m.alt = ''; m.draggable = false; m.onload = () => { if (++k < 6 || p0 !== S.p) return; $('carga').hidden = true; if (PG) try { PG.pon([...$('cubo').children]); $('cubo').style.visibility = 'hidden'; mira(); } catch (e) { PG.el.remove(); PG = null; $('cubo').style.visibility = ''; mira(); } }; m.src = `pano/${S.p}-${i}.webp`; m.style.transform = `${t} translateZ(-512px)`; return m; }));
  } mira();
  for (const b of document.querySelectorAll('[data-p]')) b.setAttribute('aria-pressed', +b.dataset.p === S.p);
}
let gp = null; const pa = $('pano');
pa.onpointerdown = e => { gp = { x: e.clientX, y: e.clientY, a: V.y, b: V.x }; pa.setPointerCapture(e.pointerId); pa.classList.add('g'); };
pa.onpointermove = e => { if (!gp) return; V.y = gp.a - (e.clientX - gp.x) * .16; V.x = gp.b - (e.clientY - gp.y) * .13; mira(); };
pa.onpointerup = pa.onpointercancel = () => { gp = null; pa.classList.remove('g'); };
for (const b of $('puntos').children) b.onclick = () => { S.p = +b.dataset.p; cubo(); };
// modelo 3D: se carga una vez; si el equipo no puede con él, quedan las fotos
let M3 = null, pide3 = null;
function sin3() { pide3 = 'no'; M3 = null; $('m3').replaceChildren(); document.querySelector('[data-m=m3]').hidden = true; if (S.m === 'm3') ve('torre'); }
function modelo() {
  if (pide3) return; $('carga').textContent = 'Cargando modelo 3D…'; $('carga').hidden = false; pide3 = 'si';
  Promise.resolve().then(() => Modelo3D($('m3'), { toca: h => { S.n = h; if (h !== 'pb') S.t = +h[1]; ve('m3'); }, falla: sin3,
    cuadro: p => { const r = $('rot'); r.hidden = !p || S.m !== 'm3'; if (p) { r.textContent = nombre(p.id); const w = $('m3').clientWidth, a = r.offsetWidth; r.style.transform = `translate(${Math.max(6, Math.min(w - a - 6, p.x - a / 2))}px,${Math.max(6, p.y - 58)}px)`; } } }))
    .then(m => { M3 = m; ve(S.m); }, e => { console.warn(e); sin3(); });
}
let hora = 'dia';
for (const b of $('vistas').children) b.onclick = () => M3?.ir(b.dataset.v);
for (const b of $('luces').children) b.onclick = () => { hora = b.dataset.l; M3?.luz(hora); ve('m3'); };
$('mas').onclick = () => M3?.acerca(.75); $('men').onclick = () => M3?.acerca(1.33);
// panel
function niveles() { $('sN').replaceChildren(new Option('Todos los niveles', ''), ...Array.from({ length: NIV[S.t] }, (_, i) => new Option(`Nivel ${NIV[S.t] - i}`, `t${S.t}-${NIV[S.t] - i}`)), new Option('Planta baja y plaza', 'pb')); $('sN').value = S.n || ''; }
function ve(m) {
  S.m = m; $('esc').dataset.v = m; const P = m === 'pano', L = S.n && S.n !== 'pb'; niveles(); $('sT').value = S.t;
  for (const b of document.querySelectorAll('[data-m]')) b.setAttribute('aria-pressed', b.dataset.m === m);
  const X = m === 'm3', listo = X && M3; $('m3').hidden = !X; $('vistas').hidden = $('luces').hidden = $('mas').hidden = $('men').hidden = !listo; for (const b of $('luces').children) b.setAttribute('aria-pressed', b.dataset.l === hora); M3?.activo(X); if (X) M3?.marca(S.n); else $('rot').hidden = true;
  cv.hidden = P || X; pa.hidden = $('puntos').hidden = !P;
  $('pista').textContent = P ? 'Arrastra para mirar alrededor.' : X ? 'Arrastra para girar. Acerca con dos dedos o la rueda. Toca un nivel.' : 'Arrastra para girar. Toca un nivel.'; $('sello').textContent = X ? 'Modelo ilustrativo' : P ? 'Propuesta conceptual. Imagen ilustrativa' : 'Imagen ilustrativa';
  $('donde').textContent = S.n === 'pb' ? 'Conjunto' : `Torre ${S.t}`; $('nom').textContent = P ? 'Consultorio' : S.n === 'pb' ? 'Planta baja y plaza' : L ? `Nivel ${S.n.slice(3)}` : `${NIV[S.t]} niveles`;
  const pc = 'Dato por confirmar', f = S.n === 'pb' && !P ? [['Uso', 'Área comercial y acceso'], ['Superficie', pc]] : [['Niveles de la torre', NIV[S.t]], ['Consultorios por nivel', pc], ['Superficie', pc], ['Precio', pc], ['Disponibilidad', pc]];
  $('dat').replaceChildren(...f.map(([a, b]) => { const d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = a; v.textContent = b; if (b === pc) v.className = 'pc'; d.append(t, v); return d; }));
  $('acc').textContent = P ? 'Ver las torres' : 'Entrar al consultorio'; $('acc').onclick = () => { if (!P && S.n === 'pb') S.n = null; ve(P ? 'm3' : 'pano'); }; $('volver').hidden = true;
  if (P) cubo(); else if (X) { $('carga').hidden = !!M3; modelo(); } else { $('carga').hidden = true; pinta(); }
}
for (const b of document.querySelectorAll('[data-m]')) b.onclick = () => ve(b.dataset.m);
$('sT').onchange = () => { S.t = +$('sT').value; S.n = `t${S.t}-${Math.min(NIV[S.t], S.n && S.n !== 'pb' ? +S.n.slice(3) : 6)}`; ve(S.m); };
$('sN').onchange = () => { S.n = $('sN').value || null; ve(S.n === 'pb' && S.m === 'pano' ? 'm3' : S.m); };
// pantalla completa (con respaldo para iPhone)
function full(on) { $('esc').classList.toggle('grande', on); document.body.style.overflow = on ? 'hidden' : ''; $('full').setAttribute('aria-pressed', on); $('full').textContent = on ? 'Salir' : 'Ampliar'; if (on) $('esc').requestFullscreen?.().catch(() => {}); else if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
$('full').onclick = () => full(!$('esc').classList.contains('grande'));
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) full(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') { $('visor').hidden = true; if ($('esc').classList.contains('grande')) full(false); } });
// galería
const GAL = [['aerea-dia', 'Las dos torres, de día'], ['acceso-tarde', 'Acceso al atardecer'], ['consultorio', 'Consultorio. Propuesta conceptual'], ['plaza-tarde', 'Plaza entre torres']];
$('gal').append(...GAL.map(([n, t]) => { const b = document.createElement('button'), i = new Image(), s = document.createElement('span'); i.src = `fotos/${n}.webp`; i.alt = ''; s.textContent = `${t}. Imagen ilustrativa`; b.append(i, s); b.onclick = () => { const v = $('visor').querySelector('img'); v.src = i.src; v.alt = t; $('pie').textContent = s.textContent; $('visor').hidden = false; $('visor').querySelector('button').focus(); }; return b; }));
$('visor').onclick = e => { if (e.target.tagName !== 'IMG') $('visor').hidden = true; };
new ResizeObserver(() => S.m === 'pano' ? mira() : pinta()).observe(document.querySelector('.marco'));
ve('m3'); let k = 0; const pre = () => { if (k < N) { img(`giro/${dos(k++)}.webp`); setTimeout(pre, 60); } }; setTimeout(pre, 6000);
}
