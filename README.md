# Channel Lab: homepage concept (demo)

A design proposal for the Channel Lab homepage. Static HTML, CSS and JavaScript, no build step and no dependencies.

**Live demo:** https://jkaizr.github.io/channel-lab-web-demo/ · Czech version: https://jkaizr.github.io/channel-lab-web-demo/cs/

## What's inside

- `index.html`: the English page (all styles and scripts inline)
- `cs/index.html`: the Czech page, generated from the English one
- `build_cs.py`: builds the Czech page from a translation table; run it after every change to `index.html`
- `assets/`: brand font and logos, photos, video, partner logos

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Regenerate the Czech page with `python3 build_cs.py`.

## Notes

- This is a concept for internal review, not the production site. Search engines are asked not to index it.
- Hero animation concept (membrane orb, DNA pattern, card micro-interactions) follows the animation POC by the Channel Lab design team.
- Photos: Unsplash (Unsplash License). Retina photo: Mikael Häggström, Wikimedia Commons (CC0). Press previews belong to the linked publishers.
- Typography follows the Channel Lab brand manual: Lufga SemiBold for headlines (licensed by Channel Lab, web subset), Inter for text (SIL Open Font License).
- Logos and team photos belong to Channel Lab and are used here for this concept only.
