# Devraj Roy — Portfolio Website

A modern, tech-oriented developer portfolio built with vanilla HTML, CSS, and JavaScript—ready for **GitHub Pages** with zero build steps.

## Features

- **Dual Dark Themes**: Switch between **Obsidian** (charcoal & amber) and **Midnight** (abyssal navy & electric cyan), persisted in `localStorage`.
- **Interactive Hero Canvas**: Mouse-reactive constellation/node-graph background.
- **API Gateway Defender (Mini-Game)**: Playable HTML5 Canvas arcade game (`game.js`) where you catch `200 OK` & `JWT` packets and dodge `500 ERR` bugs.
- **LeetCode Live Telemetry**: Fetches live problem-solving stats for [`1VQYUCEvKR`](https://leetcode.com/u/1VQYUCEvKR/) with multi-endpoint fallback.
- **Ask AI Resume Assistant**: Floating chat widget with built-in resume Q&A and optional `AI_ENDPOINT` support for a Cloudflare Worker (Gemini/Groq proxy).
- **One-Click Resume Download**: Direct PDF download for `Devraj_Roy_Resume_JAVA_REACT_SALESFORCE (1).pdf`.

## Project Structure

```text
├── index.html                                    # Semantic portfolio structure
├── styles.css                                    # Obsidian & Midnight themes, animations, responsive layout
├── app.js                                        # Theme switcher, hero canvas, LeetCode telemetry, AI widget
├── game.js                                       # API Gateway Defender HTML5 Canvas mini-game
├── avatar.jpg                                    # Profile avatar
└── Devraj_Roy_Resume_JAVA_REACT_SALESFORCE (1).pdf
```

## Run Locally

```powershell
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

## Deploy to GitHub Pages

1. Push all files to the `main` branch of your GitHub repository.
2. Go to **Settings → Pages**.
3. Set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.
