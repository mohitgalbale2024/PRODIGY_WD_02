# Task-02 — Stopwatch Web Application

A fully functional, drift-free stopwatch built with vanilla HTML, CSS, and JavaScript — created as part of the web-development internship (Task 02).

---

## Features

| Feature | Details |
|---|---|
| **Start / Pause** | Single toggle button; colour shifts between cyan (start) and green (pause) |
| **Reset** | Clears timer, ring, and every recorded lap |
| **Lap Recording** | Captures split time (since last lap) and cumulative total |
| **Fastest Lap** | The quickest split is automatically highlighted in green |
| **Animated Ring** | SVG progress arc completes one revolution per minute |
| **Drift-Free Timer** | Uses `performance.now()` instead of relying on `setInterval` alone |
| **Responsive** | Adapts cleanly down to 340 px wide screens |

---

## Folder Structure

```
Task-02-Stopwatch-Web-Application/
├── index.html          ← page structure & semantic markup
├── css/
│   └── style.css       ← all styles, layout, animations
├── js/
│   └── script.js       ← stopwatch logic & DOM interaction
└── README.md           ← this file
```

---

## Technologies

| Technology | Role |
|---|---|
| HTML 5 | Semantic structure, SVG ring markup |
| CSS 3 | Dark theme, responsive grid, keyframe animations |
| JavaScript (ES6) | Timer logic, IntersectionObserver-free lap UI, `performance.now()` timing |

> **Zero dependencies** — no frameworks, no libraries, no build step.

---

## How to Run

1. Download or clone this folder.
2. Open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari).
3. Press **START** and enjoy.

---

## Submission Checklist

- [x] Start / Pause functionality
- [x] Reset functionality
- [x] Lap time recording (split + total)
- [x] Display: HH : MM : SS . ms
- [x] Lap list with scroll
- [x] Fastest lap highlighted
- [x] Animated SVG accent ring
- [x] Drift-free timing via `performance.now()`
- [x] Responsive layout (480 px & 340 px breakpoints)
- [x] Comments in HTML, CSS, and JavaScript
- [x] Clean beginner-friendly code
- [x] Correct folder structure
- [x] Zip-ready for internship submission
