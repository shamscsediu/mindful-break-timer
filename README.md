# Mindful Break Timer

A beautiful, fully local web app designed to help you focus and remember to take mindful breaks.

## Features
- **Focus Timer**: 25-minute default work timer (customizable).
- **Mindful Breaks**: Automatic 5-minute break timer with randomized mindful activity suggestions.
- **Session History**: Tracks your daily and total completed focus sessions locally.
- **Beautiful UI**: Modern glassmorphism aesthetic built with vanilla CSS and smooth animations.
- **Privacy First**: Everything runs locally in your browser, and stats are saved only in `localStorage`.
# Demo
<img width="821" height="780" alt="Screenshot 2026-03-21 at 5 12 16 AM" src="https://github.com/user-attachments/assets/6b62fe0a-7b25-4f5d-bb30-b9a5f8befea3" />



## Setup and Run Instructions
Because this is built with plain HTML, CSS, and JS, there is no build step or build tool required.

### Method 1: Just open the file
1. Navigate to the project folder.
2. Double-click `index.html` to open it directly in your browser.

### Method 2: Serve via local development server
If you prefer to run it on `localhost`:
1. Use `npx serve` or any other local HTTP server in the project directory:
   ```bash
   npx serve .
   ```
2. Open the provided `localhost` URL in your browser.

## Testing

The project includes a comprehensive unit testing suite using **Jest** and **JSDOM**.

To run the tests:
1. Ensure you have [Node.js](https://nodejs.org/) installed.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the test suite:
   ```bash
   npm test
   ```

## Customization
Click the **Settings** (gear icon) in the top-right corner to change the duration of your work and break sessions.

Designed with 💙

