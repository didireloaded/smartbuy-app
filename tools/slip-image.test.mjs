// node --test tools/slip-image.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clear, even, lean, paper } from '../src/data/slip-image.ts';
/** A dark table with a sheet of paper on it, and rows of print that lean by `deg`. */
const photo = (w, h, box, deg = 0, light = () => 1) => {
  const data = new Uint8ClampedArray(w * h), t = Math.tan((deg * Math.PI) / 180);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const on = x >= box.x && x < box.x + box.w && y >= box.y && y < box.y + box.h, r = ((y - x * t) % 20 + 20) % 20, ink = on && x > box.x + 20 && x < box.x + box.w - 20 && y > box.y + 20 && y < box.y + box.h - 20 && r < 6 && x % 9 < 6;
    data[y * w + x] = (ink ? 40 : on ? 240 : 70) * light(x);
  }
  return { data, w, h };
};
const box = { x: 60, y: 50, w: 180, h: 260 }, near = (a, b, d) => assert.ok(Math.abs(a - b) <= d, `${a} is not ${b}`);
test('finds the paper, also when half of it is in a shadow', () => {
  const p = paper(photo(300, 400, box)); near(p.x, 60, 6); near(p.w, 180, 10); near(p.h, 260, 10);
  const half = photo(300, 400, box, 0, (x) => (x > 150 ? 0.5 : 1)); near(paper(half, true).w, 180, 14);
  assert.equal(paper({ data: new Uint8ClampedArray(9000).fill(120), w: 100, h: 90 }), null);
});
test('measures how far the print leans', () => { for (const d of [-9, -3, 0, 4.5, 11]) near(lean(photo(520, 520, { x: 0, y: 0, w: 520, h: 520 }, d)), d, 0.5); });
test('evens out a shadow and wipes what is too big to be print', () => {
  const g = clear(even(photo(300, 400, box, 0, (x) => 1 - x / 500))), at = (x, y) => g.data[y * 300 + x];
  assert.ok(at(66, 60) > 200 && at(232, 300) > 200); assert.ok(at(90, 82) < 110, 'print stays'); assert.ok(at(57, 180) > 200, 'the edge of the table is gone');
});
