# Congratulations: After-Hours Studio

An unofficial interactive tribute to **Congratulations** by Post Malone featuring Quavo. The [official music video](https://www.youtube.com/watch?v=SC4xMk98Pdc) plays in the booth. The desk, lighting and lyrics follow the video clock. The colors you mix during Post's verse light the flames and come back in the final confetti shower.

## Play the show

- **Load video** connects to YouTube. Press Play in the player; use its controls to pause, seek, change speed or turn on captions. YouTube may hide some controls in the smaller player on phones. If the embed fails, retry, open the video on YouTube, or continue silently from the last known position.
- **Explore silently** runs the same 3:47 sequence locally, without audio or a connection to YouTube. Scrub the timeline or open the orange section display on the desk to jump straight to a section or game. **Replay** resets the desk, light mix and game progress.
- **Explicit lyrics** appear one line at a time. **Full lyrics** opens the complete reading view. **Hide lyrics** hides both views without changing the player's audio or captions.
- The room starts still. In **Malone Mode**, strips of confetti drift around the booth during the slow-motion shots. **Low Effects** stops the sweeps and drifting paper and reduces the bursts. System reduced motion takes priority and uses still feedback instead of moving effects.

Tap either speaker to fire confetti from that side of the booth, even while watching the video on a phone. Turn the light dial, answer the phone, tap the voice pads, pull the confetti cord, then stamp the title. Most floating objects spin and pop confetti when tapped. All interactions are optional. Tap instead of dragging, or use Tab, arrow keys for sliders and Space/Enter for buttons.

A few moments to try on the desk:

- **0:35, Go platinum.** The ringing phone gives way to a gold record just before the first title burst. Flick up or tap to flip it to platinum and back. The floating records match your choice.
- **1:16, Take a shot.** Flick the ball through the ring when Post sings about dropping it. The same hoop returns during Quavo's verse.
- **1:24, Lighters up.** Mix cobalt and amber on the faders starting at 0:52. Flick up or tap each lighter to raise a flame in that color, or tap its twin in the booth. Tap again to lower it.
- **1:40, TV smash.** Tap the studio TV or the floating TV. Hands-free, the screen cracks at about 1:43. The floating TV comes back together around 3:38 as the shot runs in reverse.
- **2:50, Star chase.** Catch the star on Quavo's phone three times to fill the signal bars. Stars appear on the ripcord and join the final confetti burst in your light mix. Pause to take your time; catches survive a seek. With reduced motion the target stays put.

## Run locally

Use a .NET SDK that supports `net9.0`. No backend, API key or npm install is needed.

```sh
dotnet build
dotnet run --project CongratulationsApp --no-build --launch-profile http
```

Open [localhost:5189](http://localhost:5189/). Use a browser with WebAssembly and HTML5 video support. Content blockers, browser codecs, region restrictions, or a missing HTTP referrer can prevent embedded playback.

## Edit and verify cues

- [song.mjs](CongratulationsApp/wwwroot/js/song.mjs) is the single source for the 66 supplied lines, seven sections, voices and three confetti drops. Each line starts with `[startSeconds, text]`, relative to the **start of the official video**, including its studio pre-roll. Keep times increasing. Each chorus has its own words and `drop` time. Parentheses mark Quavo's replies in Chorus II; braces mark his replies in the final chorus.
- A third entry on a line, e.g. `['phone', 'tv']`, changes the left and right charms until the next pair. Give every section an opening pair. Names match the `pin-` artwork in [StudioCharms.razor](CongratulationsApp/Pages/StudioCharms.razor).
- [congrats.js](CongratulationsApp/wwwroot/js/congrats.js) follows the YouTube IFrame API clock or, only in silent mode, a local clock. Seeking restores the active line, prop and charms without firing missed drops. [desk.js](CongratulationsApp/wwwroot/js/desk.js) aligns the speaker and charm animations to that clock and playback speed using an estimated 1.949 seconds per measure. It never analyzes or alters YouTube audio. The light faders crossfade fixed tints; beats move the objects, not the brightness of the whole room.
- `showers` lists approximate `[start, end)` intervals observed in the official cut, separate from the three title bursts. Paper turns and falls with the beat clock, freezes on pause and uses the light mix during the final chorus.
- [Home.razor](CongratulationsApp/Pages/Home.razor) and [StudioProps.razor](CongratulationsApp/Pages/StudioProps.razor) define the stage and controls. Desk cues default to the scene ID and start; a scene's optional `props` list can change the control partway through without changing the lyric or section. Use unique IDs for the silent jump menu. A control can list multiple space-separated IDs in `data-prop` to appear at different points in the song. Keep artwork and particles behind the unobstructed player.

Run the timeline checks with Node.js:

```sh
node --test tests/song.test.mjs
```

The tests cover cue boundaries, voice attribution, seeking and replay, not synchronization with the recording. The timings are hand-authored and approximate. Check changes in the official player, particularly at verse handoffs, title words and the outro. Also test silent play, keyboard focus and reduced motion on a narrow screen.

To check animation performance in **Malone Mode**, start a fresh silent show, scrub to **0:35** and let both speakers fire at **0:37**. From **1:08 to 1:16**, sweep both faders from end to end during the showers. Each side should fade independently without a flash or a pause in the falling paper. Keep fader styles on the affected surfaces and size the particle canvases on resize, not inside the animation loop.

## Credits and rights

The app by [James Montemagno](https://github.com/jamesmontemagno) uses Blazor WebAssembly, CSS and JavaScript. The code is MIT licensed. [Barlow Condensed and Mr Dafoe](CongratulationsApp/wwwroot/fonts/) and [canvas-confetti](CongratulationsApp/wwwroot/lib/canvas-confetti/LICENSE.txt) are bundled with their own licenses.

The song, lyrics and official video are not covered by the code license. No recording or video footage is bundled. Embedded playback uses YouTube API Services and is subject to the [YouTube Terms of Service](https://www.youtube.com/t/terms) and [Google Privacy Policy](https://policies.google.com/privacy).
