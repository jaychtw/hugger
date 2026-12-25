// Record the actual scene, with no assist thumbnail to stand in for the hugger.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const noop = () => {};
const sprites = [], paws = [];
const Plush = new Proxy({
  draw(c, id, x, y, size, angle = 0) {
    sprites.push({ id, x, y, size, angle, alpha: c.globalAlpha });
  },
  reach(c, id, x, y, size, angle, side, pose, part) {
    if(part !== 'sleeve') paws.push({side, x:x+side*size*pose.wx/200, y:y+size*pose.wy/200});
  }
}, { get: (obj, key) => obj[key] ?? noop });
const { Flight, Stage } = vm.runInNewContext(
  read('flight.js') + '\n' + read('stage.js') + '\n;({ Flight, Stage })',
  { Plush, Breeze: { draw: noop }, Path2D: class {} }
);
function context() {
  const stack = [];
  const gradient = () => ({ addColorStop: noop });
  return new Proxy({
    globalAlpha: 1,
    save() { stack.push(this.globalAlpha); },
    restore() { this.globalAlpha = stack.pop(); },
    createLinearGradient: gradient,
    createRadialGradient: gradient
  }, { get: (obj, key) => obj[key] ?? noop });
}
for (const [w, h] of [[1280, 720], [390, 844], [320, 568], [844, 390]]) {
  test('front-facing catch stays in shot at '+w+' × '+h, () => {
    for (const hug of ['bear', 'frog', 'panda', 'robot']) {
      for (const friend of ['dumpling', 'kitten', 'cloud', 'puppy', 'starship']) {
        const stop = Flight.duration(friend);
        function check(elapsed, after, open=1, result='grace') {
          const approach = after === undefined;
          const label = hug+' and '+friend+' at '+elapsed+'s, '+(after ?? 'approach');
          const state = {screen:'game', hug, friend, elapsed, assist:false, low:false,
            open, after:after ?? 0, result:approach?'':result};
          sprites.length = paws.length = 0;
          Stage.render(context(), w, h, state, elapsed + state.after);
          const catcher = sprites.find(p => p.id === hug && p.alpha >= .9);
          const incoming = sprites.find(p => p.id === friend && p.alpha >= .9);
          assert.ok(catcher && incoming, label + ' must show both characters without a cut');
          assert.ok(catcher.size >= Math.min(w, h) * .24, label + ' needs a full-size hugger');
          assert.equal(paws.length, 2);
          if (approach) {
            assert.ok(catcher.x > 0 && catcher.x < w && catcher.y < h, label + ' outside frame');
            assert.ok(catcher.y > incoming.y, label + ' should wait below the friend');
            assert.ok(Math.cos(catcher.angle) > .75, label + ' should be upright');
            for(const p of paws) {
              assert.ok(p.y < catcher.y && p.x > 0 && p.x < w, label + ' needs visible lifted paws');
            }
            if (elapsed===stop) {
              assert.ok(paws.every(p=>p.side*(p.x-incoming.x)>0),label+' friend should be between paws');
            }
          }
          return Math.abs(paws[0].x-paws[1].x);
        }
        for (const t of [0, stop * .3, stop * .6, stop * .8, stop - .38]) check(t);
        const resting=check(stop,undefined,0);
        const open=check(stop);
        assert.ok(open > resting);
        assert.ok(check(stop,.18)<resting);
        for (const [delta,kind] of [[0,'grace'],[-.55,'wobble'],[-1,'early'],[.98,'late']]){
          for (const t of [0, .08, .25, .48, .65, .8, 1.2, 2.4]) check(stop+delta, t, 1, kind);
        }
      }
    }
  });
}
