// Record the actual scene, with no assist thumbnail to stand in for the hugger.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const noop = () => {};
const sprites = [], paws = [], insets = [];
const observe = (c,w,h,s,sample,zone) => insets.push({sample,zone});
const Plush = new Proxy({
  draw(c, id, x, y, size, angle = 0, t, mood, stretch, hugging, look, pose) {
    sprites.push({ id, x, y, size, angle, pose, alpha: c.globalAlpha });
  },
  reach(c, id, x, y, size, angle, side, pose, part) {
    if(part !== 'sleeve') paws.push({side, pose, x:x+side*size*pose.wx/200, y:y+size*pose.wy/200});
  }
}, { get: (obj, key) => obj[key] ?? noop });
const { Flight, Stage, Profile } = vm.runInNewContext(
  read('flight.js') + '\n' + read('profile.js') + '\nProfile.draw = observe;\n' + read('stage.js') + '\n;({ Flight, Stage, Profile })',
  { Plush, observe, Breeze: { draw: noop }, Path2D: class {} }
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
for (const [w, h] of [[1280, 720], [390, 844], [320, 568], [844, 390], [720, 720], [1344, 756]]) {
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
          const unit = catcher.size / 200;
          assert.ok(catcher.pose && catcher.y + (catcher.pose.depth + 1)*unit >= h,
            label + ' torso must extend through the lower crop');
          assert.ok(Math.abs(catcher.x - w/2) < w*.02, label + ' stay centered');
          if (approach) {
            assert.ok(catcher.x > 0 && catcher.x < w && catcher.y < h, label + ' outside frame');
            assert.ok(catcher.y > incoming.y, label + ' should wait below the friend');
            assert.ok(Math.cos(catcher.angle) > .75, label + ' should be upright');
            for(const p of paws) {
              const { wx, wy, sx, sy } = p.pose;
              const reach = Math.hypot(wx-sx, wy-sy);
              assert.ok(reach <= 176, label + ' shoulder-to-wrist span is too long');
              assert.ok(wx-sx > (sy-wy)*.88, label + ' arms must open diagonally');
              assert.ok(p.x >= 42*unit && p.x <= w-42*unit, label + ' leave room for pads');
              assert.ok(p.y < catcher.y && p.x > 0 && p.x < w, label + ' needs visible lifted paws');
            }
            if (elapsed===stop) {
              assert.ok(incoming.y + incoming.size*.4 < catcher.y - 90*unit,
                label + ' brake in the sky above the head');
              if (w === 1344 && h === 756) {
                const face = catcher.y + (catcher.pose.dy - 48)*unit;
                assert.ok(face/h > .55 && face/h < .61, label + ' low-angle face position');
                assert.ok(paws.every(p => p.y/h > .375 && p.y/h < .55), label + ' paws frame face');
              }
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

test('the inset follows the exact same flight and hides for the embrace', () => {
  for (const friend of ['dumpling', 'kitten', 'cloud', 'puppy', 'starship']) {
    for (const at of [-1, -.38, 0, .4, .51]) {
      const elapsed = Flight.duration(friend) + at;
      const s = {screen:'game', hug:'bear', friend, elapsed, open:0, result:'', assist:true};
      insets.length = 0;
      Stage.render(context(), 1280, 720, s, elapsed);
      assert.equal(insets.length, 1);
      assert.equal(insets[0].sample.z, Flight.sample(friend, elapsed).z);
      assert.equal(insets[0].zone, Flight.judge(friend, elapsed) === 'grace');
      s.assist = false;
      Stage.render(context(), 1280, 720, s, elapsed);
      s.assist = true;
      s.result = Flight.judge(friend, elapsed);
      s.after = .25;
      Stage.render(context(), 1280, 720, s, elapsed + s.after);
      assert.equal(insets.length, 1);
    }
  }
});

test('the folded paws leave the friend’s eyes visible', () => {
  for (const [w, h] of [[1344, 756], [390, 844]]) {
    for (const friend of ['dumpling', 'kitten', 'cloud', 'puppy', 'starship']) {
      for (const result of ['grace', 'wobble']) {
        const elapsed = Flight.duration(friend) - (result === 'grace' ? 0 : .56);
        for (const after of [.75, 1.25, 1.6, 2.4]) {
          sprites.length = paws.length = 0;
          const s = { screen:'game', hug:'bear', friend, elapsed, open:1, result, after };
          Stage.render(context(), w, h, s, elapsed + after);
          const toy = sprites.find(sprite => sprite.id === friend);
          assert.ok(paws.every(p => p.y - toy.y > toy.size * .29));
          assert.ok(Math.abs(toy.x - w/2) < toy.size * .53);
        }
      }
    }
  }
});

test('portrait inset stays clear of glides and flips on a small phone', () => {
  const w = 320, h = 568;
  for (const friend of ['kitten', 'starship', 'cloud']) {
    const s = {screen:'game', hug:'bear', friend, safe:32, right:12, open:1, result:'', assist:true};
    const box = Profile.bounds(w,h,s);
    for (let elapsed=0; elapsed<Flight.duration(friend); elapsed+=.04) {
      sprites.length = paws.length = 0;
      s.elapsed = elapsed;
      Stage.render(context(),w,h,s,elapsed);
      const toy = sprites.find(p => p.id === friend);
      assert.ok(toy.x+toy.size*.49 <= box.x || toy.y-toy.size*.44 >= box.y+box.height,
        friend + ' behind inset at ' + elapsed);
    }
  }
});

test('the landing compresses only after a paw reaches the toy', () => {
  for (const [w,h] of [[1280,720],[390,844]]) {
    for (const friend of ['dumpling','starship','puppy','kitten','cloud']) {
      const elapsed = Flight.duration(friend);
      function frame(after) {
        sprites.length = paws.length = 0;
        const state = {screen:'game', hug:'bear', friend, elapsed, result:'grace', after, open:1};
        Stage.render(context(), w, h, state, elapsed + after);
        const toy = sprites.find(p => p.id === friend);
        const hero = sprites.find(p => p.id === 'bear');
        const gap = Math.min(...paws.map(p => Math.hypot(p.x - toy.x,p.y - toy.y)));
        return {gap:gap / toy.size, compression:hero.pose.squash};
      }
      const at = Flight.impactAt('grace');
      const approach = frame(.17);
      assert.ok(approach.gap > .67);
      assert.equal(approach.compression,0);
      assert.equal(frame(at-.01).compression,0);
      const contact = frame(at);
      assert.ok(contact.gap < .70, friend + ' still out of reach ' + contact.gap);
      assert.ok(frame(at+.07).compression > .04);
    }
  }
});
