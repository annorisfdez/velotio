<div align="center">
  <img src="./public/favicon.svg" alt="VELOTIO Mark" width="76" />

  <h1>VELOTIO — Finished Design Into Polished Motion</h1>

  <p>
    <strong>A real-time WebGL2 spectral prism motion studio showcase featuring 32-tap wavelength dispersion shaders, fluid pointer wake, 10 Lenis-choreographed chapters, live swatch switching, and a Meshopt PBR 3D iPhone scene.</strong>
  </p>

  <p>
    <a href="https://annorisfdez.github.io/velotio/">
      <img src="https://img.shields.io/badge/Live%20Demo-annorisfdez.github.io%2Fvelotio-00D4FF?style=for-the-badge&labelColor=08090C" alt="Live Demo" />
    </a>
    &nbsp;
    <a href="https://github.com/annorisfdez/velotio">
      <img src="https://img.shields.io/badge/GitHub-annorisfdez%2Fvelotio-F4F4F5?style=for-the-badge&labelColor=08090C" alt="GitHub Repository" />
    </a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/WebGL2-Spectral%20Prism%20Shaders-08090C?style=for-the-badge&logo=webgl&logoColor=00D4FF" alt="WebGL2 Shaders" />
    <img src="https://img.shields.io/badge/Nuxt-Static%20Export-08090C?style=for-the-badge&logo=nuxtdotjs&logoColor=00DC82" alt="Nuxt" />
    <img src="https://img.shields.io/badge/Lenis-Smooth%20Scroll-08090C?style=for-the-badge&labelColor=161B22" alt="Lenis" />
    <img src="https://img.shields.io/badge/Bun-Local%20Server-08090C?style=for-the-badge&logo=bun&logoColor=FBF0DF" alt="Bun Server" />
  </p>
</div>

---

<div align="center">
  <a href="https://annorisfdez.github.io/velotio/">
    <img src="./velotio-demo.gif" alt="VELOTIO animated WebGL2 walkthrough preview" width="100%" />
  </a>
  <br />
  <sub><em>Live preview recorded from the WebGL2 motion showcase — <a href="https://annorisfdez.github.io/velotio/">open the live demo</a>.</em></sub>
</div>

---

## What It Does

**VELOTIO** showcases a design-to-motion workflow (*"turn finished design into polished motion without sending you into a video editor"*). Built as a **Nuxt** static output powered by a **real-time WebGL2 spectral prism shader engine**, it guides visitors through 10 scroll-choreographed chapters—covering Library, Categories, Shortcut, Customization, Distortion, MCP Agents, Devices, Export, Pricing, and Handoff—complete with interactive swatch switching, rolling pricing counters, and a hardware-accelerated **Meshopt 3D iPhone** PBR scene.

---

## What Problem It Solves

Designers who finish crisp UI mockups often lose momentum jumping into complex timeline video editors just to create looping product clips. **VELOTIO** demonstrates how a preset-driven motion studio can feel as responsive and optical as native GPU software—communicating shaders, device framing, customization swatches, and export presets directly inside the browser.

---

## Who It's For

- **Product designers and motion teams** looking for inspiration on optical SaaS landing pages and interactive tool demos.
- **Shader and WebGL2 developers** studying **32-tap wavelength dispersion (`Flare`, `Prism`, `Bend`)**, fluid pointer wake, and instanced 3D card formations.
- **Frontend engineers** inspecting **Nuxt static payloads**, **Lenis** chapter choreography, and **Bun** local static serving (`server.js`).

---

## Key Features

- **Real-Time WebGL2 Spectral Prism Engine:** Combines fluid pointer wake with 32-tap wavelength dispersion shaders (`Flare`, `Prism`, `Bend`) and instanced 3D poster-card choreography.
- **10 Lenis-Choreographed Story Chapters:** Smooth inertial scrolling links **Hero**, **Library**, **Categories**, **Shortcut**, **Customization**, **Distortion**, **MCP Agents**, **Devices**, **Export**, **Pricing**, and the **Handoff** portal.
- **Interactive Customization Swatches:** Live switching across `Black`, `Cream`, `Purple`, and `Red` finishes paired with a real-time distortion meter.
- **Rolling Pricing Toggle (`PriceRoll`):** Smooth numeric reel animation toggling between **Monthly** and **Yearly (−33%)** plans.
- **Meshopt PBR 3D iPhone Scene:** Hardware-accelerated `iphone.glb` showcase rendered seamlessly inside the Devices chapter.
- **Native Bun Static Server (`server.js`):** Serves `public/` on port `5179` with clean MIME mappings for `.glb`, `.wasm`, `.woff2`, `.webp`, and `.webmanifest`.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework Export** | Nuxt static bundle (`public/_nuxt/`, `_payload.json`) |
| **Graphics & Shaders** | WebGL2 (32-tap spectral dispersion, fluid wake), Meshopt PBR `iphone.glb` |
| **Scroll Choreography** | Lenis smooth scrolling driving 10 interactive chapters |
| **UI Assets** | WebP editor/device/handoff shots, custom SVG wordmarks &amp; icon |
| **Local Runtime** | Bun static HTTP server (`server.js`, port `5179`) |
| **Hosting** | GitHub Pages (note: root-domain server recommended for full `/_nuxt/` parity) |

---

## Live Demo

Explore the live preview here: **[https://annorisfdez.github.io/velotio/](https://annorisfdez.github.io/velotio/)**

> **Note:** Because Velotio serves root-relative `/_nuxt/` and `/_payload.json` assets, run `bun server.js` locally (`http://localhost:5179/`) or deploy at a root domain for full 1:1 WebGL2 parity.

**What to try:**
1. Sweep your cursor across the **Hero spectral canvas** to feel the fluid wake and prism dispersion react in real time.
2. Jump to **Customization** to toggle between **Black, Cream, Purple, and Red** studio swatches and inspect the live distortion meter.
3. Scroll through **Devices** and **Pricing** to inspect the Meshopt 3D iPhone framing and flip the **Monthly / Yearly (−33%)** `PriceRoll` toggle.

---

## How to Install & Run Locally

Clone the repository and launch the native **Bun** static server (`server.js`):

```bash
git clone https://github.com/annorisfdez/velotio.git
cd velotio
bun server.js
```

Or via `package.json` scripts:

```bash
bun run dev
# Alias:
bun run start
```

Open **`http://localhost:5179/`** in your browser for full 1:1 WebGL2 and `/_nuxt/` payload parity.

---

## Key Screenshots

### Live Website Walkthrough

| Desktop Hero (`1440×900`) | Spectral Library &amp; Motion Stage |
| :---: | :---: |
| <img src="./assets/showcase/01-hero.png" alt="VELOTIO Hero" width="420" /> | <img src="./assets/showcase/02-mid-top.png" alt="VELOTIO Core Experience" width="420" /> |

| Customization &amp; Devices Chapters | Handoff &amp; Footer |
| :---: | :---: |
| <img src="./assets/showcase/03-mid-bottom.png" alt="VELOTIO Interactive Showcase" width="420" /> | <img src="./assets/showcase/04-footer.png" alt="VELOTIO Footer" width="420" /> |

<div align="center">
  <p><strong>Mobile Responsive View (<code>390×844</code>)</strong></p>
  <img src="./assets/showcase/05-mobile.png" alt="VELOTIO Mobile View" width="260" />
</div>

### Studio Swatch Themes (`public/customization/`)

| Black (`black.webp`) | Cream (`cream.webp`) | Purple (`purple.webp`) | Red (`red.webp`) |
| :---: | :---: | :---: | :---: |
| <img src="./public/customization/black.webp" alt="VELOTIO Black Theme" width="195" /> | <img src="./public/customization/cream.webp" alt="VELOTIO Cream Theme" width="195" /> | <img src="./public/customization/purple.webp" alt="VELOTIO Purple Theme" width="195" /> | <img src="./public/customization/red.webp" alt="VELOTIO Red Theme" width="195" /> |

---

## What I Learned Building It

- **Spectral optical polish in WebGL2:** Balancing 32-tap wavelength dispersion and fluid pointer wake so prism highlights shimmer cleanly without crushing GPU frame times.
- **Root-relative static hosting caveats:** Understanding why Nuxt's `/_nuxt/` and `/_payload.json` routes require either a root-domain host or a local `Bun.serve` setup (`server.js`) for full parity.
- **Pacing long-form motion stories:** Choreographing 10 distinct product chapters with **Lenis** so each feature reveals purposefully as visitors scroll.
- **Lightweight Bun serving:** Replacing heavier Node dev setups with a tiny zero-dependency `server.js` handling binary `.glb`, `.wasm`, and `.woff2` streams cleanly.

---

## Project Status & Future Improvements

**Current status:** Live preview published on GitHub Pages with full 1:1 WebGL2 parity verified locally via `bun server.js` on port `5179`.

**Planned improvements:**
- Rewrite asset loaders to support **subpath-relative hosting** cleanly under `/velotio/` for 1:1 GitHub Pages WebGL parity.
- Add **custom preset JSON import/export** inside the Customization demo chapter.
- Introduce **reduced-motion fallback shaders** honoring OS `prefers-reduced-motion` preferences.
- Add **direct MP4/WebM frame-timing preview** metrics to the Export chapter.
