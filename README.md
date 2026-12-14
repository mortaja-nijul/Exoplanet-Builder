# 🪐 Exoplanet Builder

### 🌌 Atmospheric Habitability 3D UI

> **An interactive science-museum experience for building, exploring, and analyzing habitable exoplanets in real time.**

<p align="center">

**🚀 Live Demo:**  
[**Launch Exoplanet Builder →**](https://exoplanet-builder-603695200346.asia-southeast1.run.app/)

</p>

---

## ✨ Overview

**Exoplanet Builder** is an interactive web-based science museum kiosk experience that allows users to **create and explore their own exoplanets** by modifying planetary and atmospheric parameters.

The application combines **3D visualization, scientific habitability calculations, interactive controls, accessibility features, AI-powered astrobiology analysis, and museum-style discovery modules** into a single immersive interface.

Users can modify parameters such as:

- ☀️ Stellar distance
- 🌡️ Atmospheric pressure
- 🪐 Planetary mass & radius
- 🌍 Axial tilt
- 💨 Atmospheric gas composition
- ⭐ Star type
- 💍 Ring system
- 🌫️ Atmospheric layer

The system then calculates a real-time **Habitability Score** and provides scientific diagnostics about the simulated planet.

---

## 🎯 Project Goals

- 🪐 Create an interactive 3D exoplanet-building experience
- 🌡️ Visualize planetary and atmospheric changes in real time
- 📊 Calculate and display a dynamic habitability score
- 🧑‍🚀 Provide an engaging science-museum kiosk experience
- ♿ Support accessibility-focused interaction
- 🤖 Integrate AI-assisted speculative astrobiology analysis
- 🔭 Provide additional astronomy exploration modules
- 🎓 Make complex planetary science easier to understand through interaction

---

## 🚀 Key Features

### 🪐 Interactive 3D Planet

- Real-time 3D planet visualization
- Interactive orbit controls
- Procedurally generated planetary appearance
- Dynamic atmosphere visualization
- WebGL rendering using **Three.js + React Three Fiber**
- Canvas-based fallback renderer when WebGL is unavailable

---

### 🌡️ Habitability Engine

The built-in scientific simulation evaluates multiple planetary factors:

| Parameter | Weight |
|---|---:|
| ☀️ Stellar Distance / Temperature | 35% |
| 💨 Atmospheric Breathability | 30% |
| 🌫️ Atmospheric Pressure | 20% |
| 🪐 Gravity & Atmospheric Retention | 15% |

The system generates:

- 📊 Overall Habitability Score
- 🌡️ Surface Temperature
- 💧 Water State
- 🪐 Surface Gravity
- 🌫️ Greenhouse Warming
- ⚠️ Environmental Warnings
- 🧬 Planet Classification
- 🔬 Scientific Diagnostics

---

### 💨 Atmospheric Composition

Users can experiment with different atmospheric gases:

- `N₂` — Nitrogen
- `O₂` — Oxygen
- `CO₂` — Carbon Dioxide
- `CH₄` — Methane
- `H₂O` — Water Vapor

The gas composition is dynamically normalized to maintain a valid atmospheric mixture.

---

### 🎛️ Interactive Control Deck

The control interface provides direct manipulation of planetary parameters through:

- 🎚️ Mix Sliders
- 🎛️ Rotary Knobs
- 🌫️ Atmosphere Layer Selector
- ⭐ Star Type Selector
- 🪐 Planet Configuration
- 🌍 Preset Worlds
- 🔄 Reset Controls

---

## 🤖 AI Astrobiology Probe

The project includes an AI-powered **Astrobiology module**.

Users can submit the currently simulated planet for speculative scientific analysis.

The AI generates information about:

- 🧬 Possible alien life
- 🌱 Ecosystem characteristics
- 🧪 Potential biosignature gases
- 👽 Speculative alien taxonomy
- 🔬 Possible metabolism
- 🌍 Environmental adaptations
- 📡 SETI signal potential

The AI service is implemented through a server-side API using **Google Gemini**.

> ⚠️ The AI-generated life analysis is a **speculative educational simulation**, not evidence of actual extraterrestrial life.

---

## 📡 SETI Radio

The **SETI Radio** module provides a fictional scientific interface for exploring potential extraterrestrial communication scenarios.

It is designed as an interactive museum feature rather than a real astronomical observation system.

---

## 🛰️ Curator Missions

The mission system provides guided scientific challenges where visitors can experiment with planetary parameters and attempt to achieve specific environmental conditions.

This creates a **challenge → experiment → feedback → discovery** interaction loop.

---

## 🏛️ Museum Discovery Gallery

Users can save generated planets to the **Discovery Gallery**.

This creates a shared museum-style collection of visitor-created worlds.

### 🏆 Planet Certificate

After completing an experiment, users can generate a **Planet Discovery Certificate** based on their simulated world and habitability result.

---

## ♿ Accessibility

Accessibility is integrated into the application interface.

Supported features include:

- 👁️ High Contrast Mode
- 🔠 Large Text Mode
- 🔊 Text-to-Speech / Read Aloud
- 🌀 Reduced Motion
- 🌐 Multilingual Interface
- 🖱️ Mouse Interaction
- 👆 Touch Interaction
- ⌨️ Keyboard Interaction
- 🔄 Easy Reset / Auto-reset behaviour

The interface is designed around a **science-museum kiosk environment**, where visitors should be able to understand the interaction quickly without prior technical knowledge.

---

## 🌗 Display Modes

The interface supports two visual environments:

### 🌑 Night Mode
Designed as a deep-space environment with a dark science-fiction aesthetic.

### ☀️ Day Mode
Provides a brighter laboratory-style visual environment.

---

## 🧩 Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| ⚛️ React 19 | UI development |
| 📘 TypeScript | Type-safe development |
| ⚡ Vite | Development & build tooling |
| 🌌 Three.js | 3D graphics |
| 🪐 React Three Fiber | React-based Three.js rendering |
| 🎨 React Three Drei | 3D utilities |
| 🧠 Zustand | Application state management |
| 🎞️ Motion | UI animations |
| 🧩 Lucide React | Interface icons |
| 🎉 Canvas Confetti | Celebration effects |
| 🎨 Tailwind CSS | Styling |

### Backend

| Technology | Purpose |
|---|---|
| 🟢 Node.js | Server runtime |
| 🚂 Express | API/server layer |
| 🤖 Google Gemini API | AI Astrobiology analysis |
| 🔐 dotenv | Environment configuration |

---

## 🏗️ Architecture

```text
                    ┌──────────────────────┐
                    │      User / Visitor  │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │   React UI Layer     │
                    │  Components + Views  │
                    └──────────┬───────────┘
                               │
              ┌────────────────┼────────────────┐
              ▼                ▼                ▼
       ┌─────────────┐ ┌─────────────┐ ┌──────────────┐
       │ Planet Scene│ │ Control Deck│ │ Accessibility│
       │ Three.js    │ │ Parameters  │ │ & Themes     │
       └──────┬──────┘ └──────┬──────┘ └──────────────┘
              │               │
              └───────┬───────┘
                      ▼
             ┌──────────────────┐
             │ Zustand Store    │
             │ Application State│
             └────────┬─────────┘
                      │
                      ▼
             ┌──────────────────┐
             │ Habitability     │
             │ Engine           │
             └────────┬─────────┘
                      │
                      ▼
             ┌──────────────────┐
             │ Habitability     │
             │ Score & Analysis │
             └──────────────────┘

                      │
                      ▼
             ┌──────────────────┐
             │ Express Server   │
             └────────┬─────────┘
                      │
                      ▼
             ┌──────────────────┐
             │ Google Gemini AI │
             │ Astrobiology     │
             └──────────────────┘
```

---

## 📁 Project Structure

```text
Exoplanet-Builder/
│
├── assets/
│
├── src/
│   ├── components/
│   │   ├── 3d/
│   │   │   ├── PlanetScene.tsx
│   │   │   └── FallbackPlanetCanvas.tsx
│   │   │
│   │   ├── overlays/
│   │   │   ├── AttractLoop.tsx
│   │   │   ├── OnboardingTutorial.tsx
│   │   │   ├── AstrobiologyModal.tsx
│   │   │   ├── SetiRadioModal.tsx
│   │   │   ├── MissionsModal.tsx
│   │   │   ├── MuseumGalleryModal.tsx
│   │   │   └── PlanetCertificateModal.tsx
│   │   │
│   │   └── ui/
│   │       ├── ControlDeck.tsx
│   │       ├── HabitabilityGauge.tsx
│   │       ├── RotaryKnob.tsx
│   │       ├── MixSlider.tsx
│   │       ├── TopHeader.tsx
│   │       └── AtmosphereLayerSelector.tsx
│   │
│   ├── lib/
│   │   ├── HabitabilityEngine.ts
│   │   ├── planetTextureGenerator.ts
│   │   ├── proceduralNoise.ts
│   │   ├── presets.ts
│   │   ├── missions.ts
│   │   ├── i18n.ts
│   │   └── soundFx.ts
│   │
│   ├── store/
│   │   └── useExhibitStore.ts
│   │
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   └── types.ts
│
├── server.ts
├── package.json
├── tsconfig.json
├── vite.config.ts
├── .env.example
└── README.md
```

---

## ⚙️ Getting Started

### 1️⃣ Clone the repository

```bash
git clone https://github.com/mortaja-nijul/Exoplanet-Builder.git
cd Exoplanet-Builder
```

### 2️⃣ Install dependencies

```bash
npm install
```

### 3️⃣ Configure environment variables

Create a `.env` file:

```env
GEMINI_API_KEY=your_gemini_api_key
```

The API key is required for the **AI Astrobiology Probe**.

### 4️⃣ Start development server

```bash
npm run dev
```

The application will run on:

```text
http://localhost:3000
```

---

## 🏭 Production Build

Create a production build:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

---

## 🔍 Type Checking

Run TypeScript validation:

```bash
npm run lint
```

---

## 🎮 How to Use

```text
1. 🚀 Start the exhibit
        ↓
2. 📖 Complete / skip onboarding
        ↓
3. 🪐 Configure your planet
        ↓
4. 🌡️ Adjust atmosphere & planetary parameters
        ↓
5. 👁️ Observe the 3D planet
        ↓
6. 📊 Analyze habitability score
        ↓
7. 🤖 Explore Astrobiology / SETI
        ↓
8. 🛰️ Complete missions
        ↓
9. 🏆 Save your planet
        ↓
10. 🔄 Create another world
```

---

## 🎨 UI/UX Design Principles

The project follows several core UI/UX principles:

- 👁️ **Visual Hierarchy**
- 🎯 **Direct Manipulation**
- 🔄 **Immediate Feedback**
- 🧭 **Clear Navigation**
- 📊 **Progressive Information**
- ♿ **Accessibility**
- 📱 **Responsive Layout**
- 🧩 **Component Consistency**
- 🧑‍🚀 **User-Centered Interaction**
- ⏱️ **Short Museum Interaction Cycle**

---

## 🏛️ Museum Kiosk Design

The application is designed around a **55-inch vertical touch kiosk** concept.

### Target Layout

```text
┌───────────────────────────────────────┐
│            TOP HEADER                 │
├───────────────────┬───────────────────┤
│                   │                   │
│                   │    HABITABILITY   │
│    3D PLANET      │      GAUGE        │
│     VIEWPORT      │                   │
│                   │    CONTROL DECK   │
│                   │                   │
│                   │   PARAMETERS      │
├───────────────────┴───────────────────┤
│          MUSEUM STATUS BAR            │
└───────────────────────────────────────┘
```

The interface also considers a **1920×1080 landscape touch-table** layout.

---

## 📊 Habitability Classification

The simulation categorizes planets according to their calculated conditions.

Examples include:

```text
🌍 Class M Standard Earth Twin
🌴 Class M Tropical Terran
🧊 Class L Glacial Sub-Habitable
🏜️ Class H Arid Desert World
🌫️ Class K Acid-Greenhouse World
🪨 Class D Airless Barren Rock
🔥 Class Y Super-Greenhouse Hellscape
❄️ Class P Cryogenic Iceball
🌌 Class X Uninhabitable Extremity
```

---

## 🔐 Environment Variables

| Variable | Required | Description |
|---|:---:|---|
| `GEMINI_API_KEY` | ✅ | Google Gemini API key for Astrobiology analysis |

> 🔒 Never commit your real API key to GitHub.

---

## 🚀 Live Demo

### 🌐 Try the Application

**[🪐 Launch Exoplanet Builder](https://exoplanet-builder-603695200346.asia-southeast1.run.app/)**

Explore the interface, create your own planetary system, adjust atmospheric conditions, and discover whether your world can become habitable.

---

## 👨‍💻 Project Information

**Project:** Exoplanet Builder  
**Topic:** Atmospheric Habitability 3D UI  
**Category:** AR-VR Universe & Exploration  
**Course:** CSE 441 — UI & UX Design  
**Student ID:** 1250  
**Student:** Khandokar Mortaja Nijul  
**Institution:** Daffodil International University  
**Year:** 2026

---

## 📜 License

This project is released under the **Apache License 2.0**.

---

## ⭐ Support

If you find this project interesting:

```text
⭐ Star the repository
🍴 Fork the project
🐛 Report issues
💡 Suggest improvements
🚀 Share the experience
```

---

<p align="center">

### 🪐 Build Worlds. Explore Habitability. Discover the Unknown. 🌌

**Made for an interactive Science Museum experience.**

</p>
