import { barMs } from './song.mjs';

const paperColors = ['#ff637d', '#52dcd8', '#ffb339', '#558fff', '#fff6e0', '#d2b5ff'];
const strips = Array.from({ length: 200 }, () => ({
  x: Math.random(), y: Math.random(), depth: .54 + Math.random(), turn: Math.random() * 2 - 1
}));

// Rebuild the same tumble from song time, including after a seek or speed change.
function paintDrift(ctx, seconds, [start, end], colors) {
  const { width, height } = ctx.canvas;
  ctx.resetTransform();
  ctx.clearRect(0, 0, width, height);
  const fade = Math.min(1, (seconds - start) / .28, (end - seconds) / .42);
  if (fade <= 0) return;
  const count = Math.min(strips.length, 64 + width / 11);
  const size = Math.max(11, Math.min(26, height * .038));
  for (let i = 0; i < count; i++) {
    const strip = strips[i];
    const phase = seconds * strip.depth + i;
    const y = ((strip.y + phase * .12) % 1) * (height + 64) - 32;
    if (y <= 0) continue;
    const x = width * strip.x + 24 * Math.sin(phase) * strip.depth;
    const length = size * strip.depth;
    const breadth = length * (.09 + .29 * Math.abs(Math.cos(phase)));
    const angle = phase * strip.turn;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    ctx.setTransform(cos, sin, -sin, cos, x, y);
    ctx.globalAlpha = fade * Math.min(1, y / 32) * (.28 + .44 * strip.depth);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(-length / 2, -breadth / 2, length, breadth);
    ctx.fillStyle = '#ffffff40';
    ctx.fillRect(-length / 2, -breadth / 2, length, breadth * .22);
  }
}

export function createDesk(root, signal) {
  const get = selector => root.querySelector(selector);
  const on = (target, event, action) => target.addEventListener(event, action, { signal });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const effects = get('#effects-toggle');
  const foil = get('.foil');
  const sparks = window.confetti.create(foil);
  const props = [...root.querySelectorAll('[data-prop]')];
  const tape = get('.tape');
  const hint = get('#action-hint');
  const drift = get('.drift');
  const paper = drift.getContext('2d');
  const tv = get('.television');
  const pocket = get('.pocket');
  const star = get('.catch');
  const bars = [...pocket.querySelectorAll('.bars i')];
  const dial = get('.dial');
  const lights = get('#lights');
  const cobalt = get('#cobalt');
  const amber = get('#amber');
  const phone = get('.phone');
  const record = get('.record');
  const lighters = get('.lighters');
  const wicks = [...lighters.querySelectorAll('button')];
  const pads = [...root.querySelectorAll('.pads button')];
  const shot = get('.shot');
  const cord = get('.ripcord');
  const stamp = get('.stamp');
  const charms = get('.charms');
  const buttons = [...charms.querySelectorAll('.charm')];
  const groove = [];
  const accents = new Map();
  let low = false;
  let lastBurst = -Infinity;
  let catches = 0;
  let cue;
  let driftFrame;
  let volley;

  // Both canvases fill the same space. Observe the one that stays visible between showers.
  const resize = new ResizeObserver(async ([{ contentRect }]) => {
    const scale = Math.min(1, 1920 / contentRect.width, 1080 / contentRect.height);
    const width = Math.round(contentRect.width * scale);
    const height = Math.round(contentRect.height * scale);
    if (!width || !height || (drift.width === width && drift.height === height)) return;
    drift.width = width;
    drift.height = height;
    if (!drift.hidden) showDrift();
    // canvas-confetti keeps its original clear rectangle until the volley ends.
    if (volley) await volley;
    if (signal.aborted) return;
    if (foil.width !== drift.width) foil.width = drift.width;
    if (foil.height !== drift.height) foil.height = drift.height;
  });
  resize.observe(foil);
  signal.addEventListener('abort', () => resize.disconnect(), { once: true });

  function stopGroove() {
    for (const animation of groove) animation.cancel();
    groove.length = 0;
  }

  function stopDrift() {
    cancelAnimationFrame(driftFrame);
    driftFrame = undefined;
  }

  function showDrift() {
    stopDrift();
    drift.hidden = !cue?.shower || root.dataset.fx !== 'full';
    if (drift.hidden) return;
    const colors = cue.scene.id === 'chorus3' ? mix() : paperColors;
    function draw() {
      // Borrow the already synchronized beat clock between samples. Paused seeks paint one frame.
      const offset = groove.length ? (groove[0].currentTime - cue.musicMs) / 1000 : 0;
      paintDrift(paper, cue.time + offset, cue.shower, colors);
      if (groove.length) driftFrame = requestAnimationFrame(draw);
    }
    draw();
  }

  function stop() {
    stopGroove();
    stopDrift();
    sparks.reset();
    for (const animation of accents.values()) animation.cancel();
    accents.clear();
  }

  function setEffects() {
    stop();
    root.dataset.fx = motion.matches ? 'still' : low ? 'low' : 'full';
    const label = motion.matches ? 'Reduced motion' : low ? 'Low Effects' : 'Malone Mode';
    effects.disabled = motion.matches;
    effects.querySelector('span').textContent = label;
    effects.title = motion.matches ? 'Following system settings' : `Switch to ${low ? 'Malone Mode' : 'Low Effects'}`;
    effects.setAttribute('aria-label', `${label}. ${effects.title}`);
    showDrift();
  }
  on(motion, 'change', setEffects);
  on(effects, 'click', () => {
    low = !low;
    setEffects();
  });
  setEffects();

  function animate(element, frames, duration) {
    if (root.dataset.fx !== 'full') return;
    accents.get(element)?.cancel();
    accents.set(element, element.animate(frames, { id: 'desk', duration, easing: 'cubic-bezier(.18,.65,.32,1)' }));
  }

  function pulse(side) {
    const speaker = get(`.speaker.${side}`);
    animate(speaker.querySelector('.cone'), { transform: ['scale(1)', 'scale(1.08)', 'scale(1)'] }, 540);
    animate(speaker.querySelector('.wave'), [
      { scale: .84, opacity: 0 }, { offset: .2, opacity: .69 }, { scale: 2.7, opacity: 0 }
    ], 1100);
    animate(get(`.beam.${side}`), { scale: ['1', '1.65 1', '1'] }, 950);
    animate(get(`.wash.${side}`), { scale: [1, 1.25, 1] }, 1250);
  }

  function mix() {
    const colors = ['#f9fbff', '#aab2c7'];
    if (root.classList.contains('lit')) {
      for (let i = 0; i < cobalt.valueAsNumber; i += 18) colors.push('#3159ff', '#9bcdff');
      for (let i = 0; i < amber.valueAsNumber; i += 18) colors.push('#ff7732', '#ffce67');
    }
    return colors;
  }

  function burst(sides, count, { automatic, origin, stars } = {}) {
    if (!automatic && performance.now() - lastBurst < 180) return;
    lastBurst = performance.now();
    if (motion.matches) {
      for (const side of sides) get(`.speaker.${side}`).classList.toggle('accented');
      return;
    }
    const colors = mix();
    for (const side of sides) {
      pulse(side);
      volley = sparks({
        origin: origin ?? { x: side === 'left' ? .06 : .94, y: .8 },
        angle: side === 'left' ? 64 : 116,
        particleCount: low ? Math.ceil(count / 5) : count,
        startVelocity: origin || low ? 22 : 50, spread: origin ? 300 : low ? 40 : 76,
        ticks: origin || low ? 75 : 165, scalar: 1.1, gravity: .82,
        shapes: stars ? ['star', 'square'] : ['square'], colors
      });
    }
  }

  const sides = ['left', 'right'];
  for (const side of sides) on(get(`.speaker.${side}`), 'click', () => burst([side], 54));

  // A touch held across a cut can send its click to the new object under the finger.
  for (const [area, key] of [[get('.props'), 'prop'], [charms, 'charms']]) {
    let pressedCue;
    on(area, 'pointerdown', () => { pressedCue = cue[key]; });
    area.addEventListener('click', event => {
      if (event.detail && pressedCue !== cue[key]) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, { capture: true, signal });
  }

  buttons.forEach((button, index) => on(button, 'click', () => {
    const name = cue.charms[index];
    if (name === 'lighter') return raiseLighter(index);
    const pin = button.getBoundingClientRect();
    const frame = foil.getBoundingClientRect();
    const origin = {
      x: (pin.left + pin.width / 2 - frame.left) / frame.width,
      y: (pin.top + pin.height / 2 - frame.top) / frame.height
    };
    if (!tv.hidden && name === 'tv') setScreen(true, true);
    if (!record.hidden && name === 'record') flipRecord();
    button.classList.toggle('popped');
    animate(button.querySelector('svg'), { transform: ['rotate(0deg)', `rotate(${index ? -360 : 360}deg)`] }, 760);
    burst([sides[index]], 36, { origin });
  }));

  function showCharms(pair, moving) {
    charms.hidden = !pair;
    if (!pair) return;
    buttons.forEach((button, i) => {
      const name = pair[i];
      button.querySelector('.pin').setAttribute('href', `#pin-${name}`);
      if (name === 'lighter') {
        button.title = `Raise the ${sides[i]} booth lighter`;
        button.ariaPressed = wicks[i].ariaPressed;
      } else {
        button.title = `Pop the ${sides[i]} ${name === 'tv' ? 'TV' : name}`;
        button.removeAttribute('aria-pressed');
      }
      button.setAttribute('aria-label', button.title);
      button.classList.remove('popped');
      if (moving) animate(button.querySelector('svg'), { transform: ['translateY(14%) rotateY(52deg)', 'none'] }, 480);
    });
  }

  function followBeat(musicMs, rate) {
    if (musicMs === undefined || root.dataset.fx !== 'full' || !root.classList.contains('running')) {
      if (groove.length) stopGroove();
      return;
    }
    // Run on the compositor between clock samples; only re-phase on a seek, rate change or drift.
    const first = groove[0];
    if (first && first.playbackRate === rate && Math.abs(first.currentTime - musicMs) < 110) return;
    if (!first) {
      const beat = { id: 'groove', duration: barMs, iterations: Infinity };
      const thump = [
        { scale: 1.12, easing: 'ease-out' }, { scale: 1, offset: .19 }, { scale: 1, offset: .44 },
        { scale: 1.09, offset: .5, easing: 'ease-out' }, { scale: 1, offset: .68 },
        { scale: 1, offset: .94 }, { scale: 1.12 }
      ];
      for (const element of root.querySelectorAll('.cone, .charm svg')) groove.push(element.animate(thump, beat));
      buttons.forEach((button, i) => {
        const tilt = i ? -1 : 1;
        const crest = { rotate: `${18 * tilt}deg`, translate: `-6% ${8 * tilt}%`, easing: 'ease-in-out' };
        const trough = { rotate: `${-6 * tilt}deg`, translate: `6% ${-8 * tilt}%`, easing: 'ease-in-out' };
        groove.push(button.querySelector('svg').animate([crest, trough, crest], { ...beat, duration: barMs * 2 }));
      });
    }
    for (const animation of groove) {
      animation.playbackRate = rate;
      animation.currentTime = musicMs;
    }
  }

  // Keep fader changes out of the player, lyrics and the other channel.
  const surfaces = new Map([[lights, [dial, get('.atmosphere')]]]);
  [cobalt, amber].forEach((input, i) => {
    const channel = root.querySelectorAll(`:is(.beam, .wash, .gel, .speaker).${sides[i]}`);
    surfaces.set(input, [input, shot, ...channel]);
  });
  function setLight(control, targets = surfaces.get(control)) {
    const variable = control === lights ? '--level' : `--${control.id}`;
    const value = control.valueAsNumber / 100;
    for (const surface of targets) surface.style.setProperty(variable, value);
  }
  for (const input of surfaces.keys()) on(input, 'input', () => setLight(input));

  function turn(event) {
    const rect = dial.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    if (Math.hypot(x, y) > rect.width / 8) {
      const angle = Math.atan2(x, -y) * 180 / Math.PI;
      lights.value = Math.round((angle + 135) / 2.7);
    } else if (event.type === 'pointerdown') {
      lights.value = lights.valueAsNumber === 100 ? 0 : lights.valueAsNumber + 20;
    }
    setLight(lights);
  }
  on(dial, 'pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    lights.focus({ preventScroll: true });
    dial.setPointerCapture(event.pointerId);
    turn(event);
  });
  on(dial, 'pointermove', event => {
    if (dial.hasPointerCapture(event.pointerId)) turn(event);
  });

  on(phone, 'click', () => {
    phone.classList.add('answered');
    describe(phone);
    animate(get('.signal'), { strokeDasharray: ['0 100', '100 0'] }, 780);
    pulse('left');
  });

  function setScreen(cracked, impact) {
    root.classList.toggle('cracked', cracked);
    if (tv.hidden) return;
    tape.textContent = cracked ? 'Off air' : tv.dataset.note;
    hint.textContent = cracked ? 'Tap for another hit' : tv.dataset.hint;
    tv.setAttribute('aria-label', cracked ? 'Hit the cracked TV again' : 'Smash the studio TV');
    if (!cracked) tv.classList.remove('struck');
    if (impact) {
      tv.classList.toggle('struck');
      animate(tv.querySelector('svg'), { transform: ['rotate(-6deg) scale(.91)', 'rotate(3deg)', 'none'] }, 490);
      animate(get('.shards'), [
        { scale: .18, opacity: 1 }, { scale: 1, opacity: .9, offset: .76 }, { scale: 1.32, opacity: 0 }
      ], 950);
      pulse('right');
    }
  }
  on(tv, 'click', () => setScreen(true, true));

  pads.forEach((pad, index) => on(pad, 'click', () => {
    for (const button of pads) button.classList.toggle('active', button === pad);
    pulse(sides[index]);
  }));

  function showSignal() {
    const won = catches === 3;
    pocket.dataset.hits = catches;
    bars.forEach((bar, i) => bar.classList.toggle('filled', i < catches));
    star.setAttribute('aria-label', won ? 'Pop bonus stars' : `Catch star ${catches + 1} of 3`);
    const status = pocket.querySelector('[role="status"]');
    if (!catches) {
      status.textContent = '';
      return;
    }
    if (won) tape.textContent = 'Full bars!';
    hint.textContent = won ? 'Finale stars unlocked' : `Tap the star ${catches === 1 ? 'twice' : 'once'} more`;
    status.textContent = `${catches} of 3 caught. ${hint.textContent}`;
  }
  on(star, 'click', () => {
    catches = Math.min(3, catches + 1);
    showSignal();
    animate(star.querySelector('svg'), { transform: ['rotate(-64deg) scale(.62)', 'rotate(8deg) scale(1.1)', 'none'] }, 470);
    if (catches === 3) burst(sides, 34, { stars: true });
    else pulse(sides[catches - 1]);
  });

  // Touch drags may or may not synthesize a click. Count the gesture only once.
  function onPull(button, direction, action) {
    const prop = button.closest('[data-prop]');
    let start;
    let dragged = false;
    on(button, 'pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      dragged = false;
      start = event.clientY;
      button.setPointerCapture(event.pointerId);
    });
    on(button, 'pointermove', event => {
      if (!button.hasPointerCapture(event.pointerId) || motion.matches) return;
      const distance = Math.max(0, Math.min(32, (event.clientY - start) * direction));
      button.style.setProperty('--pull', `${direction * distance}px`);
    });
    on(button, 'pointerup', event => {
      if (!button.hasPointerCapture(event.pointerId)) return;
      const distance = (event.clientY - start) * direction;
      dragged = Math.abs(distance) >= 12;
      if (!prop.hidden && distance >= 12) action(true);
    });
    on(button, 'lostpointercapture', () => button.style.removeProperty('--pull'));
    on(button, 'click', event => {
      if (!prop.hidden && (!dragged || event.detail === 0)) action();
      dragged = false;
    });
  }

  function setPlatinum(platinum) {
    record.ariaPressed = String(platinum);
    get('#pin-record').setAttribute('fill', platinum ? 'url(#pin-silver)' : 'url(#pin-gold)');
  }

  function flipRecord() {
    setPlatinum(record.ariaPressed !== 'true');
    describe(record);
  }
  onPull(record, -1, flipRecord);

  function raiseLighter(i, flick = false) {
    const wick = wicks[i];
    const raised = flick || wick.ariaPressed !== 'true';
    buttons[i].ariaPressed = wick.ariaPressed = String(raised);
    describe(lighters);
    const embers = wick.querySelector('.embers');
    if (raised) {
      pulse(sides[i]);
      // Lift toward the flame tip without pushing it behind the player on phones.
      animate(buttons[i].querySelector('svg'), { transform: ['none', 'translateY(-9%) scale(.82)', 'none'] }, 620);
      animate(embers, [
        { scale: .26, opacity: 0 }, { scale: .92, opacity: .94, offset: .5 }, { scale: 1.27, opacity: 0 }
      ], 620);
    } else accents.get(embers)?.cancel();
  }
  wicks.forEach((wick, i) => onPull(wick, -1, flick => raiseLighter(i, flick)));

  onPull(shot, -1, () => {
    shot.classList.add('made');
    tape.textContent = 'Swish!';
    animate(get('.ball'), [
      { transform: 'translateY(0)' },
      { transform: 'translateY(-174%) scale(.65)', boxShadow: '0 43px 24px var(--left)', offset: .36 },
      { transform: 'translateY(-95%) scale(.72)', boxShadow: '0 -26px 18px var(--right)', offset: .6 },
      { transform: 'translateY(0) scale(1.06,.92)', offset: .88 },
      { transform: 'translateY(0)' }
    ], 980);
    animate(get('.hoop'), [{ offset: .62, scale: 1.24, borderColor: 'var(--left)' }], 1100);
    pulse('right');
  });
  onPull(cord, 1, () => {
    cord.classList.add('armed');
    tape.textContent = 'Encore!';
    animate(get('.handle'), { translate: ['0 25px', '0'] }, 370);
    burst(sides, 92, { stars: catches === 3 });
  });
  on(stamp, 'click', () => {
    stamp.classList.add('stamped');
    tape.textContent = 'Stamped!';
    animate(stamp, { scale: [.94, 1] }, 400);
    burst(sides, 30);
  });

  function describe(prop) {
    let { note, hint: tip } = prop.dataset;
    if (prop === phone && phone.classList.contains('answered')) note = 'On the line';
    if (prop === record && record.ariaPressed === 'true') {
      note = 'Platinum!';
      tip = 'Flip it back to gold';
    }
    if (prop === lighters) {
      const raised = wicks.filter(wick => wick.ariaPressed === 'true').length;
      if (raised === 1) tip = 'Raise the other lighter';
      if (raised === 2) {
        note = 'Sky high!';
        tip = 'Tap to lower a flame';
      }
    }
    if (prop === cord && catches === 3) tip = 'Pull or tap for stars';
    tape.textContent = note;
    hint.textContent = tip;
    if (prop === pocket) showSignal();
  }

  function show(id) {
    const prop = get(`[data-prop~="${id}"]`);
    const focusInside = get('.props').contains(document.activeElement);
    for (const item of props) item.hidden = item !== prop;
    if (prop === lighters) {
      [cobalt, amber].forEach((input, i) => setLight(input, [wicks[i], buttons[i]]));
    }
    describe(prop);
    if (focusInside) (prop.querySelector('button, input') ?? prop).focus({ preventScroll: true });
    if (root.classList.contains('running')) animate(prop, { translate: ['0 8px', '0'] }, 470);
  }

  function reset() {
    stop();
    cue = undefined;
    charms.hidden = drift.hidden = true;
    setPlatinum(false);
    for (const wick of wicks) wick.ariaPressed = 'false';
    catches = 0;
    showSignal();
    tv.classList.remove('struck');
    for (const input of surfaces.keys()) {
      input.value = input.defaultValue;
      setLight(input);
    }
    for (const item of [phone, shot, cord, stamp, ...pads, ...root.querySelectorAll('.speaker')]) {
      item.classList.remove('answered', 'made', 'armed', 'stamped', 'active', 'accented');
    }
  }

  function accent(id, drop) {
    if (drop) {
      const finale = cord.classList.contains('armed') ? 220 : 135;
      burst(sides, id === 'chorus3' ? finale : id === 'chorus2' ? 84 : 56, {
        automatic: true, stars: id === 'chorus3' && catches === 3
      });
      buttons.forEach((button, i) => animate(button.querySelector('svg'),
        { transform: ['none', `rotate(${i ? -22 : 22}deg) scale(1.12)`, 'none'] }, 850));
    } else {
      animate(get('#line'), { translate: ['0 .13em', '0'], opacity: [.78, 1] }, 300);
    }
  }

  function follow(current, rate) {
    const previous = cue;
    cue = current;
    const { prop, charms, cracked, time, continuous, shower, drop } = cue;
    const changed = prop !== previous?.prop;
    if (changed) show(prop);
    if (charms !== previous?.charms) showCharms(charms, continuous);
    if (changed || cracked !== previous?.cracked || time < previous?.time) {
      setScreen(cracked, continuous && cracked && !previous?.cracked);
      if (continuous && previous?.cracked && !cracked) {
        animate(buttons[1].querySelector('svg'), { transform: ['rotate(60deg) scale(.7)', 'rotate(-9deg)', 'none'] }, 660);
      }
    }
    followBeat(cue.musicMs, rate);
    if (shower !== previous?.shower || (!drift.hidden && !driftFrame && (groove.length || time !== previous?.time))) {
      showDrift();
    }
    if (continuous && (drop || cue.line !== previous?.line)) accent(cue.scene.id, drop);
  }

  return { follow, stop, reset };
}
