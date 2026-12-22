# Mama-kado

An interactive Christmas gift. Scan the QR code, untie the bow and see what happens.

## Run it

It is a plain website without a build step. Serve this folder with any web server, for example:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Opening `index.html` directly from disk does not work, because browsers block JavaScript modules there.

## What is where

| File | What it holds |
| --- | --- |
| `index.html` | The page and the final message, in Dutch |
| `css/style.css` | Layout, the golden light and the message card |
| `js/main.js` | The story: every scene in order, near the bottom of the file |
| `js/art.js` | All drawings, as SVG |
| `js/pig.js` | The pig: its joints, poses and dance moves |
| `js/audio.js` | All sounds, made in the browser |
| `print/` | The QR code and a printable A6 card, both for <https://luc-vdlee.github.io/Mama-kado/> |

To change the final message or the delivery month, edit the text in `index.html`. The length of the fight is `FIGHT` in `js/main.js`.

## Credits

- Animation: [GSAP](https://gsap.com), under its standard no-charge licence
- Fonts: Bangers, Caesar Dressing, Grenze and Grenze Gotisch, under the SIL Open Font License
- Music: "Jingle Bells" (1857) and the "Hallelujah" chorus (1741), both in the public domain
