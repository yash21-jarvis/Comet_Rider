# Comet Rider

Comet Rider is a lightweight, five-level arcade game built with HTML5 Canvas and vanilla JavaScript. Guide a cratered comet and its tiny rider through deep space, collecting mission canisters while navigating moving obstacles and timed hazards. The interface and restrained art use a realistic deep-space mission palette throughout.

The visual system is centralized in `js/theme.js` and mirrored by CSS custom properties: space black, instrument-panel gray, ion blue, dust gold, rock gray, sample orange, status green and warning red. Panels are flat and rectangular; the comet's ion tail and golden dust trail remain deliberately subdued.

## Features

- Five repeatable, data-driven levels with ordered progression.
- Smooth WASD / arrow-key movement, acceleration, friction and screen bounds.
- Three-layer parallax starfield, nebulae, planets, drifting dust and restrained blue ion / golden dust trails.
- Common and rare sample pickups, combo scoring, early-finish bonuses and floating score effects.
- Moving blockers, drifting asteroids, timed solar flares and gravity wells.
- A boost lane, one-hit shield and sample-attracting magnet in the final run.
- Lives, timer, score, sample goals, pause, restart and hitbox debug overlay.
- Synthesized Web Audio effects and ambient loop, with a persistent mute toggle.
- Unlocked levels and best scores saved in `localStorage`.
- Responsive canvas and keyboard-accessible menu controls.

## Levels

| Level | Name | Difficulty | Goal | Time limit |
| --- | --- | --- | --- | --- |
| 1 | Comet Training | Easy | 8 of 10 | None |
| 2 | Moving Blockers | Easy | 12 of 15 | 90 seconds |
| 3 | Asteroid Belt | Medium | 14 of 18 | 80 seconds |
| 4 | Solar Storm | Hard | 16 of 20 | 75 seconds |
| 5 | Deep Space Run | Expert | 18 of 22 | 70 seconds |

## Controls

| Action | Control |
| --- | --- |
| Fly | `W` / `A` / `S` / `D` or Arrow keys |
| Pause / resume | `Space` |
| Restart current level | `R` |
| Toggle sound | `M` or the Sound button |
| Toggle hitbox overlay | `D` |

The in-game Pause, Restart and Menu buttons are also available. Menus can be operated using mouse or keyboard focus and Enter/Space.

## Run locally

No build step, package installation or server is required: open `index.html` in a modern browser.

If you prefer a static server, run this from the repository root:

```powershell
python -m http.server 8000
```

Then visit <http://localhost:8000/>.

## Tests

Node.js 18 or newer is recommended. Run the focused gameplay and state tests:

```powershell
node --test tests\game.test.js
```

## Screenshots

Add captures of the main menu, Comet Training, the Solar Storm hazards and the final victory screen here.

<!-- Example: ![Comet Rider gameplay](screenshots/gameplay.png) -->

## GitHub Pages

**Published site:** <https://yash21-jarvis.github.io/Comet_Rider/> (link placeholder until Pages is enabled).

To publish:

1. Open the repository on GitHub and select **Settings**.
2. Select **Pages** in the sidebar.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Choose branch **`main`** and folder **`/ (root)`**.
5. Select **Save**, then wait for the Pages deployment to finish.

