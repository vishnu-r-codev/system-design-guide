# System Design & Architecture Field Guide

A self-contained, zero-dependency interactive reference for learning and practicing end-to-end **High-Level Design (HLD)**, **Low-Level Design (LLD)**, capacity estimation, failure-mode analysis, and production system architecture.

Built with plain HTML, CSS, and vanilla JavaScript—no build tools, bundlers, or external packages required.

---

## Quick Start

### Option 1: Open directly in your browser
Open [`index.html`](index.html) directly in Chrome, Firefox, Safari, or Edge.

### Option 2: Run with a local static server
```bash
python3 -m http.server 8000
```
Then visit `http://localhost:8000`.

---

## What's Included

| Section | Pages | Content |
| :--- | :--- | :--- |
| **Part 0 · Playbook & Roadmap** | [`index.html`](index.html) | 4-phase learning path and 5-step whiteboard design method |
| **HLD Foundations** | [`hld-core.html`](hld-core.html), [`hld-messaging.html`](hld-messaging.html), [`hld-enterprise.html`](hld-enterprise.html) | **16 modules** covering scale, storage, caching, messaging, real-time comms, search, consensus, and reliability |
| **LLD & Operations** | [`lld.html`](lld.html) | **6 modules** covering OOD patterns, concurrency/locking, idempotency, state machines, and safe deployments |
| **Lab 1 · Capacity Estimator** | [`estimator.html`](estimator.html) | Interactive back-of-the-envelope QPS, bandwidth, storage, and shard calculator + 4 core reference formulas |
| **Lab 2 · Failure-Mode Sandbox** | [`sandbox.html`](sandbox.html) | 6-tier distributed topology with hop-by-hop request playback and 5 failure-mode injections (cache stampede, DB failover, Kafka lag, hot shard skew, AZ partition) |
| **Case Studies & Diagrams** | [`cases-core.html`](cases-core.html), [`cases-realtime.html`](cases-realtime.html), [`cases-storage.html`](cases-storage.html) | **18 production case studies**, each with interactive HLD SVG architecture diagrams, step-by-step flow walkthroughs, and LLD data-model & state-machine diagrams |
| **Glossary** | [`glossary-basics.html`](glossary-basics.html), [`glossary-distributed.html`](glossary-distributed.html), [`glossary-apis.html`](glossary-apis.html) | **112 plain-English terms** with deep-dive modals and automatic inline linking across study cards |
| **Scenario Quizzes** | [`quiz-core.html`](quiz-core.html), [`quiz-enterprise.html`](quiz-enterprise.html) | **18 scenario-based questions** with immediate answer explanations |

---

## Key Features

- **Interactive SVG Architecture Diagrams**: Click any node in a case study's HLD diagram to inspect its role and highlight connected paths, use **Step Through Flow** to walk the request path hop-by-hop, or switch to the **LLD Entities & State Machine** tab.
- **Cross-Page Global Search**: Filter content on the active page and view match counts across all other chapters directly in the sidebar.
- **Local Progress & Notes (`localStorage`)**: Tracks module/case completion (`40` trackable items: 16 HLD + 6 LLD + 18 Case Studies), personal study notes, quiz answers, sidebar collapse state, dark/light theme, and reduced-motion preference under key `sysdesign_field_guide_v1`.
- **Responsive & Accessible**: Collapsible navigation drawer on mobile viewports, keyboard-accessible tabs/modals/diagram nodes, and theme + reduced-motion controls in the top bar.

---

## Project Structure

```text
system-design-guide/
├── index.html                  # Part 0: Roadmap & 5-Step Design Playbook
├── hld-*.html                  # HLD Foundation pages (core, messaging, enterprise)
├── lld.html                    # LLD & Operations modules
├── estimator.html              # Lab 1: Capacity & Latency Estimator
├── sandbox.html                # Lab 2: Interactive Failure-Mode Sandbox
├── cases-*.html                # 18 Case Studies (core, realtime, storage)
├── glossary-*.html             # Glossary pages (basics, distributed, apis)
├── quiz-*.html                 # Scenario Quizzes (core, enterprise)
├── styles.css                  # Theme tokens (light/dark), layout, and diagram styling
├── app.js                      # Navigation, search, progress tracking, sandbox, modals, quiz UI
├── data-foundations.js         # Playbook, capacity formulas, HLD/LLD modules, quiz questions
├── data-cases.js               # 18 Case Study specifications
├── diagrams-cases.js           # Declarative HLD & LLD SVG diagram renderer and specs
└── glossary.js                 # 112 Glossary term definitions
```
