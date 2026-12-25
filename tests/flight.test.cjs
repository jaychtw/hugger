// Run with node --test tests/flight.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
require('../flight.js');
const { duration, sample, judge } = globalThis.Flight;
const ids = ['dumpling', 'kitten', 'cloud', 'puppy', 'starship'];

for (const id of ids) {
  const end = duration(id);
  const at = (t) => sample(id, t);
  test(id + ' has one readable catch window and a gentle stop', () => {
    assert.deepEqual(at(-5), at(0));
    assert.equal(at(0).z, 1);
    assert.ok(Math.abs(at(end).z) < 1e-10);
    assert.equal(at(end - 0.38).z, 0.1);
    assert.equal(at(end + 0.40).z, -0.1);
    assert.ok(Math.abs(at(end - 0.001).z - at(end + 0.001).z) < 0.00001);
    assert.ok(at(end + 1).z < -0.3);
    for (const [offset, result] of [
      [-0.721, 'early'], [-0.72, 'wobble'], [-0.381, 'wobble'], [-0.38, 'grace'],
      [0, 'grace'], [0.4, 'grace'], [0.401, 'wobble'], [0.74, 'wobble'], [0.741, 'late']
    ]) assert.equal(judge(id, end + offset), result);
  });

  test(id + ' shares the side view band and stays smooth across frames', () => {
    let prev = at(0);
    for (let i = 1; i <= (end + 1) * 500; i++) {
      const t = i / 500;
      const s = at(t);
      for (const value of Object.values(s)) assert.ok(Number.isFinite(value));
      if (Math.abs(Math.abs(s.z) - 0.1) > 1e-9) {
        assert.equal(judge(id, t) === 'grace', Math.abs(s.z) < 0.1);
      }
      assert.ok(Math.abs(s.x) < 0.28 && Math.abs(s.y) < 0.055);
      assert.ok(Math.abs(s.stretch - 1) < 0.15);
      assert.ok(s.cue >= 0 && s.cue <= 1);
      assert.ok(Math.abs(s.z - prev.z) < 0.0012);
      assert.ok(Math.abs(s.angle - prev.angle) < 0.016);
      if (id !== 'puppy') assert.ok(s.z <= prev.z);
      if (t >= end) {
        assert.ok(Math.abs(s.x) + Math.abs(s.y) < 1e-8);
        assert.ok(Math.abs(1 - Math.cos(s.angle)) < 1e-8);
      }
      prev = s;
    }
  });
}

test('the first four friends keep their signatures', () => {
  assert.equal(sample('dumpling', 4.08).cue, 1);
  assert.ok(sample('kitten', 0).x < -0.22);
  assert.ok(Math.cos(sample('kitten', 4.13).angle) < -0.97);
  assert.ok(Math.cos(sample('kitten', 4.82).angle) > 0.999);
  assert.ok(sample('cloud', 0.7).x > 0.15 && sample('cloud', 2.5).x < -0.15);
  assert.ok(sample('puppy', 3.22).z < sample('puppy', 4).z);
  assert.equal(judge('puppy', 3.22), 'early');
});

test('Starship brakes above the zone, trims laterally and settles tail-first', () => {
  const at = (t) => sample('starship', t);
  assert.ok(at(2.3).z - at(2.5).z > 0.09);
  assert.equal(at(2.88).cue, 1);
  assert.ok(at(3.3).z - at(3.77).z < 0.01 && at(3.77).z > 0.2);
  assert.equal(judge('starship', 3.77), 'early');
  assert.ok(at(0).x > 0 && at(3.18).x < 0);
  assert.ok(at(4.7).cue > 0.5);
  assert.equal(Math.abs(at(4.62).angle), 0);
  assert.equal(Math.abs(at(4.62).x), 0);
});
