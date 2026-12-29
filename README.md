<div align="center">

# Exoplanet Builder

**Design a planet and see whether life could survive there**

A 3D science-museum exhibit in the browser. Visitors change the star, the air and the size of a planet, and a habitability score changes with every move.

<a href="https://exoplanet-builder-603695200346.asia-southeast1.run.app/"><img src="https://img.shields.io/badge/Live%20site-6D28D9?style=for-the-badge&logo=googlecloud&logoColor=white" alt="Live site"></a>
<a href="https://nijul.vercel.app"><img src="https://img.shields.io/badge/Portfolio-16181B?style=for-the-badge&logo=vercel&logoColor=white" alt="Portfolio"></a>

<img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19">
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
<img src="https://img.shields.io/badge/Three.js-111111?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js">
<img src="https://img.shields.io/badge/Tailwind%20CSS-4-0E7490?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS">
<img src="https://img.shields.io/badge/Node.js-Express%204-2F6B2F?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Express">
<img src="https://img.shields.io/badge/Gemini-API-1A56DB?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Gemini API">

</div>

---

<p align="center"><img src="docs/main.png" width="100%" alt="A blue ringed planet beside its score of 75, temperature, gases and controls"></p>

| A world with a runaway greenhouse | Missions |
|---|---|
| ![A red planet with a toxic atmosphere](docs/pyros.png) | ![Four missions, such as Red Dwarf Oasis](docs/missions.png) |

## Try it

Open the [live site](https://exoplanet-builder-603695200346.asia-southeast1.run.app/), touch the screen and skip the introduction. Choose **Pyros-9** to see a planet go wrong, then try to repair it. A large screen works best.

## About

The project was made for the course CSE 441, UI & UX Design. The idea is a museum kiosk: a visitor with no training should understand it in a few minutes, get an answer at once, and leave the screen ready for the next person.

## Features

| | |
|---|---|
| **3D planet** | The surface, clouds, air and rings are drawn from the numbers you choose. A flat picture is used if the browser has no WebGL |
| **Controls** | Distance from the star, star type, pressure, mass, tilt, rings and five gases that always add up to 100% |
| **Habitability score** | From 0 to 100, with the temperature, state of water, gravity and warnings |
| **Six ready planets** | From an Earth twin to an airless desert |
| **Four missions** | Goals such as "liquid water around a red dwarf" |
| **Bio-probe** | Google Gemini writes a made-up report about possible life on your planet |
| **SETI receiver** | A radio tuner made for play, not a real observation |
| **Gallery and certificate** | Keep the planets you built and get a certificate with your score |
| **Easy to use** | English, Spanish and Chinese, high contrast, large text, read aloud, and a reset when nobody is there |

## How the score works

| Part | Weight | Best when |
|---|---:|---|
| Distance and temperature | 35% | The surface is near 15 °C |
| Air to breathe | 30% | Oxygen pressure is 0.16 to 0.30 atm |
| Pressure | 20% | 0.7 to 1.5 atm |
| Gravity | 15% | Close to Earth |

Gravity is mass divided by the square of the radius. The temperature comes from the star's light and distance, plus warming from CO₂, methane and water vapour. All of it is in [`HabitabilityEngine.ts`](src/lib/HabitabilityEngine.ts). It is a simple model for learning, not a research tool.

## Tech stack

| Layer | Used |
|---|---|
| Front end | React 19, TypeScript, Vite, Tailwind CSS 4, Motion |
| 3D | Three.js, React Three Fiber, Drei |
| State | Zustand |
| Back end | Node.js, Express 4. The Gemini key stays on the server |
| Hosting | Google Cloud Run |

## Project structure

```
.
├── server.ts               # Express server and the Gemini request
└── src/
    ├── components/
    │   ├── 3d/             # the planet, and the flat version
    │   ├── overlays/       # missions, gallery, certificate, SETI, bio-probe
    │   └── ui/             # knobs, sliders, score, header
    ├── lib/                # score, surface drawing, missions, languages, sounds
    └── store/              # the state of the exhibit
```

## Run locally

You need Node.js 20 or newer.

```bash
git clone https://github.com/mortaja-nijul/Exoplanet-Builder.git
cd Exoplanet-Builder
npm install
cp .env.example .env        # put your GEMINI_API_KEY here
npm run dev                 # http://localhost:3000
```

Everything except the bio-probe works without a key. `npm run lint` checks the types. For the finished version, run `npm run build`, then `NODE_ENV=production npm start`.

## Known limits

- It is made for a large screen. On a shorter screen the score card can be cut off, and it is not made for phones.
- The gallery is kept in memory, so refreshing the page empties it.
- The bio-probe report is imagination, not evidence of life.

## Author

**Khandokar Mortaja Nijul**, Computer Science and Engineering, Daffodil International University

[Portfolio](https://nijul.vercel.app) · [GitHub](https://github.com/mortaja-nijul) · [LinkedIn](https://www.linkedin.com/in/mortaja-nijul-9a5a9b1ba)

## License

[Apache License 2.0](LICENSE)
