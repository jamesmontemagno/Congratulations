// Seconds from the start of the official video, including the studio pre-roll.
export const duration = 227;
// About 40 four-beat measures between refrains in this cut.
export const barMs = 1949;
const musicStart = 5.95;
const musicEnd = 223.4;
const post = 'Post Malone';
const quavo = 'Quavo';
const call = ['phone', 'tv'];
const rewind = ['record', 'tv'];
const recordFlip = 35.1;
const postShot = 76.0;
const lightersUp = 84.0;
const phonePlay = 170.2;

// Approximate cut-in and cut-out times of the slow-motion confetti, not the title drops.
const showers = [
  [40.9, 43.35], [48.7, 50.45], [68.5, 71.8], [73.2, 76.1], [92, 93.8],
  [106.8, 110.1], [121.7, 126.5], [128.9, 130.6], [138.6, 142.7],
  [150.7, 154.5], [159, 160], [178.3, 193.2], [194, 197.6], [199, 208.4]
];

export const scenes = [
  {
    id: 'intro', name: 'Intro', lead: post,
    lines: [
      [7.8, 'Mm-mm', ['mic', 'record']],
      [11.7, 'Yeah, yeah'],
      [15.6, 'Mm-mm'],
      [19.5, 'Yeah (Hey)']
    ]
  },
  {
    id: 'chorus1', name: 'Chorus I', lead: post, drop: 37.1,
    props: [{ id: 'chorus1', name: 'Pick up' }, { id: 'record', name: 'Go platinum', start: recordFlip }],
    lines: [
      [21.6, 'My mama called, seen you on TV, son', call],
      [25.5, 'Said shit done changed ever since we was on'],
      [29.4, 'I dreamed it all ever since I was young'],
      [33.3, "They said I wouldn't be nothing"],
      [recordFlip, 'Now they always say, "Congratulations" (Uh, uh, uh)', ['record', 'ring']],
      [39.1, 'Worked so hard, forgot how to vacation (Uh-huh)'],
      [42.5, "They ain't never had the dedication (Uh, uh)"],
      [46.3, "People hatin', say we changed and look, we made it (Uh, uh)"],
      [50.1, 'Yeah, we made it (Uh, uh, uh)']
    ]
  },
  {
    id: 'post', name: "Post's verse", lead: post,
    props: [
      { id: 'post', name: 'Mix the lights' },
      { id: 'basketball', name: 'Take a shot', start: postShot },
      { id: 'lighters', name: 'Lighters up', start: lightersUp }
    ],
    lines: [
      [52.6, 'They was never friendly, yeah', ['key', 'record']],
      [54.0, "Now I'm jumping out the Bentley, yeah"],
      [56.3, 'And I know I sound dramatic, yeah'],
      [58.1, 'But I know I had to have it, yeah'],
      [60.1, "For the money, I'm a savage, yeah", ['cash', 'key']],
      [62.1, "I be itching like an addict, yeah"],
      [64.1, "I'm surrounded by twenty bad bitch, yeah"],
      [66.1, "But they didn't know me last year, yeah"],
      [68.1, 'Everyone wanna act like they important (Yeah-yeah-yeah, yeah-yeah-yeah)'],
      [72.1, 'But all that mean nothing when I saw my dough, yeah (Yeah-yeah-yeah, yeah-yeah-yeah)'],
      [postShot, "Everyone countin' on me drop the ball, yeah (Yeah-yeah-yeah, yeah-yeah-yeah)", ['basketball', 'cash']],
      [79.9, "Everything custom like I'm at the border, yeah, yeah"],
      [lightersUp, 'If you fuck with winning, put your lighters to the sky', ['lighter', 'lighter']],
      [87.6, 'How could I make cents when I got millions on my mind?'],
      [91.4, 'Coming with that bullshit, I just put it to the side'],
      [95.4, 'Balling since a baby, they could see it in my eye']
    ]
  },
  {
    id: 'chorus2', name: 'Chorus II', lead: post, response: '(Quavo)', drop: 115.1,
    props: [{ id: 'tv', name: 'TV smash' }, { id: 'chorus2', name: 'Voice pads', start: 106.8 }],
    lines: [
      [100.0, 'My mama called, seen you on TV, son', call],
      [103.5, 'Said shit done changed ever since we was on'],
      [107.4, 'I dreamed it all ever since I was young'],
      [111.3, "They said I wouldn't be nothing"],
      [113.1, 'Now they always say, "Congratulations" (Congratulations)', ['mic', 'mic']],
      [117.1, 'Worked so hard, forgot how to vacation (Ooh)'],
      [120.6, "They ain't never had the dedication (Ooh)"],
      [124.1, "People hatin', say we changed and look, we made it (Look who's jokin' now, uh, uh)"],
      [128.0, 'Yeah, we made it. Uh, uh, uh (yeah)']
    ]
  },
  {
    id: 'quavo', name: "Quavo's verse", lead: quavo,
    props: [{ id: 'quavo' }, { id: 'pocket', name: 'Star chase', start: phonePlay }],
    lines: [
      [130.4, 'I was patient (Yeah, oh)', ['record', 'mic']],
      [134.1, 'I was patient (Ayy, ooh)'],
      [136.8, 'Now I can scream that we made it (We made it)'],
      [140.1, "Now everywhere, everywhere I go, they say 'gratulation (Uh)", ['cap', 'record']],
      [144.3, 'Young nigga, young nigga graduation (Yeah)'],
      [146.1, 'I pick up the rock and I ball, baby (Ball)', ['basketball', 'phone']],
      [148.1, "I'm looking for someone to call, baby (Brr)"],
      [150.0, 'But right now, I got a situation (Ayy)'],
      [151.6, 'Never old Ben, Ben Franklins (Cash)'],
      [153.6, 'Big rings (Woo), champagne (Champagne)', ['ring', 'champagne']],
      [155.6, 'My life is like a ball game (Ball game)'],
      [157.6, "But instead, I'm in the trap, though (Trap, though)"],
      [159.5, 'Pot so big, call it Super Bowl (Super Bowl, woo)', ['football', 'key']],
      [162.4, 'Super Bowl, call the hoes (Brr), get in the Rolls (Skrrt)'],
      [166.3, 'Top-floor lifestyle (Top), Huncho and Post (Yeah, ayy)'],
      [phonePlay, 'Malone (Ayy), I got a play on my phone (Ayy)', ['phone', 'cash']],
      [173.4, "You know what I'm on (Ayy), Huncho Houdini is gone (Ayy)"]
    ]
  },
  {
    id: 'chorus3', name: 'Final chorus', lead: post, response: '{Quavo}', drop: 193.0,
    lines: [
      [177.4, 'My mama called, seen you on TV, son', call],
      [181.4, 'Said shit done changed ever since we was on'],
      [185.3, 'I dreamed it all ever since I was young'],
      [189.1, "They said I wouldn't be nothing"],
      [191.0, 'Now they always say, "Congratulations" {Ayy}, (uh, uh, uh)', ['champagne', 'champagne']],
      [195.1, 'Worked so hard, forgot how to vacation (Uh-huh), {ooh}'],
      [198.6, "They ain't never had the dedication {Ooh}"],
      [202.1, "People hatin', say we changed and look, we made it {Yeah}, (uh, uh)"],
      [206.1, 'Yeah, we made it {Ayy}']
    ]
  },
  {
    id: 'outro', name: 'Outro', lead: post,
    lines: [
      [208.5, 'Hey, hey, hey, hey', ['record', 'record']],
      [216.3, 'Hey, hey, hey, hey']
    ]
  }
];

export const deskCues = scenes.flatMap((scene, index) =>
  (scene.props ?? [{ id: scene.id }]).map(prop => ({
    scene, start: index ? scene.lines[0][0] : 0, ...prop
  }))
);

export function parts(scene, line) {
  return line.split(/(\([^)]+\)|\{[^}]+\}|"[^"]+")/).filter(Boolean).map(text => ({
    text,
    echo: text.startsWith('(') || text.startsWith('{'),
    voice: text[0] === scene.response?.[0] ? quavo : scene.lead
  }));
}

export function createTimeline() {
  let previous = 0;
  const fired = new Set();

  return (time, playing = false) => {
    const { scene, id: prop } = deskCues.findLast(cue => cue.start <= time) ?? deskCues[0];
    const line = scene.lines.findLast(([start]) => start <= time);
    const musicMs = time >= musicStart && time < musicEnd ? (time - musicStart) * 1000 : undefined;
    const charms = musicMs === undefined ? undefined : time >= 213.2 ? rewind :
      (scene.lines.findLast(([start, , pair]) => pair && start <= time) ?? scene.lines[0])[2];
    const cracked = time >= 102.9 && time < 218.2;
    const shower = showers.find(([start, end]) => time >= start && time < end);
    // Reconstruct any position, but never play a backlog of effects on seek or tab return.
    const continuous = playing && time > previous && time - previous < .65;
    const drop = continuous && previous < scene.drop && time >= scene.drop && !fired.has(scene);
    if (drop) fired.add(scene);
    previous = time;
    return { time, scene, prop, line, charms, cracked, shower, musicMs, continuous, drop, lit: time >= scenes[1].drop };
  };
}
