<div align="center">

# Exoplanet Builder

**Design a planet and see whether life could survive there**

A 3D science-museum exhibit in the browser. Visitors change the star, the air and the size of a planet, and a habitability score changes with every move.

<a href="https://exoplanet-builder-zeta.vercel.app/"><img src="https://img.shields.io/badge/Live%20site-6D28D9?style=for-the-badge&logo=vercel&logoColor=white" alt="Live site"></a>
<a href="https://nijul.vercel.app"><img src="https://img.shields.io/badge/Portfolio-16181B?style=for-the-badge&logo=vercel&logoColor=white" alt="Portfolio"></a>
<a href="https://github.com/mortaja-nijul/Exoplanet-Builder/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/mortaja-nijul/Exoplanet-Builder/ci.yml?branch=main&style=for-the-badge&label=Tests&logo=githubactions&logoColor=white" alt="Tests"></a>

<img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19">
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
<img src="https://img.shields.io/badge/Three.js-111111?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js">
<img src="https://img.shields.io/badge/Tailwind%20CSS-4-0E7490?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS">
<img src="https://img.shields.io/badge/Node.js-Express%204-2F6B2F?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Express">
<img src="https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest">
<img src="https://img.shields.io/badge/Gemini-API-1A56DB?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Gemini API">

</div>

---

<p align="center"><img src="docs/main.png" width="100%" alt="An Earth-like planet with oceans, green land and clouds beside its score of 98"></p>

| Start screen | A world with a runaway greenhouse |
|---|---|
| ![The start screen with Start building and the quick tour](docs/start.png) | ![A red planet with a toxic atmosphere and a score of 16](docs/pyros.png) |

| The star system | On a phone |
|---|---|
| ![The star, the planet on its orbit and the green liquid water zone](docs/system.png) | <img src="docs/phone.png" width="260" alt="The planet and the score on a phone screen"> |

## Try it

Open the [live site](https://exoplanet-builder-zeta.vercel.app/) and press **Start building**, or take the 30-second tour first. Choose **Pyros-9** to see a planet go wrong, then try to repair it. It works on a computer, a tablet or a phone.

## About

The project was made for the course CSE 441, UI & UX Design. The idea is a museum kiosk: a visitor with no training should understand it in a few minutes, get an answer at once, and leave the screen ready for the next person.

## Features

| | |
|---|---|
| **3D planet** | Oceans, land, ice caps, clouds and rings are drawn from the numbers you choose. Ice grows as the planet cools, city lights glow on the night side, and the light takes the colour of your star. A flat picture is used if the browser has no WebGL |
| **Star system view** | See the star, your planet moving on its orbit and the green zone where water can stay liquid |
| **Camera and depth** | The camera flies in when you start and glides between views; panels tilt gently toward the mouse |
| **Controls** | Four tabs: star type and distance, the air (pressure, clouds and five gases that always add up to 100%), the planet body (mass, radius, tilt, rings) and a time-lapse |
| **Habitability score** | From 0 to 100, with the temperature, state of water, gravity and warnings |
| **Six ready planets** | From an Earth twin to an airless desert |
| **Four missions** | Goals such as "liquid water around a red dwarf" |
| **Bio-probe** | A report about possible life on your planet, built from its temperature, water, air and gravity. With a Gemini key on the server, Google Gemini writes a longer one |
| **SETI receiver** | A radio tuner made for play, not a real observation |
| **Gallery and certificate** | Keep the planets you built and get a certificate with your score |
| **Easy to use** | English, Spanish and Chinese, high contrast, large text, read aloud, keyboard support and a reset when nobody is there |
| **Remembers you** | Your gallery and settings are kept in the browser between visits |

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
| Front end | React 19, TypeScript, Vite, Tailwind CSS 4 |
| 3D | Three.js, React Three Fiber, Drei |
| State | Zustand |
| Back end | A Vercel function for the bio-probe, or Node.js with Express 4 when you run it yourself. The Gemini key stays on the server |
| Tests | Vitest, run on every pull request with GitHub Actions |
| Hosting | Vercel, deployed from `main` |

## Project structure

```
.
├── api/astrobiology.ts     # the bio-probe request, used by Vercel and by the server
├── server.ts               # Express server for running it yourself
├── tests/                  # tests for the score, the worlds, the missions and the languages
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

Everything works without a key; the bio-probe then uses its built-in report. `npm run lint` checks the types and `npm test` runs the tests. For the finished version, run `npm run build`, then `NODE_ENV=production npm start`.

## Known limits

- The gallery is kept in one browser, so it does not follow you to another device.
- The bio-probe report is imagination, not evidence of life.

## Author

**Khandokar Mortaja Nijul**, Computer Science and Engineering, Daffodil International University

[Portfolio](https://nijul.vercel.app) · [GitHub](https://github.com/mortaja-nijul) · [LinkedIn](https://www.linkedin.com/in/mortaja-nijul-9a5a9b1ba)

## License

[Apache License 2.0](LICENSE) © 2026 Khandokar Mortaja Nijul. See also the [NOTICE](NOTICE) file.
