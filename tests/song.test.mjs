import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTimeline, deskCues, duration, parts, scenes } from '../CongratulationsApp/wwwroot/js/song.mjs';

test('all 66 supplied lines are reachable in order, without words over the pre-roll', () => {
  const at = createTimeline();
  let previous;
  assert.equal(at(0).line, undefined);
  assert.equal(scenes.flatMap(scene => scene.lines).length, 66);
  for (const scene of scenes) {
    for (const cue of scene.lines) {
      const [start, text] = cue;
      assert.equal(at(start - .01).line, previous);
      assert.equal(at(start).scene, scene);
      assert.equal(at(start).line, cue);
      assert.equal(parts(scene, text).map(part => part.text).join(''), text);
      previous = cue;
    }
  }
  assert.equal(at(duration).line, previous);
});

test('the three choruses have distinct answers, including both voices in the final hook', () => {
  const hooks = scenes.filter(scene => scene.drop);
  const at = createTimeline();
  const responses = hooks.map(scene => parts(scene, at(scene.drop).line[1])
    .filter(part => part.echo).map(part => part.voice));
  assert.deepEqual(responses, [['Post Malone'], ['Quavo'], ['Quavo', 'Post Malone']]);
});

test('seeking into a phrase restores its floating objects and the same place in the beat', () => {
  const at = createTimeline();
  const before = at(2);
  assert.equal(before.musicMs, undefined);
  assert.equal(before.charms, undefined);

  const lighters = at(87);
  assert.deepEqual(lighters.charms, ['lighter', 'lighter']);
  assert.deepEqual(at(155).charms, ['ring', 'champagne']);
  assert.deepEqual(at(160).charms, ['football', 'key']);
  assert.deepEqual(at(87, true).charms, lighters.charms);
  assert.equal(at(87.5, true).musicMs, lighters.musicMs + 500);
  assert.equal(at(duration).musicMs, undefined);
  assert.equal(at(duration).charms, undefined);
});

test('desk jumps land on the matching song moment without adding lyric sections', () => {
  const at = createTimeline();
  for (const cue of deskCues) {
    assert.equal(at(cue.start).prop, cue.id);
    assert.equal(at(cue.start).scene, cue.scene);
  }
  assert.equal(at(100).prop, 'tv');
  assert.equal(at(106.79).prop, 'tv');
  assert.equal(at(106.8).prop, 'chorus2');
  assert.equal(at(170.19).prop, 'quavo');
  const phone = at(170.2);
  assert.equal(phone.prop, 'pocket');
  assert.match(phone.line[1], /play on my phone/);
  assert.equal(at(177.39).prop, 'pocket');
  assert.equal(at(177.4).prop, 'chorus3');
});

test('the phone and mixer hand off on the lyrics without moving the first burst', () => {
  const at = createTimeline();
  assert.equal(at(35).prop, 'chorus1');
  const record = at(35.1, true);
  assert.equal(record.prop, 'record');
  assert.ok(record.charms.includes('record'));
  assert.equal(record.drop, false);
  at(37);
  assert.equal(at(37.1, true).drop, true);

  assert.equal(at(52.6).prop, 'post');
  assert.equal(at(75.9).prop, 'post');
  const shot = at(76, true);
  assert.equal(shot.prop, 'basketball');
  assert.match(shot.line[1], /drop the ball/);
  const flames = at(84);
  assert.equal(flames.prop, 'lighters');
  assert.match(flames.line[1], /lighters to the sky/);
  assert.deepEqual(flames.charms, ['lighter', 'lighter']);
  assert.deepEqual(at(99.9).charms, flames.charms);
  assert.equal(at(83.9).prop, 'basketball');
  assert.equal(at(69).prop, 'post');
});

test('video cuts restore drifting paper and broken glass even on paused or backward seeks', () => {
  const at = createTimeline();
  const first = at(42).shower;
  assert.ok(first);
  assert.equal(at(43.35).shower, undefined);
  assert.equal(at(102.89).cracked, false);
  const hit = at(102.9, true);
  assert.ok(hit.cracked && hit.continuous);
  assert.equal(hit.shower, undefined);
  assert.ok(at(107).shower);
  assert.ok(at(200).shower);
  const rewind = at(216);
  assert.equal(rewind.shower, undefined);
  assert.ok(rewind.cracked && rewind.charms.includes('tv'));
  assert.equal(at(218.2).cracked, false);
  assert.equal(at(104, true).continuous, false);
  assert.equal(at(104).cracked, true);
  assert.equal(at(42).shower, first);
  assert.equal(at(0).cracked, false);
});

test('a jump updates the light and prop without backfilling drops; replay rearms them', () => {
  const at = createTimeline();
  const hook = scenes[5];
  const jump = at(hook.drop + 1, true);
  assert.equal(jump.scene, hook);
  assert.equal(jump.lit, true);
  assert.equal(jump.drop, false);
  assert.equal(at(0).lit, false);

  function cross(read) {
    read(hook.drop - .15);
    return read(hook.drop + .05, true).drop;
  }
  assert.equal(cross(at), true);
  assert.equal(cross(at), false);
  assert.equal(cross(createTimeline()), true);

  const paused = createTimeline();
  paused(hook.drop - .1, true);
  assert.equal(paused(hook.drop).drop, false);
  assert.equal(paused(hook.drop + .1, true).drop, false);
});
