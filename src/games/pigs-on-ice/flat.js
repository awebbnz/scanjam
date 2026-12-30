// The ice from straight above, drawn with a pen. For a phone without 3D, and while the 3D is still on its way. It takes the same poses.
import { coat } from '../../kit/3d/coats.js';
import { drawRink, drawTag, INK, MINE } from './rink.js';
import { RINK } from './rules.js';

const SIZE = 0.92, ROOM = RINK + 0.9; // room round the ice for the pigs on its edge

export function startFlat() {
  const canvas = document.createElement('canvas'), x = canvas.getContext('2d');
  canvas.setAttribute('aria-hidden', 'true');
  let scale = 1, left = 0, top = 0, rink = null;

  const oval = (cx, cy, rx, ry, colour, lean = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, lean, 0, 7); x.fillStyle = colour; x.fill(); x.stroke(); };
  /** A pig from above, facing down the page. */
  function pig(p) {
    const [skin, dark, pale] = coat(p.hex);
    x.save();
    x.translate(p.x, p.z);
    if (p.afloat) { x.fillStyle = '#1116'; x.beginPath(); x.arc(0.14, 0.2, 1.05 * SIZE, 0, 7); x.fill(); }
    if (p.mine && p.afloat) { x.lineWidth = 0.42; x.strokeStyle = INK; x.beginPath(); x.arc(0, 0, 1.25, 0, 7); x.stroke(); x.lineWidth = 0.22; x.strokeStyle = MINE; x.stroke(); }
    const small = SIZE * (p.afloat ? 1 : Math.max(0.2, 1 + p.y * 0.25));
    x.scale(small * (1 + p.squash), small * (1 + p.squash));
    x.rotate(-p.turn);
    x.strokeStyle = INK; x.lineWidth = 0.12; x.lineJoin = x.lineCap = 'round';
    for (const s of [-1, 1]) for (const f of [-0.62, 0.42]) oval(s * 0.74, f, 0.2, 0.24, INK);
    x.beginPath(); x.moveTo(0, -0.9); x.bezierCurveTo(0.4, -1.1, -0.3, -1.25, 0.12, -1.4); x.lineWidth = 0.16; x.strokeStyle = dark; x.stroke();
    x.strokeStyle = INK; x.lineWidth = 0.12;
    oval(0, -0.08, 0.82, 0.98, skin); // body
    oval(0, 0.98, 0.42, 0.27, pale); // snout
    for (const s of [-1, 1]) { x.fillStyle = INK; x.beginPath(); x.arc(s * 0.15, 1.02, 0.075, 0, 7); x.fill(); }
    x.lineWidth = 0.1;
    for (const s of [-1, 1]) {
      oval(s * 0.56, 0.3, 0.2, 0.34, dark, s * 0.6); // ear
      if (p.ouch) { x.beginPath(); x.moveTo(s * 0.38, 0.5); x.lineTo(s * 0.18, 0.62); x.lineTo(s * 0.38, 0.74); x.stroke(); continue; }
      oval(s * 0.28, 0.62, 0.17, 0.17, '#fff');
      x.fillStyle = INK; x.beginPath(); x.arc(s * 0.26, 0.67, 0.08, 0, 7); x.fill();
    }
    x.rotate(p.turn); // the tag and crown stay upright
    x.save(); x.translate(0, -0.15); x.scale(0.042, 0.042); drawTag(x, p, p.mine); x.restore();
    if (p.crown) { x.beginPath(); [[-0.5, -0.62], [-0.58, -1.2], [-0.22, -0.92], [0, -1.32], [0.22, -0.92], [0.58, -1.2], [0.5, -0.62]].forEach((at) => x.lineTo(...at)); x.closePath(); x.fillStyle = MINE; x.fill(); x.lineWidth = 0.1; x.stroke(); }
    x.restore();
  }

  return {
    canvas, ready: () => true, soften: () => false,
    onPage: ({ x: px, y, z }) => [left + px * scale, top + (z - y * 0.4) * scale],
    onGround: (px, py) => ({ x: (px - left) / scale, z: (py - top) / scale }),
    draw(all, aim, box) {
      const ratio = Math.min(devicePixelRatio, 2), wide = Math.round(innerWidth * ratio), high = Math.round(innerHeight * ratio);
      if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high; }
      scale = Math.min(box.width, box.height) / 2 / ROOM; left = box.left + box.width / 2; top = box.top + box.height / 2;
      const size = Math.round(RINK * 2 * scale * ratio);
      if (rink?.width !== size && size > 0) { // drawn once at each size
        rink = document.createElement('canvas'); rink.width = rink.height = size;
        const y = rink.getContext('2d'); y.scale(size / RINK / 2, size / RINK / 2); y.translate(RINK, RINK); drawRink(y);
      }
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, wide, high);
      if (!(size > 0)) return;
      x.setTransform(scale * ratio, 0, 0, scale * ratio, left * ratio, top * ratio);
      for (const [r, dy, colour] of [[RINK + 0.16, 0.45, INK], [RINK + 0.02, 0.4, '#8fe2ff'], [RINK + 0.16, 0, INK]]) { x.fillStyle = colour; x.beginPath(); x.arc(0, dy, r, 0, 7); x.fill(); }
      x.drawImage(rink, -RINK, -RINK, RINK * 2, RINK * 2);
      for (const p of all.filter((q) => !q.gone).sort((a, b) => (a.mine ? 1 : 0) - (b.mine ? 1 : 0) || a.z - b.z)) pig(p);
      if (!aim) return;
      const at = (far) => [aim.x + Math.cos(aim.way) * far, aim.z + Math.sin(aim.way) * far], end = 1.9 + aim.power * 5;
      for (let i = 0; i < 6; i++) { x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = 0.1; x.beginPath(); x.arc(...at(1.5 + ((end - 1.5) * i) / 6), 0.15 + i * 0.025, 0, 7); x.fill(); x.stroke(); }
      x.save(); x.translate(...at(end)); x.rotate(aim.way); x.beginPath(); x.moveTo(0, -0.75); x.lineTo(1.05, 0); x.lineTo(0, 0.75); x.closePath(); x.fillStyle = '#f0242e'; x.lineWidth = 0.14; x.fill(); x.stroke(); x.restore();
    },
  };
}
