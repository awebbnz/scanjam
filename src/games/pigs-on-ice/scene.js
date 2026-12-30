// The ice in 3D. It only draws what it's told, so the flat version (flat.js) can stand in for it at any moment. Loaded with import(), because
// Three.js comes with it.
import { makePig } from '../../kit/3d/pig.js';
import { draw, look, onGround, onPage, open, ready, soften } from '../../kit/3d/stage.js';
import { flat, join, piece, picture, solid, THREE } from '../../kit/3d/toon.js';
import { disc, drawRink, drawTag, MINE } from './rink.js';
import { HOME, RINK } from './rules.js';

const SIZE = 0.92, UP = -0.28; // pigs look up a little, so you can see their faces
const DOTS = 6;

/** Null if this phone can't draw it. changed() is called when the phone takes its graphics back, or returns them. */
export function startScene(changed) {
  const canvas = open(changed);
  if (!canvas) return null;
  const scene = new THREE.Scene(), pigs = new Map();
  const lie = (sheet, y, order) => { sheet.rotation.x = -Math.PI / 2; sheet.position.y = y; sheet.renderOrder = order; return sheet; };
  scene.add(
    solid(piece(new THREE.CylinderGeometry(RINK, RINK * 0.94, 1.1, 56), '#8fe2ff', { at: [0, -0.57, 0], shade: '#0a5fc4' }), { line: 3.4 }),
    lie(flat(picture(drawRink, RINK * 2, RINK * 2, 1024), RINK * 2), 0.01, 0),
  );
  const mark = lie(flat(picture((x) => { disc(x, 1.62, '#111'); disc(x, 1.5, MINE); disc(x, 1.24, '#111'); x.globalCompositeOperation = 'destination-out'; disc(x, 1.12, '#000'); }, 3.3, 3.3, 256), 3.3, 3.3, { depthWrite: false }), 0.02, 0.4);
  scene.add(mark);

  // The arrow: a row of dots and a head.
  const arrow = new THREE.Group(), tip = new THREE.Shape([[-0.75, 0], [0.75, 0], [0, 1.05]].map(([x, y]) => new THREE.Vector2(x, y)));
  for (let i = 0; i < DOTS; i++) { const r = 0.15 + i * 0.025; arrow.add(solid(piece(new THREE.CylinderGeometry(r, r, 0.1, 14), '#ffffff', { shade: null }), { line: 2 })); }
  arrow.add(solid(join([piece(new THREE.ExtrudeGeometry(tip, { depth: 0.14, bevelEnabled: false }), '#f0242e', { turn: [Math.PI / 2, 0, 0], shade: null })]), { line: 2.6 }));
  scene.add(arrow);

  const tagged = (p) => {
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: picture((x) => drawTag(x, p, p.mine), 24, 24, 96), transparent: true, depthTest: false }));
    tag.scale.setScalar(p.mine ? 1.2 : 0.95); tag.position.set(0, 2.55, -0.2); tag.renderOrder = p.mine ? 7 : 6;
    return tag;
  };
  const pigFor = (p) => {
    const key = [p.id, p.hex, p.icon, p.name[0], p.mine].join(' ');
    if (!pigs.has(key)) { const pig = makePig(p.hex); pig.group.add(tagged(p)); scene.add(pig.group); pigs.set(key, pig); }
    return pigs.get(key);
  };
  const rim = Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * 2 * Math.PI; return [Math.cos(a) * RINK, 0, Math.sin(a) * RINK]; });

  return {
    canvas, ready, soften, onPage, onGround,
    /** Draws the pigs, each a pose from replay.js with its player's looks, and the arrow { x, z, way, power } if you're aiming. */
    draw(all, aim, box) {
      const high = Math.max(1.05, Math.min(1.7, (box.height / box.width) * 1.5 - 0.1)); // the taller the space, the more it's seen from above
      look([0, high, 1], [...rim, [-HOME - 1.5, 0, 0], [HOME + 1.5, 0, 0], [0, 3.4, -HOME - 0.4], [0, -1, RINK * 0.95]], box);
      for (const pig of pigs.values()) pig.group.visible = false;
      mark.visible = false;
      for (const p of all) {
        const pig = pigFor(p);
        pig.group.visible = !p.gone;
        pig.group.position.set(p.x, p.y, p.z);
        pig.spin.rotation.set(UP + p.tilt, p.turn, 0, 'YXZ');
        pig.spin.scale.set(SIZE * (1 + p.squash), SIZE * (1 - p.squash * 1.2), SIZE * (1 + p.squash));
        pig.mood(p.ouch ? 'ouch' : 'happy');
        pig.crown.visible = Boolean(p.crown);
        pig.shade.visible = p.afloat && p.y < 0.4;
        if (p.mine && p.afloat && !p.gone) { mark.visible = true; mark.position.x = p.x; mark.position.z = p.z; }
      }
      arrow.visible = Boolean(aim);
      if (aim) {
        const gap = 1.5, far = gap + 0.4 + aim.power * 5;
        arrow.position.set(aim.x, 0.1, aim.z); arrow.rotation.y = Math.PI / 2 - aim.way;
        arrow.children.forEach((c, i) => c.position.set(0, i < DOTS ? 0 : 0.2, i < DOTS ? gap + ((far - gap) * i) / DOTS : far));
      }
      draw(scene);
    },
  };
}
