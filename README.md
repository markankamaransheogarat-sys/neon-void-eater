# 🕳️ VOID EATER: Neon City Devourer

> *Control an insatiable neon singularity. Devour street cones, cyber-cars, and skyscrapers in a satisfying gravitational feeding frenzy.*

A mobile-first, hypercasual 3D physics anti-stress game built with **Three.js** and procedural **Web Audio API** synthesis. Runs smoothly at 60 FPS in any mobile or desktop WebGL browser with **zero external asset downloads**.

---

## 🎮 How to Play

```
          [ LVL 1: MICRO VORTEX ]               0:59 [ TIME ]
          [ ██████████░░░░░░░░░ ]    12,450
                                    ⚡ COMBO x4

                  ╭──────────────────────╮
                  │   CYBER SKYSCRAPERS  │  ◄── Level 4+
                  │   CYBER CARS & TRUCKS│  ◄── Level 2-3
                  │   TRAFFIC CONES & GEMS│ ◄── Level 1
                  │                      │
                  │       ( 🕳️ )         │  ◄── 1-Finger Drag
                  ╰──────────────────────╯
```

- **1-Finger Drag**: Drag anywhere on the screen. The neon void singularity smoothly follows your finger.
- **Gravitational Suction**: Approach objects smaller than your void hole to suck them down into the abyss.
- **Growth & Evolution**: Eating items grants XP. As the void expands, you unlock larger tiers:
  - **Tier 1 (Lvl 1)**: Traffic cones, cyber hydrants, trash bins, data gems.
  - **Tier 2 (Lvl 2)**: Parked cyber-cars, neon palm trees, benches, streetlamps.
  - **Tier 3 (Lvl 3)**: Delivery trucks, cyber kiosks, billboard towers.
  - **Tier 4 (Lvl 4+)**: Gigantic neon skyscrapers and corporate headquarters.
- **Combo Multiplier**: Devour objects rapidly to trigger `FRENZY x8` score cascades!

---

## 🛠️ Technical Highlights

- **Pure Three.js & Raycast Tracking**: 1:1 ground-plane raycasting provides effortless touch response.
- **Real-Time Procedural Sound (`src/audio.js`)**:
  - Soft bubble/plop sounds for small items
  - Heavy bass distortion and concrete crush groans for vehicles & buildings
  - Ascending pentatonic arpeggio for Level Up fanfares
  - Ambient cyberpunk drone with low-pass cutoff oscillation
- **60 FPS Mobile Performance**: Zero runtime GC allocations, lightweight geometry caching, and smooth exponential damping.
- **Installable PWA**: Runs full-screen on iOS Safari and Android Chrome via "Add to Home Screen".

---

## 🚀 Quickstart

Run with any local HTTP server:

```bash
# Python 3
python3 -m http.server 8080

# Or Node http-server
npx http-server -p 8080
```

Open `http://localhost:8080` on your mobile phone or browser.

---

## 📄 License
MIT License. Created by [@markankamaransheogarat-sys](https://github.com/markankamaransheogarat-sys).
