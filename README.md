# 🌌 Exoplanet Builder

<p align="center">
  <b>An interactive 3D exoplanet builder and habitability simulator.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Three.js-0.185-black?style=flat-square&logo=three.js&logoColor=white" />
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" />
</p>

## 🚀 About

**Exoplanet Builder** is an interactive 3D web application that lets users create and explore custom exoplanets by adjusting planetary, stellar, and atmospheric parameters.

The application simulates environmental conditions and evaluates the resulting planet's **habitability, temperature, gravity, atmosphere, and water state**.

## 🔗 Live Demo

[🚀 **Launch Exoplanet Builder**](https://exoplanet-builder-zeta.vercel.app/?_vercel_share=2lAaGzg4exUAUKg4Grn6Fa5TEhdsEHAp)

## ✨ Features

- 🪐 Interactive 3D planet visualization
- ⭐ Custom star types and orbital distance
- 🌍 Planet size, mass, and axial tilt controls
- 🌫️ Atmospheric composition and pressure controls
- 🌡️ Surface temperature estimation
- 🧲 Planetary gravity calculation
- 💧 Water-state detection
- 🌱 Habitability scoring and classification
- 🧬 Astrobiology simulation
- 📡 SETI radio simulation
- 🎯 Interactive planet-building missions
- 🏛️ Museum gallery for created planets
- 📜 Planet certificate generation
- 🌗 Day/Night interface modes
- 🌐 Multi-language interface
- ♿ Accessibility-focused controls

## 🛠️ Tech Stack

**Frontend**
- ⚛️ React
- 📘 TypeScript
- ⚡ Vite
- 🎨 Tailwind CSS

**3D & Visualization**
- 🌌 Three.js
- 🧩 React Three Fiber
- 🧰 React Three Drei

**State & UI**
- 🗃️ Zustand
- 🎨 Lucide React
- ✨ Motion
- 🎉 Canvas Confetti

**Backend & AI**
- 🟢 Node.js
- 🚂 Express
- 🤖 Google Gemini API

## 📂 Project Structure

```text
src/
├── components/
│   ├── 3d/                 # 3D planet scenes
│   ├── overlays/           # Modals and interactive screens
│   └── ui/                 # Controls and interface components
│
├── lib/
│   ├── HabitabilityEngine.ts
│   ├── planetTextureGenerator.ts
│   ├── proceduralNoise.ts
│   ├── missions.ts
│   ├── presets.ts
│   ├── i18n.ts
│   └── soundFx.ts
│
├── store/
│   └── useExhibitStore.ts  # Application state
│
├── App.tsx
├── main.tsx
└── types.ts
```

## ⚙️ Getting Started

### Prerequisites

- Node.js
- npm or Bun

### Installation

```bash
git clone https://github.com/your-username/Exoplanet-Builder.git
cd Exoplanet-Builder
npm install
```

### Environment Variables

Create a `.env` file from `.env.example`:

```env
GEMINI_API_KEY=your_gemini_api_key
APP_URL=your_app_url
```

### Run Development Server

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Run Production Server

```bash
npm run start
```

## 🧪 How It Works

1. 🪐 Configure the planet and its host star.
2. 🌫️ Adjust atmospheric conditions.
3. 🌡️ The simulation evaluates environmental parameters.
4. 🌱 A habitability score and planetary classification are generated.
5. 🔭 Explore the resulting planet through the interactive 3D interface.

## 🎯 Project Purpose

The project combines **3D visualization, planetary simulation, and interactive UI** to create an engaging way to explore the factors that influence exoplanet habitability.

It is designed particularly for **interactive science and museum-style exhibits**.

## 📄 License

See the `LICENSE` file for licensing information.

---

<p align="center">
  🌌 <b>Build a world. Test its habitability. Explore the unknown.</b> 🚀
</p>
