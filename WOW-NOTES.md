# Channel Lab: WOW branch (experiment)

Experimental third version of the homepage. Lives only on the `wow` branch; the live demo on `main` is untouched.

## Research: what we took and why

| Technique | Where | Why it fits Channel Lab |
|---|---|---|
| A human portrait made of tens of thousands of particles sampled from a photo, drifting slightly | UntilLabs (basement.studio, Dec 2025), case study on Codrops: "Simulating life in the browser" | "A person made of data" is exactly the story: AI reads a patient from signals. Uses a real photo, no fake UI. |
| One particle system that morphs between shapes as you scroll, glowing during transitions | Igloo Inc (abeto, Awwwards Site of the Year 2024); Three.js Journey "particles morphing shader" | One continuous body that changes layer by layer = "one patient, four layers". Every target is a real image (fundus, brain, pills) or a real structure (DNA helix). |
| Point clouds over real bodies, scanning feels human | Neko Health (14islands) | Keeps the human, clinical tone; points are drawn from real photographs. |
| Restrained generative 3D on two-colour "ambiences" | Isomorphic Labs (Pentagram + Variable) | One system, calm, not a gimmick. Here: light stipple print for the person, dark luminous for the inside of the body. |
| Chaptered science story, hover image reveals, typographic lists | Bright Biotech (Awwwards SOTD Jul 2025), IntegratedBio (SOTD Jan 2026) | Motion craft without 3D for the rest of the page: ventures list with cursor-follow photos, word-by-word quote, counted facts. |

UX guard rails (NN/g "Scrolljacking 101"): native scroll is kept (no smooth-scroll library), scroll only drives the visual, text changes only between transitions, chapter buttons and "Skip the story" are always there.

## How it works
- Raw WebGL (no library, no CDN). One `GL_POINTS` draw. Each particle has 4 sampled targets (portrait, retina, brain, pills) + a procedural DNA helix computed in the shader; a smoothed scroll value mixes between them with a per-particle delay and a swirl during transition.
- Targets are sampled at load from the existing photos (`assets/img/patient.jpg`, `layer-retina.jpg`, `layer-brain.jpg`, `layer-pills.jpg`) with weighted random sampling (darkness for the portrait, vessel contrast for the retina, brightness for the brain, saturation for the pills).
- Background goes from white (the person, printed in ink dots) to night (inside the body, additive glow) and back to white for the finale (the same person, now in colour). The contact section reuses the helix.
- Desktop ~36k points, phones ~10k, adaptive: if frames get slow, fewer points are drawn. Render stops when the hero/contact are off screen.
- `prefers-reduced-motion` or no WebGL: static photos crossfade instead of particles.

## Run
`python3 -m http.server 8801` in this folder, open http://localhost:8801/ (CS: /cs/). Czech page: `python3 build_cs.py`.
