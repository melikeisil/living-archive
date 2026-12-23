import * as THREE from 'three';
import * as ReactNS from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import htmMod from 'htm';

const React = ReactNS.default || ReactNS;
const { useRef, useMemo, useEffect, useSyncExternalStore } = React;
const html = (htmMod.default || htmMod).bind(React.createElement);
const A = window.ATELIER;
const damp = THREE.MathUtils.damp;
const useA = () => useSyncExternalStore(f => { A.subs.add(f); return () => A.subs.delete(f); }, () => A.v);
RectAreaLightUniformsLib.init();

/* ---------- layout of the hall ---------- */
const ARCH_Z = [3, -4.8, -10.8, -16.8, -22.8, -28.8];
const BAYS = [
  { p:[2.6,0,-0.9],  r:-0.72 }, { p:[-2.6,0,-7.9], r:0.72 }, { p:[2.6,0,-13.9], r:-0.72 },
  { p:[-2.6,0,-19.9], r:0.72 }, { p:[2.6,0,-25.9], r:-0.72 } ];
const CY = [1.55, 1.55, 1.35, 1.25, 1.25];
const DIST = [1.0, 1.1, 1.05, 1.05, 1.05];
const ACC = ['#e2b763', '#b9b3f2', '#ffb877', '#e6ecff', '#ee9db6'];

/* ---------- procedural texture helpers ---------- */
function rng(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function canvasTex(w, h, draw, { srgb = true, repeat } = {}){
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat){ t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const noiseTex = (seed, repeat, base = 128, amp = 60) => canvasTex(256, 256, (g, w, h) => {
  const r = rng(seed), img = g.createImageData(w, h);
  for (let i = 0; i < w*h; i++){ const v = base + (r() - .5)*amp; img.data[i*4] = img.data[i*4+1] = img.data[i*4+2] = v; img.data[i*4+3] = 255; }
  g.putImageData(img, 0, 0); g.globalAlpha = .18;
  for (let k = 0; k < 40; k++){ g.fillStyle = r() > .5 ? '#fff' : '#000'; g.beginPath(); g.arc(r()*w, r()*h, 10 + r()*40, 0, 7); g.fill(); }
}, { srgb:false, repeat });
const terrazzo = (repeat) => canvasTex(1024, 1024, (g, w) => {
  g.fillStyle = '#2c2329'; g.fillRect(0, 0, w, w); const r = rng(21);
  const cols = ['#efe6d8','#b9a9a2','#6b2a3c','#8c8594','#d8c7b4','#4a3b44'];
  for (let k = 0; k < 2600; k++){ g.fillStyle = cols[(r()*cols.length)|0]; g.globalAlpha = .55 + r()*.45; const x = r()*w, y = r()*w, s = 1.5 + r()*r()*9;
    g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++){ const a = j/5*Math.PI*2 + r(); g.lineTo(x + Math.cos(a)*s*(.6 + r()*.6), y + Math.sin(a)*s*(.6 + r()*.6)); } g.fill(); }
  g.globalAlpha = .5; g.strokeStyle = '#a58c62'; g.lineWidth = 3; for (let x = 0; x <= w; x += 512){ g.beginPath(); g.moveTo(x, 0); g.lineTo(x, w); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); }
}, { repeat });
const travertine = () => canvasTex(512, 512, (g, w) => {
  g.fillStyle = '#ddd2c2'; g.fillRect(0, 0, w, w); const r = rng(5);
  for (let k = 0; k < 140; k++){ g.strokeStyle = `rgba(150,128,104,${.08 + r()*.18})`; g.lineWidth = 1 + r()*3; const y = r()*w; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x*.02 + k)*4 + (r() - .5)*3); g.stroke(); }
  for (let k = 0; k < 260; k++){ g.fillStyle = `rgba(120,100,80,${r()*.25})`; g.fillRect(r()*w, r()*w, 2 + r()*8, 1 + r()*2); }
});

/* ---------- shared materials ---------- */
let MATS = null;
function useMats(){
  if (MATS) return MATS;
  return MATS = (() => {
    const plasterBump = noiseTex(3, [6, 6]);
    return {
      plaster: new THREE.MeshStandardMaterial({ color:'#cbbcaa', roughness:.9, bumpMap:plasterBump, bumpScale:1.2 }),
      wall: new THREE.MeshStandardMaterial({ color:'#3c1c27', roughness:.93, bumpMap:noiseTex(9, [10, 4]), bumpScale:1.5 }),
      ceil: new THREE.MeshStandardMaterial({ color:'#1b1317', roughness:1 }),
      trav: new THREE.MeshStandardMaterial({ map:travertine(), roughness:.62 }),
      brass: new THREE.MeshPhysicalMaterial({ color:'#c49a5c', metalness:1, roughness:.26, clearcoat:.4 }),
      silver: new THREE.MeshStandardMaterial({ color:'#cfd4de', metalness:1, roughness:.22 }),
      graphite: new THREE.MeshStandardMaterial({ color:'#2a2629', metalness:.6, roughness:.4 }),
      velvet: new THREE.MeshPhysicalMaterial({ color:'#4d1424', roughness:.95, sheen:1, sheenColor:new THREE.Color('#d9768f'), sheenRoughness:.45, side:THREE.DoubleSide }),
      sky: new THREE.MeshBasicMaterial({ color:new THREE.Color(1.9, 1.8, 2.2) }),
      xray: new THREE.MeshBasicMaterial({ color:'#b9b3f2', wireframe:true, transparent:true, opacity:.5 }),
      xline: new THREE.LineBasicMaterial({ color:'#b9b3f2' })
    };
  })();
}

/* ---------- architecture ---------- */
function archGeometry(){
  const W = 6.2, H = 9.2, R = 3.5, h = 4.2, s = new THREE.Shape();
  s.moveTo(-W, 0); s.lineTo(-R, 0); s.lineTo(-R, h); s.absarc(0, h, R, Math.PI, 0, true); s.lineTo(R, 0); s.lineTo(W, 0); s.lineTo(W, H); s.lineTo(-W, H); s.lineTo(-W, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth:.7, bevelEnabled:true, bevelThickness:.06, bevelSize:.06, bevelSegments:4, curveSegments:64 });
  g.translate(0, 0, -.35); return g;
}
function flutedColumn(){
  const s = new THREE.Shape(), N = 24, R = .3;
  for (let i = 0; i <= N*8; i++){ const a = i/(N*8)*Math.PI*2, r = R - .022*Math.pow(Math.abs(Math.sin(a*N/2)), .6); const x = Math.cos(a)*r, y = Math.sin(a)*r; i ? s.lineTo(x, y) : s.moveTo(x, y); }
  const g = new THREE.ExtrudeGeometry(s, { depth:4.0, bevelEnabled:false, curveSegments:4 }); g.rotateX(-Math.PI/2); g.translate(0, .32, 0);
  const prof = [[0,0],[.44,0],[.44,.12],[.38,.16],[.4,.2],[.34,.26],[.31,.32]].map(([x, y]) => new THREE.Vector2(x, y));
  const base = new THREE.LatheGeometry(prof, 48);
  const cap = new THREE.LatheGeometry([[0,0],[.31,0],[.36,.06],[.34,.1],[.46,.22],[.48,.3],[0,.3]].map(([x, y]) => new THREE.Vector2(x, y)), 48); cap.translate(0, 4.32, 0);
  return { shaft:g, base, cap };
}
function curtainGeometry(w, hgt, seed){
  const g = new THREE.PlaneGeometry(w, hgt, 90, 24), p = g.attributes.position, r = rng(seed), ph = [r()*6, r()*6, r()*6];
  for (let i = 0; i < p.count; i++){ const x = p.getX(i), y = p.getY(i), t = (hgt/2 - y)/hgt;
    p.setZ(i, Math.sin(x*14 + ph[0])*.09*(1 - t*.3) + Math.sin(x*5.3 + ph[1])*.07 + Math.sin(x*31 + ph[2])*.02); }
  g.computeVertexNormals(); return g;
}

function Hall({ mobile }){
  const M = useMats();
  const { size, viewport } = useThree();
  const d = useMemo(() => {
    const arch = archGeometry(), col = flutedColumn();
    const winTex = canvasTex(64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#d8d2ff'); gr.addColorStop(.5, '#eadcf0'); gr.addColorStop(1, '#ffe1c8'); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); });
    const win = new THREE.Shape(); win.moveTo(-3.4, 0); win.lineTo(3.4, 0); win.lineTo(3.4, 4.2); win.absarc(0, 4.2, 3.4, 0, Math.PI, false); win.lineTo(-3.4, 0);
    const winG = new THREE.ShapeGeometry(win, 48), uv = winG.attributes.uv, ps = winG.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (ps.getX(i) + 3.4)/6.8, ps.getY(i)/7.6);
    const shaftTex = canvasTex(128, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 512); g.globalCompositeOperation = 'destination-in'; const gx = g.createLinearGradient(0, 0, 128, 0); gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(.5, 'rgba(0,0,0,1)'); gx.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gx; g.fillRect(0, 0, 128, 512); });
    const N = mobile ? 260 : 900, pos = new Float32Array(N*3), r = rng(4);
    for (let i = 0; i < N; i++){ pos[i*3] = (r() - .5)*11; pos[i*3+1] = r()*8.5; pos[i*3+2] = 6 - r()*38; }
    const dust = new THREE.BufferGeometry(); dust.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const curtain = curtainGeometry(3.4, 7.4, 2);
    const floorMat = mobile
      ? new THREE.MeshStandardMaterial({ map:terrazzo([3, 9]), roughness:.32, metalness:0, roughnessMap:noiseTex(12, [8, 24], 110, 50) })
      : new THREE.MeshStandardMaterial({ map:terrazzo([3, 9]), roughness:.38, transparent:true, opacity:.72, roughnessMap:noiseTex(12, [8, 24], 110, 50) });
    return { arch, col, winG, winMat:new THREE.MeshBasicMaterial({ map:winTex, color:new THREE.Color(1.15, 1.1, 1.2) }), dust,
      dustM: new THREE.PointsMaterial({ color:'#f6e8d6', size: mobile ? .02 : .016, transparent:true, opacity:.5, depthWrite:false, blending:THREE.AdditiveBlending }),
      shaftM: new THREE.MeshBasicMaterial({ map:shaftTex, color:'#cfc8ff', transparent:true, opacity:.1, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide }),
      curtain, floorMat, bench: new RoundedBoxGeometry(2.4, .12, .62, 4, .04), benchLeg: new RoundedBoxGeometry(.5, .36, .52, 4, .03) };
  }, [mobile]);
  const reflector = useMemo(() => {
    if (mobile) return null;
    const dpr = Math.min(window.devicePixelRatio, 1.5);
    const r = new Reflector(new THREE.PlaneGeometry(13, 46), { textureWidth: Math.round(size.width*dpr*.5), textureHeight: Math.round(size.height*dpr*.5), color:0x7d7480, clipBias:.003 });
    r.rotation.x = -Math.PI/2; r.position.set(0, -.002, -14); r.userData.noXray = true; return r;
  }, [mobile]);
  const dust = useRef();
  useFrame((st, dt) => { if (A.s.reduced) return; dust.current.rotation.y = Math.sin(st.clock.elapsedTime*.03)*.02; const a = dust.current.geometry.attributes.position; for (let i = 0; i < a.count; i += 1){ let y = a.getY(i) + dt*.05; if (y > 8.6) y = 0; a.setY(i, y); } a.needsUpdate = true; });
  return html`<group>
    ${reflector ? html`<primitive object=${reflector} />` : null}
    <mesh rotation=${[-Math.PI/2, 0, 0]} position=${[0, 0, -14]} material=${d.floorMat} receiveShadow><planeGeometry args=${[13, 46]} /></mesh>
    <mesh position=${[-6.2, 4.6, -14]} rotation=${[0, Math.PI/2, 0]} material=${M.wall} receiveShadow><planeGeometry args=${[46, 9.2]} /></mesh>
    <mesh position=${[6.2, 4.6, -14]} rotation=${[0, -Math.PI/2, 0]} material=${M.wall} receiveShadow><planeGeometry args=${[46, 9.2]} /></mesh>
    <mesh position=${[0, 9.2, -14]} rotation=${[Math.PI/2, 0, 0]} material=${M.ceil}><planeGeometry args=${[13, 46]} /></mesh>
    <mesh position=${[0, 4.6, -33.5]} material=${M.wall}><planeGeometry args=${[13, 9.2]} /></mesh>
    <group position=${[0, .9, -33.4]}>
      <mesh geometry=${d.winG} material=${d.winMat} />
      ${[-1.7, 0, 1.7].map((x, k) => html`<mesh key=${'mv'+k} position=${[x, 3.8, .05]} material=${M.graphite}><boxGeometry args=${[.06, 7.6, .08]} /></mesh>`)}
      ${[1.6, 3.4, 5.2].map((y, k) => html`<mesh key=${'mh'+k} position=${[0, y, .05]} material=${M.graphite}><boxGeometry args=${[6.8, .06, .08]} /></mesh>`)}
    </group>
    <rectAreaLight ref=${el => { if (el) el.lookAt(0, 1.5, 0); }} position=${[0, 4.4, -33]} width=${6.5} height=${7} color="#d6cfff" intensity=${3} />
    ${ARCH_Z.map((z, k) => html`<group key=${'a'+k} position=${[0, 0, z]}>
        <mesh geometry=${d.arch} material=${M.plaster} castShadow receiveShadow />
        ${[-1, 1].map(s => html`<group key=${s} position=${[s*3.95, 0, .55]}>
            <mesh geometry=${d.col.base} material=${M.plaster} receiveShadow />
            <mesh geometry=${d.col.shaft} material=${M.plaster} castShadow receiveShadow />
            <mesh geometry=${d.col.cap} material=${M.plaster} />
          </group>`)}
      </group>`)}
    ${ARCH_Z.slice(0, -1).map((z, k) => html`<group key=${'b'+k}>
        <mesh position=${[0, 9.15, z - 3]} rotation=${[Math.PI/2, 0, 0]} material=${M.sky}><planeGeometry args=${[9, .5]} /></mesh>
        <mesh position=${[k % 2 ? -1.2 : 1.2, 4.6, z - 3]} rotation=${[0, k % 2 ? .5 : -.5, k % 2 ? .1 : -.1]} material=${d.shaftM} userData=${{ noXray:true }}><planeGeometry args=${[2.6, 9.2]} /></mesh>
        ${[-1, 1].map(s => html`<mesh key=${s} geometry=${d.curtain} material=${M.velvet} position=${[s*6.05, 3.75, z - 3]} rotation=${[0, s > 0 ? -Math.PI/2 : Math.PI/2, 0]} receiveShadow />`)}
      </group>`)}
    <points ref=${dust} geometry=${d.dust} material=${d.dustM} />
  </group>`;
}

/* ---------- a moulded travertine plinth with a brass inlay ---------- */
function Plinth({ r = 1.75, h = .32 }){
  const M = useMats();
  const g = useMemo(() => new THREE.LatheGeometry([[0,0],[r+.08,0],[r+.08,.05],[r,.08],[r,h-.05],[r+.04,h-.02],[r+.02,h],[0,h]].map(([x, y]) => new THREE.Vector2(x, y)), 96), [r, h]);
  return html`<group>
    <mesh geometry=${g} material=${M.trav} castShadow receiveShadow />
    <mesh material=${M.brass} position=${[0, h + .002, 0]} rotation=${[-Math.PI/2, 0, 0]}><ringGeometry args=${[r - .22, r - .16, 128]} /></mesh>
  </group>`;
}

/* ---------- 01 · Stil & Müzik — the record, the pages, the fabrics ---------- */
function pageTex(kind){
  return canvasTex(420, 1350, (g, w, h) => {
    const iv = '#efe9df', ink = '#1b1418', wine = '#6b2236';
    const bg = { cover:wine, palette:iv, rings:'#211b23', wardrobe:'#efe6d6', type:iv, night:'#2a1f1c' }[kind];
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.textBaseline = 'top';
    const top = 60;
    if (kind === 'cover'){ g.fillStyle = iv; g.font = '400 118px "Instrument Serif"'; g.fillText('Stil &', 28, top); g.font = 'italic 400 118px "Instrument Serif"'; g.fillText('Müzik', 28, top + 104);
      g.font = '500 18px "IBM Plex Mono"'; g.fillStyle = '#f0c9d3'; g.fillText('WARDROBE · OUTFITS · MOOD', 32, top + 250);
      g.strokeStyle = 'rgba(239,233,223,.8)'; g.lineWidth = 2; for (let r = 30; r < 150; r += 10){ g.globalAlpha = r % 30 ? .3 : .9; g.beginPath(); g.arc(250, top + 470, r, 0, 7); g.stroke(); } g.globalAlpha = 1; }
    if (kind === 'palette'){ g.fillStyle = ink; g.font = '400 96px "Instrument Serif"'; g.fillText('Palette', 26, top); g.font = '500 16px "IBM Plex Mono"'; g.fillStyle = wine; g.fillText('NIGHT — HYBRID VINTAGE', 30, top + 112);
      ['#2a1712','#4a2c22','#1f3b2d','#55603a','#702d42','#c9a24a','#efe6d2'].forEach((c, k) => { g.fillStyle = c; g.fillRect(30, top + 160 + k*66, 360, 54); }); }
    if (kind === 'rings'){ g.strokeStyle = '#b9b3f2'; for (let r = 16; r < 190; r += 6){ g.globalAlpha = r % 24 === 4 ? .95 : .25; g.beginPath(); g.arc(210, top + 220, r, 0, 7); g.stroke(); } g.globalAlpha = 1;
      g.fillStyle = wine; g.beginPath(); g.arc(210, top + 220, 24, 0, 7); g.fill(); g.fillStyle = iv; g.font = 'italic 400 92px "Instrument Serif"'; g.fillText('Music', 28, top + 440); g.font = '500 16px "IBM Plex Mono"'; g.fillStyle = '#cfc6bd'; g.fillText('STYLE DNA · SIDE A', 32, top + 545); }
    if (kind === 'wardrobe'){ g.fillStyle = ink; g.font = '400 96px "Instrument Serif"'; g.fillText('Wardrobe', 20, top); g.strokeStyle = ink; g.lineWidth = 3;
      const hanger = (x, y) => { g.beginPath(); g.moveTo(x - 50, y + 30); g.lineTo(x, y); g.lineTo(x + 50, y + 30); g.closePath(); g.moveTo(x, y); g.lineTo(x, y - 14); g.arc(x + 8, y - 18, 8, Math.PI, -.2); g.stroke(); };
      hanger(120, top + 190); g.beginPath(); g.moveTo(80, top + 222); g.lineTo(60, top + 420); g.lineTo(180, top + 420); g.lineTo(160, top + 222); g.stroke();
      hanger(300, top + 190); g.beginPath(); g.moveTo(255, top + 222); g.lineTo(240, top + 330); g.lineTo(272, top + 330); g.lineTo(276, top + 280); g.lineTo(324, top + 280); g.lineTo(328, top + 330); g.lineTo(360, top + 330); g.lineTo(345, top + 222); g.stroke();
      g.fillStyle = 'rgba(27,20,24,.16)'; for (let y = top + 470; y < top + 700; y += 24) g.fillRect(24, y, y % 48 ? 260 : 360, 9); }
    if (kind === 'type'){ g.fillStyle = ink; g.font = 'italic 400 170px "Instrument Serif"'; g.fillText('Aa', 20, top - 10); g.font = '400 60px "Instrument Serif"'; g.fillText('Outfit', 26, top + 200); g.fillText('of the', 26, top + 258); g.fillText('evening', 26, top + 316);
      g.fillStyle = wine; g.fillRect(26, top + 410, 360, 4); g.font = '500 16px "IBM Plex Mono"'; g.fillText('VOL. 01', 26, top + 430); }
    if (kind === 'night'){ g.fillStyle = '#c9a24a'; g.font = '400 92px "Instrument Serif"'; g.fillText('Night', 26, top); g.fillStyle = iv; g.font = 'italic 400 92px "Instrument Serif"'; g.fillText('room', 26, top + 84);
      g.strokeStyle = '#c9a24a'; g.lineWidth = 2; for (let k = 0; k < 9; k++){ g.beginPath(); g.moveTo(210, top + 260); g.lineTo(210 + Math.cos(k/8*Math.PI)*170, top + 260 + Math.sin(k/8*Math.PI)*170); g.stroke(); }
      g.beginPath(); g.arc(210, top + 260, 46, 0, 7); g.fillStyle = '#c9a24a'; g.fill(); }
    g.globalAlpha = .12; const r = rng(kind.length*7); for (let k = 0; k < 3000; k++){ g.fillStyle = r() > .5 ? '#000' : '#fff'; g.fillRect(r()*w, r()*h, 1, 1); }
  });
}
function grooveTex(){
  return canvasTex(1024, 1024, (g, w) => {
    const c = w/2; g.fillStyle = '#0c0a0d'; g.fillRect(0, 0, w, w);
    for (let r = 150; r < 508; r += 1.5){ const band = (r > 230 && r < 236) || (r > 330 && r < 337) || (r > 420 && r < 426); g.strokeStyle = band ? 'rgba(255,255,255,.02)' : `rgba(255,255,255,${.04 + ((r*7) % 5)*.012})`; g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke(); }
    g.fillStyle = '#702d42'; g.beginPath(); g.arc(c, c, 140, 0, 7); g.fill();
    g.strokeStyle = '#c9a24a'; g.lineWidth = 3; g.beginPath(); g.arc(c, c, 128, 0, 7); g.stroke();
    g.fillStyle = '#efe9df'; g.textAlign = 'center'; g.font = '400 54px "Instrument Serif"'; g.fillText('Stil & Müzik', c, c - 30); g.font = '500 18px "IBM Plex Mono"'; g.fillText('SIDE A · 33⅓', c, c + 30);
    g.fillStyle = '#0c0a0d'; g.beginPath(); g.arc(c, c, 9, 0, 7); g.fill();
  });
}
function clothGeo(w, h, seed){
  const g = new THREE.PlaneGeometry(w, h, 26, 44); g.translate(0, -h/2, 0);
  const p = g.attributes.position, r = rng(seed), a = r()*6, b = r()*6;
  const base = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++){ const x = p.getX(i), y = -p.getY(i)/h; const z = Math.sin(x*26 + a)*.035*(.4 + y) + Math.sin(x*9 + b + y*2)*.03*y; p.setZ(i, z); base[i] = z; }
  g.computeVertexNormals(); g.userData.base = base; return g;
}

function StilMuzik({ active, hot }){
  const M = useMats();
  const rec = useRef(), fan = useRef([]), cloths = useRef([]), dust = useRef(), light = useRef();
  const N = 9, angles = useMemo(() => Array.from({ length:N }, (_, k) => -1.22 + 2.44*k/(N - 1)), []);
  const d = useMemo(() => {
    const gt = grooveTex();
    const kinds = ['night','palette','type','cover','rings','wardrobe','cover','palette','night'];
    const texs = {}; kinds.forEach(k => { if (!texs[k]) texs[k] = pageTex(k); });
    const pg = new THREE.PlaneGeometry(.6, 1.9, 10, 24); pg.translate(0, .95, 0);
    const pp = pg.attributes.position; for (let i = 0; i < pp.count; i++){ const x = pp.getX(i), y = pp.getY(i)/1.9; pp.setZ(i, -.16*y*y + Math.sin(x/.6*Math.PI + .5)*.025*y); } pg.computeVertexNormals();
    const arc = (rad, a0, a1, z) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length:24 }, (_, i) => { const a = a0 + (a1 - a0)*i/23; return new THREE.Vector3(Math.cos(a)*rad, Math.sin(a)*rad, z); })), 64, .028, 12);
    const line = (a, b) => new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...a), new THREE.Vector3(...b)), 4, .03, 12);
    const a0 = Math.PI*1.12, a1 = Math.PI*1.88, R = 1.06;
    const ends = [a0, a1].map(a => [Math.cos(a)*R, Math.sin(a)*R]);
    const dn = 320, dp = new Float32Array(dn*3), r = rng(17);
    for (let i = 0; i < dn; i++){ const th = r()*Math.PI*2, ph = Math.acos(2*r() - 1), rr = 1.25 + r()*.9; dp[i*3] = Math.sin(ph)*Math.cos(th)*rr; dp[i*3+1] = Math.cos(ph)*rr*.8; dp[i*3+2] = Math.sin(ph)*Math.sin(th)*rr*.6; }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    return {
      pg, pageMats: kinds.map(k => new THREE.MeshStandardMaterial({ map:texs[k], roughness:.82, side:THREE.DoubleSide })),
      recMats: [ new THREE.MeshPhysicalMaterial({ color:'#0b090c', roughness:.3, clearcoat:1 }),
                 new THREE.MeshPhysicalMaterial({ map:gt, bumpMap:gt, bumpScale:2, roughness:.34, clearcoat:.9, clearcoatRoughness:.18 }),
                 new THREE.MeshPhysicalMaterial({ map:gt, bumpMap:gt, bumpScale:2, roughness:.34, clearcoat:.9 }) ],
      cradle: [arc(R, a0, a1, .09), arc(R, a0, a1, -.09)], posts: ends.flatMap(([x, y]) => [line([x, y, .09], [x*.9, -1.2, .09]), line([x, y, -.09], [x*.9, -1.2, -.09])]),
      ends,
      rail: line([-.75, 0, 0], [.75, 0, 0]), post: line([0, 0, 0], [0, 2.75, 0]),
      clothG: [clothGeo(.42, 2.05, 1), clothGeo(.42, 1.85, 2), clothGeo(.42, 1.95, 3)],
      clothM: [ new THREE.MeshPhysicalMaterial({ color:'#5a1428', roughness:.9, sheen:1, sheenColor:new THREE.Color('#ff9bb5'), sheenRoughness:.4, side:THREE.DoubleSide }),
                new THREE.MeshPhysicalMaterial({ color:'#173326', roughness:.35, sheen:1, sheenColor:new THREE.Color('#9fe0c0'), sheenRoughness:.25, clearcoat:.3, side:THREE.DoubleSide }),
                new THREE.MeshPhysicalMaterial({ color:'#b08a3e', roughness:.32, metalness:.25, sheen:1, sheenColor:new THREE.Color('#fff0c0'), sheenRoughness:.3, side:THREE.DoubleSide }) ],
      mag: new RoundedBoxGeometry(.5, .035, .68, 2, .01),
      magMats: (() => { const p = new THREE.MeshStandardMaterial({ color:'#efe6d6', roughness:.9 }); const c = new THREE.MeshStandardMaterial({ map:pageTex('cover'), roughness:.55 }); return [p, p, c, p, p, p]; })(),
      dust: dg, dustM: new THREE.PointsMaterial({ color:new THREE.Color(2.2, 1.6, .7), size:.022, transparent:true, opacity:.35, depthWrite:false, blending:THREE.AdditiveBlending })
    };
  }, []);
  const spin = useRef(.15);
  useFrame((st, dt) => {
    const t = st.clock.elapsedTime, rm = A.s.reduced;
    spin.current = damp(spin.current, active ? 1.5 : hot ? .6 : .14, 2, dt);
    if (!rm) rec.current.rotation.y -= spin.current*dt;
    fan.current.forEach((m, k) => { if (!m) return; const spread = active ? 1.1 : 1; m.rotation.z = damp(m.rotation.z, angles[k]*spread + (active && !rm ? Math.sin(t*1.8 + k)*.025 : 0), 3, dt); });
    cloths.current.forEach((m, k) => { if (!m || rm) return; const g = m.geometry, p = g.attributes.position, b = g.userData.base, amp = active ? .06 : .02;
      for (let i = 0; i < p.count; i++){ const y = -p.getY(i)/2; p.setZ(i, b[i] + Math.sin(t*1.3 + y*3 + k)*amp*y); } p.needsUpdate = true; });
    if (!rm) dust.current.rotation.y += dt*(active ? .35 : .05);
    d.dustM.opacity = damp(d.dustM.opacity, A.s.xray ? .1 : active ? .8 : hot ? .6 : .3, 3, dt);
    light.current.intensity = damp(light.current.intensity, active ? 3 : 0, 3, dt);
  });
  return html`<group>
    <${Plinth} r=${1.85} />
    <group position=${[0, .32 + 1.2, 0]}>
      <group rotation=${[Math.PI/2, 0, 0]}>
        <mesh ref=${rec} material=${d.recMats} castShadow><cylinderGeometry args=${[.98, .98, .035, 160]} /></mesh>
      </group>
      <mesh material=${M.brass} rotation=${[Math.PI/2, 0, 0]}><cylinderGeometry args=${[.035, .035, .26, 20]} /></mesh>
      ${d.cradle.map((g, k) => html`<mesh key=${'c'+k} geometry=${g} material=${M.brass} castShadow />`)}
      ${d.posts.map((g, k) => html`<mesh key=${'p'+k} geometry=${g} material=${M.brass} castShadow />`)}
      <group position=${[0, 0, -.24]}>
        ${angles.map((a, k) => html`<mesh key=${'f'+k} ref=${el => { fan.current[k] = el; }} geometry=${d.pg} material=${d.pageMats[k]} position=${[0, 0, -k*.014]} rotation=${[-.06, 0, a]} castShadow />`)}
      </group>
      <points ref=${dust} geometry=${d.dust} material=${d.dustM} userData=${{ noXray:true }} />
    </group>
    <group position=${[1.15, .32, -.95]} rotation=${[0, .55, 0]}>
      <mesh geometry=${d.post} material=${M.brass} position=${[-.75, 0, 0]} castShadow />
      <mesh geometry=${d.post} material=${M.brass} position=${[.75, 0, 0]} castShadow />
      <mesh geometry=${d.rail} material=${M.brass} position=${[0, 2.75, 0]} />
      ${d.clothG.map((g, k) => html`<mesh key=${'w'+k} ref=${el => { cloths.current[k] = el; }} geometry=${g} material=${d.clothM[k]} position=${[-.46 + k*.46, 2.72, 0]} castShadow />`)}
    </group>
    <group position=${[-1.05, .32, .75]} rotation=${[0, .4, 0]}>
      <mesh geometry=${d.mag} material=${d.magMats} position=${[0, .018, 0]} castShadow receiveShadow />
      <mesh geometry=${d.mag} material=${d.magMats} position=${[.02, .054, -.01]} rotation=${[0, .12, 0]} castShadow />
      <mesh geometry=${d.mag} material=${d.magMats} position=${[-.01, .09, .01]} rotation=${[0, -.2, 0]} castShadow />
    </group>
    <pointLight ref=${light} position=${[0, 2.4, 2.6]} color=${ACC[0]} intensity=${0} distance=${6} decay=${2} />
  </group>`;
}

/* ---------- 02 · Iris — a glass tower of connected thought ---------- */
function Iris({ active, hot, mobile }){
  const M = useMats();
  const ring = useRef(), blades = useRef([]), pulses = useRef([]);
  const d = useMemo(() => {
    const r = rng(8), pts = [];
    while (pts.length < 46){ const a = r()*Math.PI*2, rr = Math.sqrt(r())*.55, y = .6 + r()*1.8; const v = new THREE.Vector3(Math.cos(a)*rr, y, Math.sin(a)*rr); if (pts.every(p => p.distanceTo(v) > .16)) pts.push(v); }
    const edges = []; pts.forEach((p, i) => pts.map((q, j) => [j, p.distanceTo(q)]).filter(([j]) => j > i).sort((a, b) => a[1] - b[1]).slice(0, 2).forEach(([j]) => edges.push([i, j])));
    const lg = new THREE.BufferGeometry().setFromPoints(edges.flatMap(([a, b]) => [pts[a], pts[b]]));
    const inst = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.045, 2), new THREE.MeshStandardMaterial({ color:'#ddd9ff', emissive:'#8f86f0', emissiveIntensity:1.5 }), pts.length);
    const m4 = new THREE.Matrix4(); pts.forEach((p, i) => { m4.makeTranslation(p.x, p.y, p.z); inst.setMatrixAt(i, m4); });
    const bs = new THREE.Shape(); bs.moveTo(0, 0); bs.quadraticCurveTo(.25, .06, .46, .02); bs.quadraticCurveTo(.3, .16, 0, .14); bs.lineTo(0, 0);
    const blade = new THREE.ExtrudeGeometry(bs, { depth:.012, bevelEnabled:true, bevelSize:.006, bevelThickness:.004, bevelSegments:2, curveSegments:16 }); blade.rotateX(-Math.PI/2);
    const glass = mobile ? new THREE.MeshPhysicalMaterial({ color:'#efeaff', roughness:.05, transparent:true, opacity:.14, depthWrite:false, side:THREE.DoubleSide })
                         : new THREE.MeshPhysicalMaterial({ color:'#f2eeff', transmission:1, roughness:.03, thickness:.08, ior:1.45 });
    return { pts, edges, lg, inst, blade, glass, line:new THREE.LineBasicMaterial({ color:'#b9b3f2', transparent:true, opacity:.5 }),
      pulse:new THREE.MeshBasicMaterial({ color:new THREE.Color(3, 2.8, 2.4) }), st:Array.from({ length:16 }, (_, k) => ({ e:(k*7) % edges.length, t:r() })) };
  }, [mobile]);
  useFrame((st, dt) => {
    if (!A.s.reduced) ring.current.rotation.y += dt*(active ? .5 : .08);
    blades.current.forEach(b => { if (b) b.rotation.y = damp(b.rotation.y, active ? -.9 : hot ? -.35 : 0, 3, dt); });
    d.inst.material.emissiveIntensity = damp(d.inst.material.emissiveIntensity, active ? 4.5 : hot ? 2.6 : 1.5, 3, dt);
    const sp = A.s.reduced ? 0 : active ? 1.4 : .35;
    d.st.forEach((s, k) => { s.t += dt*sp; if (s.t > 1){ s.t = 0; s.e = (s.e + 11) % d.edges.length; } const [a, b] = d.edges[s.e]; const m = pulses.current[k]; if (m) m.position.lerpVectors(d.pts[a], d.pts[b], s.t); });
  });
  return html`<group>
    <${Plinth} r=${1.3} />
    <group position=${[0, .32, 0]}>
      <primitive object=${d.inst} />
      <lineSegments geometry=${d.lg} material=${d.line} />
      ${d.st.map((_, k) => html`<mesh key=${k} ref=${el => { pulses.current[k] = el; }} material=${d.pulse} userData=${{ noXray:true }}><sphereGeometry args=${[.016, 8, 8]} /></mesh>`)}
      <mesh material=${d.glass} position=${[0, 1.35, 0]}><cylinderGeometry args=${[.78, .78, 2.7, 96, 1, true]} /></mesh>
      <mesh material=${M.brass} position=${[0, 2.7, 0]} rotation=${[Math.PI/2, 0, 0]}><torusGeometry args=${[.79, .035, 16, 128]} /></mesh>
      <mesh material=${M.brass} position=${[0, .02, 0]} rotation=${[Math.PI/2, 0, 0]}><torusGeometry args=${[.79, .04, 16, 128]} /></mesh>
      <group ref=${ring} position=${[0, 3.05, 0]}>
        <mesh material=${M.silver} rotation=${[Math.PI/2, 0, 0]}><torusGeometry args=${[.62, .03, 16, 128]} /></mesh>
        ${Array.from({ length:12 }, (_, k) => html`<group key=${k} rotation=${[0, k/12*Math.PI*2, 0]}><group position=${[.6, 0, 0]} ref=${el => { blades.current[k] = el; }}><mesh geometry=${d.blade} material=${M.silver} position=${[-.46, 0, 0]} castShadow /></group></group>`)}
      </group>
    </group>
  </group>`;
}

/* ---------- 03 · Ownify — a storefront pavilion ---------- */
function Ownify({ active, hot }){
  const M = useMats();
  const glow = useRef(), awn = useRef();
  const d = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(-1.05, 0); s.lineTo(1.05, 0); s.lineTo(1.05, 2.3); s.lineTo(-1.05, 2.3); s.lineTo(-1.05, 0);
    const w = new THREE.Path(); w.moveTo(-.85, .45); w.lineTo(.15, .45); w.lineTo(.15, 1.35); w.absarc(-.35, 1.35, .5, 0, Math.PI, false); w.lineTo(-.85, .45); s.holes.push(w);
    const door = new THREE.Path(); door.moveTo(.4, .02); door.lineTo(.85, .02); door.lineTo(.85, 1.55); door.absarc(.625, 1.55, .225, 0, Math.PI, false); door.lineTo(.4, .02); s.holes.push(door);
    const facade = new THREE.ExtrudeGeometry(s, { depth:.18, bevelEnabled:true, bevelSize:.02, bevelThickness:.02, bevelSegments:3, curveSegments:48 });
    const sign = canvasTex(640, 120, (g, W, H) => { g.fillStyle = '#4a1222'; g.fillRect(0, 0, W, H); g.strokeStyle = '#c9a24a'; g.lineWidth = 4; g.strokeRect(10, 10, W - 20, H - 20); g.fillStyle = '#efe9df'; g.font = '400 74px "Instrument Serif"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Ownify', W/2, H/2 + 4); });
    const stripe = new THREE.PlaneGeometry(1.0/8, .62, 1, 10); stripe.translate(0, -.31, 0); const sp = stripe.attributes.position; for (let i = 0; i < sp.count; i++){ const y = sp.getY(i); sp.setZ(i, Math.sin(-y/.62*Math.PI*.5)*.12); } stripe.computeVertexNormals();
    const items = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 2, .08), new THREE.MeshStandardMaterial({ roughness:.45 }), 22);
    const r = rng(31), m4 = new THREE.Matrix4(), cols = ['#702d42','#c9a24a','#b9b3f2','#efe9df','#2a2629','#adb6c9','#d9768f'];
    for (let i = 0; i < 22; i++){ const row = i % 3, x = -.78 + ((i/3)|0)*.13, y = .58 + row*.3, hgt = .1 + r()*.14, wd = .07 + r()*.04; m4.compose(new THREE.Vector3(x, y + hgt/2, .07), new THREE.Quaternion(), new THREE.Vector3(wd, hgt, .08)); items.setMatrixAt(i, m4); items.setColorAt(i, new THREE.Color(cols[(r()*cols.length)|0])); }
    return { facade, stripe, items,
      body: new RoundedBoxGeometry(2.1, 2.3, 1.4, 3, .03),
      inner: new THREE.MeshStandardMaterial({ color:'#5a3a33', emissive:'#ffb877', emissiveIntensity:.1, roughness:.9 }),
      signMats: [M.plaster, M.plaster, M.plaster, M.plaster, new THREE.MeshStandardMaterial({ map:sign, roughness:.5 }), M.plaster],
      wine: new THREE.MeshStandardMaterial({ color:'#5e1a2c', roughness:.75, side:THREE.DoubleSide }), ivory: new THREE.MeshStandardMaterial({ color:'#efe6d6', roughness:.8, side:THREE.DoubleSide }),
      glass: new THREE.MeshPhysicalMaterial({ color:'#f3efff', roughness:.04, transparent:true, opacity:.12, depthWrite:false }) };
  }, []);
  useFrame((st, dt) => {
    d.inner.emissiveIntensity = damp(d.inner.emissiveIntensity, active ? 1.4 : hot ? .7 : .12, 3, dt);
    glow.current.intensity = damp(glow.current.intensity, active ? 4 : hot ? 1.5 : .2, 3, dt);
    awn.current.rotation.x = damp(awn.current.rotation.x, active ? -.15 : 0, 3, dt);
  });
  return html`<group>
    <${Plinth} r=${1.65} />
    <group position=${[0, .32, -.2]}>
      <mesh geometry=${d.body} material=${[M.plaster, M.plaster, M.plaster, M.plaster, d.inner, M.plaster]} position=${[0, 1.15, -.72]} castShadow receiveShadow />
      <mesh geometry=${d.facade} material=${M.plaster} position=${[0, 0, -.02]} castShadow receiveShadow />
      <primitive object=${d.items} />
      ${[.55, .85, 1.15].map((y, k) => html`<mesh key=${k} material=${M.brass} position=${[-.35, y, .07]}><boxGeometry args=${[.98, .015, .12]} /></mesh>`)}
      <mesh material=${d.glass} position=${[-.35, 1.1, .17]}><planeGeometry args=${[1.0, 1.4]} /></mesh>
      <mesh material=${d.wine} position=${[.625, .8, .02]}><boxGeometry args=${[.44, 1.56, .04]} /></mesh>
      <mesh material=${M.brass} position=${[.47, .85, .07]}><sphereGeometry args=${[.025, 16, 16]} /></mesh>
      <mesh material=${d.signMats} position=${[-.35, 2.05, .24]} castShadow><boxGeometry args=${[1.0, .19, .03]} /></mesh>
      <mesh material=${M.brass} position=${[0, 2.36, -.6]} castShadow><boxGeometry args=${[2.24, .08, 1.62]} /></mesh>
      <group ref=${awn} position=${[-.35, 1.92, .22]}>
        ${Array.from({ length:8 }, (_, k) => html`<mesh key=${'s'+k} geometry=${d.stripe} material=${k % 2 ? d.ivory : d.wine} position=${[-.5 + (k + .5)/8, 0, 0]} rotation=${[-1.0, 0, 0]} castShadow />`)}
      </group>
      <pointLight ref=${glow} position=${[-.35, 1.0, .2]} color="#ffc48a" intensity=${.2} distance=${3} decay=${2} />
    </group>
  </group>`;
}

/* ---------- 04 · School Management System — an architectural model ---------- */
function School({ active, hot }){
  const M = useMats();
  const d = useMemo(() => {
    const win = canvasTex(128, 256, (g) => { g.fillStyle = '#ece5d8'; g.fillRect(0, 0, 128, 256); g.fillStyle = '#3a3236'; for (let y = 12; y < 250; y += 26) for (let x = 12; x < 120; x += 28) g.fillRect(x, y, 14, 14); });
    const cells = [], r = rng(12);
    for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++){ if ((i > 1 && i < 5 && j > 0 && j < 4) && !(i === 3 && j === 2)) continue; cells.push({ x:(i - 3)*.25, z:(j - 2)*.25, h:.2 + r()*.9, h2:.2 + r()*.9, c:r() < .65 ? 0 : 1 }); }
    const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ map:win, roughness:.75 }), cells.length);
    cells.forEach((c, i) => inst.setColorAt(i, new THREE.Color(c.c ? '#b9bfcc' : '#ffffff')));
    return { cells, inst, base:new RoundedBoxGeometry(2.0, .7, 1.5, 3, .04), grid: canvasTex(256, 256, (g) => { g.fillStyle = '#2b272c'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(185,179,242,.45)'; for (let i = 0; i <= 256; i += 32){ g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }) };
  }, []);
  const m4 = useMemo(() => new THREE.Matrix4(), []), lit = useMemo(() => new THREE.Color('#c9c2ff'), []), cA = useMemo(() => new THREE.Color(), []);
  const hs = useRef(d.cells.map(c => c.h));
  useFrame((st, dt) => {
    d.cells.forEach((c, i) => { const h = hs.current[i] = damp(hs.current[i], active ? c.h2 : c.h, 3, dt); m4.compose(new THREE.Vector3(c.x, .72 + h/2, c.z), new THREE.Quaternion(), new THREE.Vector3(.21, h, .21)); d.inst.setMatrixAt(i, m4); cA.set(c.c ? '#b9bfcc' : '#ffffff'); if ((active || hot) && i % 5 === 0) cA.lerp(lit, .8); d.inst.setColorAt(i, cA); });
    d.inst.instanceMatrix.needsUpdate = true; d.inst.instanceColor.needsUpdate = true;
  });
  return html`<group>
    <${Plinth} r=${1.5} />
    <group position=${[0, .32, 0]}>
      <mesh geometry=${d.base} material=${M.trav} position=${[0, .35, 0]} castShadow receiveShadow />
      <mesh position=${[0, .705, 0]} rotation=${[-Math.PI/2, 0, 0]}><planeGeometry args=${[1.9, 1.4]} /><meshStandardMaterial map=${d.grid} roughness=${.7} /></mesh>
      <primitive object=${d.inst} />
    </group>
  </group>`;
}

/* ---------- 05 · Perfume Price Analysis — bottle and liquid columns ---------- */
function Perfume({ active, hot, mobile }){
  const M = useMats();
  const bottle = useRef(), liq = useRef([]);
  const LV = [.42,.55,.48,.62,.7,.58,.66,.8,.74,.69,.86,.78,.64,.71];
  const d = useMemo(() => {
    const prof = [[0,0],[.5,0],[.56,.06],[.58,.9],[.5,1.06],[.2,1.18],[.13,1.24],[.13,1.36],[0,1.36]].map(([x, y]) => new THREE.Vector2(x, y));
    const inner = [[0,.06],[.5,.06],[.52,.85],[.44,.98],[0,.98]].map(([x, y]) => new THREE.Vector2(x, y));
    const cap = [[0,0],[.2,0],[.24,.06],[.24,.34],[.16,.42],[0,.44]].map(([x, y]) => new THREE.Vector2(x, y));
    return { b:new THREE.LatheGeometry(prof, 10), inner:new THREE.LatheGeometry(inner, 48), cap:new THREE.LatheGeometry(cap, 8),
      glass: mobile ? new THREE.MeshPhysicalMaterial({ color:'#f2e6f0', roughness:.2, transparent:true, opacity:.35 }) : new THREE.MeshPhysicalMaterial({ color:'#f6eaf4', transmission:1, roughness:.12, thickness:.6, ior:1.5, flatShading:true }),
      liquid: new THREE.MeshPhysicalMaterial({ color:'#8a2a48', roughness:.12, clearcoat:1, emissive:'#3a0d1a', emissiveIntensity:.7 }),
      tube: new THREE.MeshPhysicalMaterial({ color:'#f3f0ff', roughness:.05, transparent:true, opacity:.18, depthWrite:false }) };
  }, [mobile]);
  useFrame((st, dt) => {
    const t = st.clock.elapsedTime;
    if (!A.s.reduced) bottle.current.rotation.y += dt*(active ? .5 : .08);
    liq.current.forEach((m, k) => { if (!m) return; const tgt = LV[k]*(active && !A.s.reduced ? .8 + .2*Math.sin(t*2 + k*.6) : 1)*1.3; m.scale.y = damp(m.scale.y, tgt, 4, dt); m.position.y = m.scale.y/2; });
  });
  return html`<group>
    <${Plinth} r=${1.75} />
    <group position=${[0, .32, 0]}>
      <group ref=${bottle} position=${[0, 0, .1]}>
        <mesh geometry=${d.b} material=${d.glass} castShadow />
        <mesh geometry=${d.inner} material=${d.liquid} />
        <mesh geometry=${d.cap} material=${M.silver} position=${[0, 1.36, 0]} castShadow />
        <mesh material=${M.brass} position=${[0, 1.37, 0]} rotation=${[Math.PI/2, 0, 0]}><torusGeometry args=${[.2, .025, 12, 48]} /></mesh>
      </group>
      ${LV.map((v, k) => { const a = Math.PI*.15 + k/(LV.length - 1)*Math.PI*1.7; const x = Math.cos(a)*1.35, z = Math.sin(a)*1.35 - .1;
        return html`<group key=${k} position=${[x, 0, -Math.abs(z)]}>
          <mesh material=${d.tube} position=${[0, .8, 0]}><cylinderGeometry args=${[.07, .07, 1.6, 24, 1, true]} /></mesh>
          <mesh ref=${el => { liq.current[k] = el; }} material=${d.liquid} position=${[0, v*.65, 0]} scale=${[1, v*1.3, 1]} castShadow><cylinderGeometry args=${[.055, .055, 1, 20]} /></mesh>
          <mesh material=${M.silver} position=${[0, 1.62, 0]}><cylinderGeometry args=${[.078, .078, .05, 24]} /></mesh>
        </group>`; })}
    </group>
  </group>`;
}

/* ---------- installation wrapper: hover, select, lighting, x-ray ---------- */
const anchors = BAYS.map(b => new THREE.Vector3(...b.p));
function Installation({ i, children, shadow, mobile }){
  useA();
  const g = useRef(), spot = useRef();
  const { scene } = useThree();
  const cur = A.cur(), active = cur === i, hot = A.s.hover === i && cur == null, xr = A.s.xray && active;
  useEffect(() => {
    g.current.traverse(o => { if (!(o.isMesh || o.isLineSegments || o.isInstancedMesh) || o.userData.noXray) return;
      if (xr){ if (!o.userData.m) o.userData.m = o.material; o.material = o.isLineSegments ? A.__xline : A.__xray; } else if (o.userData.m){ o.material = o.userData.m; delete o.userData.m; } });
  }, [xr]);
  const b = BAYS[i];
  const sp = useMemo(() => { const v = new THREE.Vector3(0, 7.6, 2.8).applyAxisAngle(new THREE.Vector3(0, 1, 0), b.r); return [b.p[0] + v.x, v.y, b.p[2] + v.z]; }, []);
  useEffect(() => { spot.current.target.position.set(b.p[0], CY[i], b.p[2]); scene.add(spot.current.target); }, []);
  useFrame((st, dt) => {
    const t = (performance.now() - A.t0)/1000;
    const intro = A.s.reduced ? 1 : Math.min(1, Math.max(0, (t - .4 - i*.25)/1.6));
    const anySel = A.cur() != null;
    const target = (active ? 105 : hot ? 135 : anySel ? 40 : 95) * (xr ? .35 : 1) * intro;
    spot.current.intensity = damp(spot.current.intensity, target, 3, dt);
  });
  const child = React.cloneElement(children, { active, hot, mobile });
  return html`<group>
    <group ref=${g} position=${b.p} rotation=${[0, b.r, 0]}
      onPointerOver=${e => { e.stopPropagation(); if (A.s.hover !== i) A.set({ hover:i }); }}
      onPointerOut=${() => { if (A.s.hover === i) A.set({ hover:null }); }}
      onClick=${e => { e.stopPropagation(); A.set({ sel:i, xray:false, hover:null }); }}>${child}</group>
    <spotLight ref=${spot} position=${sp} angle=${.42} penumbra=${.8} decay=${2} intensity=${0} color="#fff1df"
      castShadow=${!!shadow} shadow-mapSize=${mobile ? [1024, 1024] : [2048, 2048]} shadow-bias=${-0.00025} shadow-normalBias=${.03} shadow-camera-near=${2} shadow-camera-far=${14} />
  </group>`;
}

/* ---------- camera, tooltip, post-processing ---------- */
const UP = new THREE.Vector3(0, 1, 0);
function focusPose(i, mobile, outP, outT){
  const b = BAYS[i], F = new THREE.Vector3(b.p[0], CY[i], b.p[2]), side = Math.sign(b.p[0]) || 1, D = DIST[i]*(mobile ? 1.02 : 1);
  outP.set(F.x - side*3.1*D, F.y + .35*D, F.z + 3.6*D);
  const fwd = F.clone().sub(outP).normalize(), right = fwd.clone().cross(UP).normalize();
  outT.copy(F).addScaledVector(right, mobile ? 0 : -1.05*D); if (mobile) outT.y += .05;
}
function Rig({ mobile }){
  const { camera, size } = useThree();
  const look = useRef(new THREE.Vector3(1, 2.3, -9)), first = useRef(0);
  const v = useMemo(() => ({ op:new THREE.Vector3(), ot:new THREE.Vector3(), fp:new THREE.Vector3(), ft:new THREE.Vector3(), p:new THREE.Vector3(), t:new THREE.Vector3(), q:new THREE.Vector3() }), []);
  const tip = document.getElementById('tip');
  useFrame((st, dt) => {
    dt = Math.min(dt, .05);
    if (++first.current === 3){ A.set({ gl:true }); document.getElementById('loader').classList.add('off'); }
    const par = A.s.reduced ? 0 : 1, cur = A.cur();
    if (mobile){ v.op.set(-.4, 1.55, 6.2); v.ot.set(1.9, 1.9, -2.2); }
    else { v.op.set(-1.8 + A.s.mx*.5*par, 1.72 - A.s.my*.22*par, 7.6); v.ot.set(1.1 + A.s.mx*.25*par, 2.35, -9); }
    const idx = cur != null ? cur : 0, k = cur != null ? 1 : A.s.k, e = k*k*(3 - 2*k);
    focusPose(idx, mobile, v.fp, v.ft);
    if (!mobile){ v.fp.x += A.s.mx*.18*par; v.fp.y -= A.s.my*.08*par; }
    v.p.lerpVectors(v.op, v.fp, e); v.t.lerpVectors(v.ot, v.ft, e);
    const lam = A.s.reduced ? 40 : 2.1;
    camera.position.x = damp(camera.position.x, v.p.x, lam, dt); camera.position.y = damp(camera.position.y, v.p.y, lam, dt); camera.position.z = damp(camera.position.z, v.p.z, lam, dt);
    look.current.x = damp(look.current.x, v.t.x, lam*1.15, dt); look.current.y = damp(look.current.y, v.t.y, lam*1.15, dt); look.current.z = damp(look.current.z, v.t.z, lam*1.15, dt);
    camera.lookAt(look.current);
    const h = A.s.hover;
    if (tip && !mobile){
      if (h != null && cur == null){ v.q.set(BAYS[h].p[0], CY[h] + 1.75, BAYS[h].p[2]).project(camera); tip.style.transform = `translate(${(v.q.x*.5 + .5)*size.width}px,${(-v.q.y*.5 + .5)*size.height}px) translate(-50%,-100%)`; tip.querySelector('b').textContent = A.PROJECTS[h].no; tip.querySelector('span').textContent = A.PROJECTS[h].name; tip.classList.add('on'); }
      else tip.classList.remove('on');
    }
    document.body.style.cursor = h != null && cur == null ? 'pointer' : '';
  });
  return null;
}
const Grade = { uniforms:{ tDiffuse:{ value:null }, time:{ value:0 }, amt:{ value:.03 } }, vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D tDiffuse;uniform float time,amt;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);float d=distance(vUv,vec2(.5,.48));c.rgb*=mix(1.,.5,smoothstep(.3,.86,d));float n=fract(sin(dot(vUv*vec2(1717.,977.)+fract(time)*31.,vec2(12.9898,78.233)))*43758.5453);c.rgb+=(n-.5)*amt*c.rgb;gl_FragColor=c;}' };
function Post(){
  const { gl, scene, camera, size } = useThree();
  const c = useMemo(() => { const comp = new EffectComposer(gl); comp.addPass(new RenderPass(scene, camera)); const bloom = new UnrealBloomPass(new THREE.Vector2(size.width, size.height), .38, .6, .92); comp.addPass(bloom); const gr = new ShaderPass(Grade); comp.addPass(gr); comp.addPass(new OutputPass()); return { comp, gr }; }, []);
  useEffect(() => { c.comp.setPixelRatio(gl.getPixelRatio()); c.comp.setSize(size.width, size.height); }, [size.width, size.height]);
  useFrame((st, dt) => { c.gr.uniforms.time.value += dt; c.comp.render(dt); }, 1);
  return null;
}
function Env({ mobile }){
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .3;
    scene.background = new THREE.Color('#171117'); scene.fog = new THREE.Fog('#1d1519', 7, 34); gl.toneMappingExposure = .92;
    A.__xray = new THREE.MeshBasicMaterial({ color:'#b9b3f2', wireframe:true, transparent:true, opacity:.2, depthWrite:false }); A.__xline = new THREE.LineBasicMaterial({ color:'#b9b3f2', transparent:true, opacity:.3 });
    return () => pm.dispose();
  }, []);
  useFrame((st, dt) => { const h = st.scene.getObjectByName('hemi'); if (h){ const cur = A.cur(); h.intensity = damp(h.intensity, A.s.xray && cur != null ? .1 : cur != null ? .16 : .26, 2, dt); } });
  return html`<hemisphereLight name="hemi" args=${['#c8c0ee', '#1a1014', .26]} />`;
}

function Scene(){
  useA();
  const mobile = A.s.mobile;
  return html`<${Canvas} key=${mobile ? 'm' : 'd'} shadows dpr=${mobile ? [1, 1.4] : [1, 1.6]} gl=${{ antialias:!mobile, powerPreference:'high-performance' }}
      camera=${{ fov: mobile ? 52 : 40, near:.1, far:80, position: mobile ? [-.4, 1.55, 6.2] : [-1.8, 1.72, 7.6] }}
      onPointerMissed=${() => A.s.hover != null && A.set({ hover:null })}>
    <${Env} mobile=${mobile} />
    <${Hall} mobile=${mobile} />
    <${Installation} i=${0} shadow mobile=${mobile}><${StilMuzik} /><//>
    <${Installation} i=${1} mobile=${mobile}><${Iris} /><//>
    <${Installation} i=${2} mobile=${mobile}><${Ownify} /><//>
    <${Installation} i=${3} mobile=${mobile}><${School} /><//>
    <${Installation} i=${4} mobile=${mobile}><${Perfume} /><//>
    <${Rig} mobile=${mobile} />
    ${mobile ? null : html`<${Post} />`}
  <//>`;
}

A.t0 = performance.now();
document.getElementById('loadmsg').textContent = 'lighting the hall';
Promise.race([Promise.all(['400 100px "Instrument Serif"', 'italic 400 100px "Instrument Serif"', '500 18px "IBM Plex Mono"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))])
  .then(() => { A.t0 = performance.now(); createRoot(document.getElementById('gl')).render(html`<${Scene} />`); });
