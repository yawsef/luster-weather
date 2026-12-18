# LUSTER Weather

A dark, OLED-inspired mobile-first weather web app built as a single `index.html` file and designed to be hosted on GitHub Pages and wrapped into an Android `.apk`.

## Features
- **Location:** Auto-detects GPS on load (with reverse geocoding) and falls back to **Cupertino, CA** if denied or unavailable.
- **Live Data:** Uses the free **Open-Meteo** API (no API key required) for current conditions, hourly forecasts, and 7-day ranges.
- **Visuals:** Deep obsidian/OLED gradients, smoked-glass cards, animated canvas weather effects, Bento metrics, and a 4-second splash screen with a **Replay Intro** button.
- **Legal:** Built-in Terms & Conditions modal.

## Hosting & APK Workflow
1. Enable **GitHub Pages** on `main` (`/root`) so the app runs over HTTPS (required for GPS in browsers and WebViews).
2. Wrap the hosted URL or `index.html` using a WebView/APK builder or PWA packager, then sideload the `.apk` to test.

## How to download via .APK 
- **Use the link for android:** https://median.co/share/dyxlaoy#apk
- **Ios support will be avaliable soon.**

WE HAVE AN ISSUE WITH THE GPS SYSTEM. WE ARE WORKING ON A FIX, FOR NOW USE THE "SEARCH" TO PICK YOUR CITY.
