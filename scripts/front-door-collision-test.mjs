import assert from 'node:assert/strict';
import { Game } from '../src/core/Game.js';
import { Controls } from '../src/core/Controls.js';

const status = { textContent: '' };
globalThis.document = { querySelector(selector) {
  assert.equal(selector, '#runtime-status');
  return status;
} };
function fixture(x, z, open = false) {
  const door = { userData: { open }, rotation: { y: open ? -Math.PI / 2 : 0 } };
  const game = {
    camera: { position: { x, y: 1.65, z } },
    house: { door, closets: [] },
    looseProps: { held: null },
    interactionTarget: () => door,
    emitNoise() {}
  };
  const controls = Object.assign(Object.create(Controls.prototype), { game, radius: .34, colliders: [] });
  game.controls = controls;
  return { door, p: game.camera.position, use: () => Game.prototype.interact.call(game),
    move: (x, z) => controls.tryMove(x, z) };
}
const jamb = fixture(-.757, 7.234);
jamb.use();
assert.equal(jamb.door.userData.open, false, 'Opening beside the left jamb must not overlap the standing player');
assert.equal(jamb.door.rotation.y, 0);
assert.equal(status.textContent, 'STEP CLEAR OF THE DOOR');
jamb.move(0, 7.234);
assert.equal(jamb.p.x, 0, 'The player can sidestep while the door is still closed');
jamb.use();
assert.equal(jamb.door.userData.open, true);
assert.equal(jamb.door.rotation.y, -Math.PI / 2);
assert.equal(status.textContent, 'DOOR OPEN');
jamb.move(-.757, 7.234);
assert.equal(jamb.p.x, 0, 'The open leaf still blocks movement');
jamb.move(0, 6.4);
assert.equal(jamb.p.z, 6.4, 'The centered doorway is passable');
jamb.use();
assert.equal(jamb.door.userData.open, true, 'Door cannot close onto the player in the threshold');
jamb.move(0, 5.5);
jamb.use();
assert.equal(jamb.door.userData.open, false, 'The door closes after the player steps clear');
jamb.move(0, 6.4);
assert.equal(jamb.p.z, 5.5, 'The closed leaf still blocks movement');
console.log('Front door: left jamb, clear opening, passage, safe closing, and both collision states passed.');
