import { createTimeline, deskCues, duration, parts, scenes } from './song.mjs';
import { createDesk } from './desk.js';

const pad = n => String(n).padStart(2, '0');
const timestamp = t => `${Math.floor(t / 60)}:${pad(Math.floor(t % 60))}`;

function writeLine(element, scene, line) {
  element.replaceChildren(...parts(scene, line).map(({ text, echo, voice }) => {
    if (!echo && !text.startsWith('"')) return text;
    const span = document.createElement('span');
    span.className = !echo ? 'hook' : voice === 'Quavo' ? 'echo quavo' : 'echo';
    span.textContent = text;
    return span;
  }));
}

function writeSheet(sheet) {
  for (const scene of scenes) {
    const title = document.createElement('h3');
    title.textContent = `${scene.name} / ${scene.lead} ${scene.response ?? ''}`;
    sheet.append(title);
    for (const [, text] of scene.lines) {
      const line = document.createElement('p');
      writeLine(line, scene, text);
      sheet.append(line);
    }
  }
}

function connectYouTube(well, videoId, start, ready, changed, fail) {
  let player;
  let script;
  let closed = false;
  const timeout = setTimeout(() => fail('YouTube did not load. Check your connection or content blocker.'), 20000);

  function attach() {
    if (closed || player) return;
    const mount = document.createElement('div');
    well.append(mount);
    player = new YT.Player(mount, {
      videoId,
      playerVars: { origin: location.origin, playsinline: 1, start: Math.floor(start) },
      events: {
        onReady(event) {
          if (closed) return;
          clearTimeout(timeout);
          event.target.getIframe().title = 'Congratulations by Post Malone featuring Quavo on YouTube';
          ready(event.target);
        },
        onStateChange(event) {
          if (!closed) changed(event.data);
        },
        onError(event) {
          if (closed) return;
          const reason = {
            5: 'This browser could not play the video.',
            100: 'The video is unavailable.',
            101: 'The video cannot play on this site.',
            150: 'The video cannot play on this site.',
            153: 'YouTube could not identify this site.'
          }[event.data] ?? 'Video playback failed.';
          fail(`${reason} (YouTube ${event.data})`);
        }
      }
    });
  }

  if (window.YT?.Player) {
    attach();
  } else {
    window.onYouTubeIframeAPIReady = attach;
    script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = () => fail('Could not connect to YouTube.');
    document.head.append(script);
  }

  return () => {
    closed = true;
    clearTimeout(timeout);
    if (script) {
      script.onerror = null;
      script.remove();
      if (window.onYouTubeIframeAPIReady === attach) delete window.onYouTubeIframeAPIReady;
    }
    player?.destroy();
    well.replaceChildren();
  };
}

export function mount(root, videoId) {
  const events = new AbortController();
  const get = selector => root.querySelector(selector);
  const on = (target, event, action) => target.addEventListener(event, action, { signal: events.signal });
  const desk = createDesk(root, events.signal);
  const jump = get('#jump');
  const scrubber = get('#position');
  const toggle = get('#play-pause');
  const message = get('#message');
  const well = get('.video-well');
  const transport = get('.transport');
  const replay = get('#replay');
  const leave = get('#leave');
  let at = createTimeline();
  let current;
  let mode = 'cover';
  let playing = false;
  let inView = true;
  let ended = false;
  let lyrics = true;
  let silentStart;
  let player;
  let disconnect;
  let timer;
  let buffering;

  const segments = scenes.map(() => get('.segments').appendChild(document.createElement('i')));
  for (const { id, scene, name, start } of deskCues) {
    const label = name ? `${scene.name}: ${name}` : scene.name;
    jump.add(new Option(`${timestamp(start)}  ${label}`, id));
  }
  scrubber.max = duration;
  writeSheet(get('#lyrics-sheet'));

  function drawWords() {
    const { scene, line } = current;
    const show = !ended && !message.textContent && lyrics && !!line;
    replay.hidden = !ended;
    get('#vocals').hidden = !show;
    get('#reprise').hidden = show || !!message.textContent;
    if (!show) return;
    const voice = get('#voice');
    voice.classList.toggle('quavo', scene.lead === 'Quavo');
    voice.textContent = scene.lead;
    if (scene.response) {
      const guest = document.createElement('span');
      guest.className = 'quavo';
      guest.textContent = ` ${scene.response}`;
      voice.append(guest);
    }
    writeLine(get('#line'), scene, line[1]);
  }

  function update(seconds, moving = false) {
    const previous = current;
    current = at(seconds, moving && inView);
    const { scene, prop, line, lit } = current;
    if (lit !== previous?.lit) root.classList.toggle('lit', lit);
    if (scene !== previous?.scene) {
      const index = scenes.indexOf(scene);
      root.dataset.scene = scene.id;
      get('#scene-name').textContent = scene.name;
      get('#scene-number').textContent = `${pad(index + 1)} / ${pad(scenes.length)}`;
      segments.forEach((segment, i) => segment.className = i < index ? 'played' : i === index ? 'now' : '');
    }
    if (prop !== previous?.prop) jump.value = prop;
    if (line !== previous?.line) drawWords();
    desk.follow(current, player?.getPlaybackRate() ?? 1);
    if (mode === 'silent') {
      scrubber.value = seconds;
      const time = `${timestamp(seconds)} / ${timestamp(duration)}`;
      if (get('#time').textContent !== time) {
        get('#time').textContent = time;
        scrubber.setAttribute('aria-valuetext', time);
      }
    }
  }

  function notice(text = '', help = false) {
    message.textContent = text;
    get('#player-help').hidden = !help;
    get('#switch-to-silent').textContent = current.time ? 'Continue silently' : 'Explore silently';
    drawWords();
  }

  function setMotion() {
    const running = playing && inView && !document.hidden;
    root.classList.toggle('running', running);
    if (!running) desk.stop();
  }

  const visibility = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    setMotion();
  });
  visibility.observe(get('.set'));

  function setPlaying(active) {
    clearTimeout(timer);
    playing = active;
    setMotion();
    toggle.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} silent show`);
  }

  function finish() {
    setPlaying(false);
    ended = true;
    notice();
    if (transport.contains(document.activeElement) || jump === document.activeElement) replay.focus({ preventScroll: true });
    transport.hidden = jump.hidden = true;
  }

  function tick(moving = false) {
    clearTimeout(timer);
    if (document.hidden || ended) return;
    if (mode === 'silent' && playing) {
      const seconds = Math.min(duration, (performance.now() - silentStart) / 1000);
      update(seconds, moving);
      if (seconds >= duration) return finish();
    } else if (mode === 'video' && player && (playing || player.getPlayerState() === YT.PlayerState.PAUSED)) {
      update(player.getCurrentTime(), moving && playing);
    } else {
      return;
    }
    // The iframe has no seek event. Also sample paused playback at a lower rate.
    timer = setTimeout(() => tick(true), playing ? 90 : 350);
  }

  function stop() {
    clearTimeout(buffering);
    setPlaying(false);
    disconnect?.();
    disconnect = player = undefined;
  }

  function switchTo(next) {
    stop();
    mode = root.dataset.mode = next;
    get('#cover').hidden = mode !== 'cover';
    get('.show').hidden = leave.hidden = mode === 'cover';
    transport.hidden = jump.hidden = mode !== 'silent';
    well.hidden = mode !== 'video';
    get('#player-error').hidden = true;
    notice();
  }

  function reset() {
    ended = false;
    at = createTimeline();
    desk.reset();
    current = undefined;
    update(0);
  }

  function seekSilently(seconds) {
    desk.stop();
    update(seconds);
    silentStart = performance.now() - seconds * 1000;
    if (seconds >= duration) finish();
  }

  function startSilent() {
    switchTo('silent');
    seekSilently(current.time);
    setPlaying(true);
    toggle.focus({ preventScroll: true });
    tick();
  }

  function failed(reason) {
    switchTo('cover');
    if (ended || current.time >= duration) reset();
    leave.hidden = false;
    const stopped = current.time ? `Stopped at ${timestamp(current.time)}. ` : '';
    get('#player-error span').textContent = stopped + reason;
    get('#player-error').hidden = false;
    get('#load-video span').textContent = 'Retry video';
    get('#silent span').textContent = current.time ? 'Continue silently' : 'Explore silently';
    get('#load-video').focus({ preventScroll: true });
  }

  function stateChanged(state) {
    if (!player) return;
    clearTimeout(buffering);
    const { PLAYING, PAUSED, BUFFERING, ENDED } = YT.PlayerState;
    setPlaying(state === PLAYING);
    if (state === PLAYING || state === PAUSED) {
      if (ended) reset();
      notice();
      tick();
    } else if (state === ENDED) {
      update(duration);
      finish();
    } else if (state === BUFFERING) {
      buffering = setTimeout(() => notice('YouTube is still buffering.', true), 12000);
    }
  }

  function startVideo() {
    switchTo('video');
    notice('Loading YouTube...');
    leave.focus({ preventScroll: true });
    disconnect = connectYouTube(well, videoId, current.time, ready => {
      player = ready;
      notice('Press Play in the video to start the show.', true);
      if (document.activeElement === leave) player.getIframe().focus({ preventScroll: true });
      stateChanged(player.getPlayerState());
    }, stateChanged, failed);
  }

  on(get('#load-video'), 'click', startVideo);
  on(get('#retry'), 'click', startVideo);
  on(get('#silent'), 'click', startSilent);
  on(get('#switch-to-silent'), 'click', startSilent);
  on(leave, 'click', () => {
    switchTo('cover');
    reset();
    get('#load-video span').textContent = 'Load video';
    get('#silent span').textContent = 'Explore silently';
    get('#load-video').focus({ preventScroll: true });
  });
  on(replay, 'click', () => {
    reset();
    if (mode === 'silent') return startSilent();
    notice('Press Play in the video if playback does not start.', true);
    player.getIframe().focus({ preventScroll: true });
    player.seekTo(0, true);
    player.playVideo();
  });
  on(toggle, 'click', () => {
    silentStart = performance.now() - current.time * 1000;
    setPlaying(!playing);
    tick();
  });
  on(scrubber, 'input', () => seekSilently(scrubber.valueAsNumber));
  on(jump, 'change', () => seekSilently(deskCues.find(cue => cue.id === jump.value).start));
  on(document, 'visibilitychange', () => {
    setMotion();
    if (document.hidden) {
      clearTimeout(timer);
    } else {
      silentStart = performance.now() - current.time * 1000;
      tick();
    }
  });

  function notes(panel) {
    for (const section of root.querySelectorAll('.notes')) {
      const open = panel === section && section.hidden;
      section.hidden = !open;
      for (const link of root.querySelectorAll(`[aria-controls="${section.id}"]`)) link.setAttribute('aria-expanded', open);
      if (open) {
        section.querySelector('h2').focus({ preventScroll: true });
        section.scrollIntoView();
      }
    }
  }
  for (const button of root.querySelectorAll('[aria-controls]')) {
    on(button, 'click', () => notes(get(`#${button.getAttribute('aria-controls')}`)));
  }
  for (const button of root.querySelectorAll('.close-notes')) {
    on(button, 'click', () => {
      notes(null);
      root.scrollIntoView();
      get(`.studio-footer [aria-controls="${button.closest('.notes').id}"]`).focus({ preventScroll: true });
    });
  }
  on(get('#lyrics-toggle'), 'click', () => {
    lyrics = !lyrics;
    if (!lyrics && !get('#sheet').hidden) notes(null);
    get('#read').hidden = !lyrics;
    get('#lyrics-toggle span').textContent = lyrics ? 'Hide lyrics' : 'Show lyrics';
    drawWords();
  });

  update(0);
  return {
    dispose() {
      visibility.disconnect();
      events.abort();
      stop();
    }
  };
}
