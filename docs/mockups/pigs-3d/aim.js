// Pull back and let go, like a catapult. Shared by the two games that slide pigs: the arrow, and turning a pull into [direction, power].
import { drags, onGround, onPage, wake } from './stage.js';
import { join, piece, solid, THREE } from './toon.js';

const DOTS = 6;
export function makeArrow(scene, size = 1) {
  const arrow = new THREE.Group(); arrow.visible = false; scene.add(arrow);
  for (let i = 0; i < DOTS; i++) { const r = size * (0.15 + i * 0.025); arrow.add(solid(piece(new THREE.CylinderGeometry(r, r, 0.1, 14), '#ffffff', { shade: null }), { line: 2 })); }
  const head = new THREE.Shape([[-0.75, 0], [0.75, 0], [0, 1.05]].map(([x, y]) => new THREE.Vector2(x * size, y * size)));
  arrow.add(solid(join([piece(new THREE.ExtrudeGeometry(head, { depth: 0.14, bevelEnabled: false }), '#f0242e', { turn: [Math.PI / 2, 0, 0], shade: null })]), { line: 2.6 }));
  return arrow;
}
/** full: pixels of pull for the hardest go. pig() is { x, z } now, can() whether it's your go, turn(angle, power) shows the pig getting ready, and go([angle, power]) is it. */
export function catapult(area, arrow, { full, long, gap, pig, can, turn, go }) {
  const pull = (dx, dy) => {
    const s = pig(), [x, y] = onPage([s.x, 0, s.z]), len = Math.hypot(dx, dy) || 1, to = onGround(x - (dx / len) * 40, y - (dy / len) * 40);
    return to && [Math.atan2(to.z - s.z, to.x - s.x), Math.min(1, len / full)];
  };
  drags(area, {
    start: can,
    move: (dx, dy) => {
      const how = pull(dx, dy), s = pig(); if (!how || !can()) return;
      const [a, p] = how, far = gap + 0.4 + p * long; arrow.visible = p > 0.08;
      arrow.position.set(s.x, 0.1, s.z); arrow.rotation.y = Math.PI / 2 - a;
      arrow.children.forEach((c, i) => { c.position.z = i < DOTS ? gap + ((far - gap) * i) / DOTS : far; c.position.y = i < DOTS ? 0 : 0.2; });
      turn(a, arrow.visible ? p : 0); wake();
    },
    end: (dx, dy) => { arrow.visible = false; const how = pull(dx, dy); if (how && how[1] > 0.08 && can()) go(how); wake(); },
  });
}
