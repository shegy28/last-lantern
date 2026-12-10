# Last Lantern

A top-down survival game built with [Phaser 3](https://phaser.io). You are the last lantern keeper. Survive five minutes of night while waves of shadow creatures close in. Your lantern fires sparks on its own at the nearest enemy; your job is to move, collect the gems they drop, and choose upgrades as you level up.

**Play it:** https://shegy28.github.io/last-lantern/

![Last Lantern gameplay](screenshot.png)

## Controls

| Platform | Move |
|---|---|
| Desktop | WASD or arrow keys |
| Phone / tablet | Touch and drag anywhere (floating joystick) |

On the level-up screen, tap a card or press 1, 2 or 3.

## Features

- **Three enemy types with different AI:** shades chase you, wisps stop, flash white and dash in a straight line, and brutes are slow but take many hits.
- **Wave director:** spawn rate and group size grow over time, new enemy types unlock at set times, and every minute a ring of shades closes in from all sides.
- **Auto-aiming combat:** sparks target the nearest enemy in range, with object pooling for projectiles, piercing and spread shots.
- **XP and level ups:** enemies drop gems, a magnet pulls nearby gems in, and each level pauses the game to offer three random upgrades out of eight (damage, fire rate, extra sparks, pierce, speed, max HP, magnet range, regeneration).
- **Large scrolling world** with camera follow and a darkness vignette around the lantern.
- **Procedural art and sound:** every sprite is drawn in code and every sound is generated with the Web Audio API, so the game has no image or audio files.
- **Responsive:** scales to any screen and stays clear of mobile browser toolbars.

## Scoring

10 points per shadow destroyed, 5 points per second survived, and a 2000 point bonus for reaching dawn. Your best score is saved in your browser.

## Run locally

No build step. Serve the folder with any static server:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Project structure

```
index.html            entry point
style.css             page layout
src/config.js         view size, world size and balance numbers
src/textures.js       procedural sprites
src/controls.js       keyboard and touch joystick input
src/director.js       wave and difficulty director
src/upgrades.js       level-up upgrade pool
src/sound.js          Web Audio sound effects
src/storage.js        best score in localStorage
src/ui.js             backdrop and buttons
src/scenes/           Start, Game and Over scenes
src/main.js           Phaser game config
```
