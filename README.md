# Hugger · 抱抱樂

A one-button sky game by Jolly Chubby Studio. Your hugger faces you, raising both paws like the arms of a catch tower. Watch the friend descend between them and pull both paws in for a squeeze. The [view from under a rocket catch](https://youtu.be/XfM-EELBAVk) inspired the perspective and the fifth friend, a stitched Starship plush.

## Play

[Download the standalone game](https://github.com/jaychtw/hugger/raw/refs/heads/main/dist/Hugger.html) and open it in a browser, or open `index.html` with its adjacent assets in a recent browser. The game also runs from a subdirectory on static hosting. Everything runs locally, including the art, font, animation and sound.

1. Choose **Play**, pick your hugger, friend and sky, then choose **Look up!**
2. When the heart appears, tap, click or press Space. You can also hold to open your arms wider and release on the heart. The side window shows the same timing band.
3. Try a second catch, or meet the next friend. Early and late catches give you laughing photos. All four outcomes count toward new characters and skies.

選擇「開始」，挑好角色、夥伴與天空，再按「抬頭看！」。愛心出現時輕點畫面或按空白鍵，也可以先按住，等愛心出現再放開。想抱住星艦玩偶，記得等第二次噴氣。太早、太晚都會笑著翻滾，每一次都能累積解鎖進度。

### Things to try

- Get a hug and a tumble for each of the 20 pairs. Select a photo to play that pair again.
- Switch between English and Traditional Chinese. Pause with Escape or the pause button. Use Tab and Enter for menus. During a descent, Space always controls the hug.
- Set the sound level, mute, hide the side view or reduce motion. Changing tabs pauses an active descent. Moving away from the game never resets the album.
- The game keeps progress on this device in browser storage under `hugger.sky.v1`. If storage is blocked, the current session still works. Storage for locally opened HTML files can vary across browsers and file locations.

## Development

There are no runtime packages, third-party services or build steps required for the source version. To generate one portable HTML file and run the tests with a recent Node.js installation, use

```sh
node build.cjs dist/Hugger.html
node --test
HUGGER_HTML=dist/Hugger.html node --test tests/rounds.test.cjs
```

The tests check front-facing camera framing, the descent curves, timing boundaries, simulated inputs, progression, localization, saved photos and recovery when storage is unavailable. The round tests use a minimal mock DOM. They do not measure browser layout or real-device input.

| File | Role |
| --- | --- |
| `flight.js` | One continuous time and altitude model for the sky view, side monitor and timing decisions |
| `plush.js` | Canvas drawings, expressions and articulated paws |
| `stage.js` and `breeze.js` | Front-facing catch view, side monitor, ambient motion, resolutions and photo composition |
| `game.js` and `style.css` | Controls, menus, bilingual copy, preferences, progress and album |
| `sound.js` | Procedural Web Audio cues and character voices |
| `build.cjs` | Offline HTML packager |

The title illustration and three painted sky plates were generated for Hugger with OpenAI image generation. The in-game plush characters and effects are drawn in code. [Fredoka](https://github.com/google/fonts/tree/main/ofl/fredoka) is bundled under the [SIL Open Font License 1.1](art/OFL.txt). No video footage, logos or recordings from the reference are included. This is an independent tribute.
