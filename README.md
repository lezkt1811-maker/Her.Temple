# Her.Temple

**The Ancient Women's Healing Circle:** an interactive mythic quest built on the 13-sign, 13-house true-sky wheel.

- **The Temple (`temple.html`):** a 3D temple you walk around in. Dress your own character, then walk among 13 women who sleep in stone, each with her own look. Tap one to walk over and talk to her, solve her riddle and she comes to life in color and starts strolling the temple. Wake all 13 and they gather around the altar as the Serpent-Bearer's flame lights.
- **The circle map (`index.html`):** the same quest on a 13-seat wheel, plus the healer finder. Both share saved progress.
- Wake the 13 ancient women healers by solving each seat's symbol riddle, gather their 13 relics and relight the Serpent-Bearer's flame at the center.
- Enter a birth date to find your true-sky **Sun** and **Moon** healers, get a shareable archetype card, and follow the link to a free 13-sign, 13-house chart at [starchart13.com](https://starchart13.com/).

Plain static HTML, CSS and JavaScript with no backend and no paid APIs, so it can be hosted on GitHub Pages as is.

## Files
- `index.html`: the page
- `css/style.css`: styling
- `js/data.js`: the 13 healers (lore, riddles, signs, houses, trees, relics); edit this to change the story
- `js/astro.js`: Sun and Moon positions mapped to the 13 constellations
- `js/game.js`: wheel, quest, progress saving, results and share card
- `temple.html`, `css/temple.css`, `js/temple.js`: the 3D temple (walking, camera, statues coming to life, conversations, ending)
- `js/avatar.js`: builds the women; each healer's look (skin, hair, robe, signature item) is in `LOOKS` at the top
- `vendor/three/`: the Three.js 3D library (MIT license), included so there are no outside dependencies
