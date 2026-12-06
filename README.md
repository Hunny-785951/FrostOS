<div align="center">

<img src="./docs/hero-banner.svg" alt="FrostOS — Glassmorphic New Tab OS Banner" width="100%" />

<br />

[![WXT](https://img.shields.io/badge/WXT-0.21-67D55E?style=for-the-badge&logo=googlechrome&logoColor=white)](https://wxt.dev)
[![React](https://img.shields.io/badge/React-19-22D3EE?style=for-the-badge&logo=react&logoColor=0B1120)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-818CF8?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-0F172A?style=for-the-badge&logo=googlechrome&logoColor=22D3EE)](https://developer.chrome.com/docs/extensions/mv3/intro/)

**A frosted-glass New Tab OS built with WXT, React 19, and TypeScript.**  
*Adaptive wallpaper themes · 60fps canvas live scenes · 12 clock styles · 7-segment Focus HUD · 12 AI agents*

[Features](#-features) · [Workspace Preview](#-workspace-preview) · [Atmospheres](#-atmospheres--glass-showcase) · [Shortcuts](#-shortcuts--smooth-workflows) · [Quick Start](#-quick-start)

</div>

<br />

<img src="./docs/divider.svg" alt="" width="100%" />

## ✨ Features

| Area | What FrostOS Gives You |
| :--- | :--- |
| **3 Glass Atmospheres** | Switch seamlessly between **Obsidian**, **Aurora**, and **Frosted** themes with live blur strength controls (**Soft** `10px`, **Frosted** `22px`, **Crystal** `34px`). |
| **Adaptive Wallpaper Engine** | Upload custom **image or video wallpapers** stored locally in IndexedDB. FrostOS automatically extracts color palettes and adjusts accent glow & icon contrast to match. |
| **60fps Live Canvas Scenes** | Built-in lightweight HTML5 canvas backdrops: **Aurora Wave**, **Starfield**, **Bokeh**, or **Static**, with pause/dim controls. |
| **12 Clock Styles** | **Modern Bold**, **Minimal Thin**, **Nothing OS**, **One UI 7**, **iOS Lock**, **Material You**, **HyperOS**, **Stacked**, **Glass Flip**, **Luminous**, **Analog**, and **Editorial Serif**. |
| **Dev Focus HUD** | Top-right **7-segment LED Pomodoro timer** with `25m FOCUS` and `5m BREAK` presets to keep deep-work sessions visible on every new tab. |
| **Multi-Engine Search (`/` shortcut)** | Press `/` anywhere to focus the search bar. Search via **Google**, **DuckDuckGo**, **Brave**, **GitHub**, **YouTube**, or **Wikipedia**, or jump directly to any URL. |
| **Left-Rail Glass Drawer** | Expandable slide-out tools for **Bookmarks** (live search across browser folders), **Appearance**, **Setting**, **NoteBook** (quick scratchpad with one-click copy), and **To Do List**. |
| **Launchpad Dock** | Pin quick links with theme-matched **Simple Icons** vectors, dynamic SVG fallbacks, and clean favicons. |
| **AI Agents Quick Menu** | Floating bottom-right **AI Agents** popover with one-click access to 12 popular AI assistants. |
| **Live-Synced Toolbar Popup** | Instant controls for Atmosphere, Glass Frost, Accent Glow / Wallpaper Palette, and Hero Clock visibility synced in real time with your New Tab page. |

<br />

<img src="./docs/divider.svg" alt="" width="100%" />

## 🖥 Workspace Preview

<div align="center">
  <img src="./docs/workspace-preview.svg" alt="FrostOS Workspace Layout Preview" width="100%" />
</div>

<br />

<details>
<summary><strong>🕒 View all 12 built-in Clock Styles & 12 AI Agents</strong></summary>

<br />

**Clock Styles:**
`Modern Bold` · `Minimal Thin` · `Nothing OS` · `One UI 7` · `iOS Lock` · `Material You` · `HyperOS` · `Stacked` · `Glass Flip` · `Luminous` · `Analog` · `Editorial Serif`

**AI Agents:**
`ChatGPT` · `Claude` · `Gemini` · `Perplexity` · `DeepSeek` · `Grok` · `Copilot` · `Le Chat` · `Poe` · `HuggingChat` · `NotebookLM` · `v0`

</details>

<br />

<img src="./docs/divider.svg" alt="" width="100%" />

## 🎨 Atmospheres & Glass Showcase

<div align="center">
  <img src="./docs/themes-showcase.svg" alt="FrostOS Atmospheres: Obsidian, Aurora, and Frosted" width="100%" />
</div>

<br />

| Blur Tier | Blur Radius | Best Paired With |
| :--- | :---: | :--- |
| **Soft** | `10px` | Crisp wallpapers where you want the background details to shine through |
| **Frosted** | `22px` | Balanced everyday glassmorphism with clean text contrast |
| **Crystal** | `34px` | Deep, dreamy translucent panes over vibrant live scenes or videos |

<br />

<img src="./docs/divider.svg" alt="" width="100%" />

## ⚡ Shortcuts & Smooth Workflows

| Action | How It Works |
| :--- | :--- |
| **Instant Search Focus** | Press `/` anywhere outside a text field to jump straight into the search bar |
| **Quick Dismiss** | Press `Esc` to close the Left-Rail drawer, AI Agents popover, or Add-Link modal |
| **Drag & Drop Wallpapers** | Drop an image or video straight into the **Appearance** drawer — FrostOS saves it locally and auto-tunes your palette |
| **Inline Greeting Edit** | Click your name in the animated `Welcome, ...` greeting to personalize it anytime |
| **Deep-Work Sprints** | Toggle `25m FOCUS` or `5m BREAK` right from the 7-segment **Dev Focus HUD** |
| **One-Click Notes Copy** | Jot down quick snippets in **NoteBook** and copy everything to your clipboard in one click |

<br />

<img src="./docs/divider.svg" alt="" width="100%" />

## 🚀 Quick Start

### Prerequisites
- **Node.js** `18+` and **npm**
- **Google Chrome** (or any Chromium browser), or **Firefox**

### Install & Run Development Mode
```powershell
# 1. Install dependencies
npm install

# 2. Start WXT dev server (opens Chrome with FrostOS loaded)
npm run dev
```

### Available Scripts
| Script | Command | Description |
| :--- | :--- | :--- |
| `npm run dev` | `wxt` | Launch Chromium dev build with hot reload |
| `npm run dev:firefox` | `wxt -b firefox` | Launch Firefox dev build |
| `npm run build` | `wxt build` | Build production Chromium bundle to `.output/chrome-mv3` |
| `npm run build:firefox` | `wxt build -b firefox` | Build production Firefox bundle |
| `npm run zip` | `wxt zip` | Package production `.zip` for store upload or sharing |
| `npm run zip:firefox` | `wxt zip -b firefox` | Package Firefox `.zip` |
| `npm run compile` | `tsc --noEmit` | Run strict TypeScript typechecking |

<br />

<img src="./docs/divider.svg" alt="" width="100%" />

## 🧩 Load in Chrome (Developer Mode)

1. Build the latest production bundle:
   ```powershell
   npm run build
   ```
2. Open Chrome and navigate to `chrome://extensions`.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select:
   ```text
   .output/chrome-mv3
   ```
5. Open a **New Tab** to launch **FrostOS**.

<br />

<img src="./docs/divider.svg" alt="" width="100%" />

## 🔒 Local-First & Privacy

> **No accounts. No analytics. Everything stays in your browser.**

* **Local Media Storage:** Uploaded image and video wallpapers are stored locally inside your browser's **IndexedDB**, never uploaded to any external server.
* **Local Settings Sync:** Your themes, quick links, notes, and to-dos stay in browser extension `storage`.
* **Minimal Permissions:** FrostOS only requests `storage` (to save your workspace preferences) and `bookmarks` (to power live bookmark search inside the Left-Rail drawer).

<br />

<div align="center">
  <img src="./public/logo.svg" alt="FrostOS Logo" width="44" />
  <br />
  <sub>Built with <strong>FrostOS</strong> · WXT + React + TypeScript</sub>
</div>
