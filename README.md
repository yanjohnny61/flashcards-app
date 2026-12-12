README
 · MD
# Flashcards
 
A flashcard study app built with React and TypeScript for me to practice, refactored from vanilla JS.
<img width="837" height="1131" alt="image" src="https://github.com/user-attachments/assets/b604fe69-fa78-43a5-a037-54510c72d39e" />


## Features
 
- Flip a card between its term and definition
- Move through the deck with the Previous and Next buttons or the left and right arrow keys; press Space to flip
- Mark each card "Know" or "Don't Know" to track mastery on a 0 to 3 scale, shown as a progress bar
- Shuffle the deck
- Add new cards with a term and a definition
- Delete a card, with a confirmation prompt
- Cards and mastery levels persist between visits using `localStorage`
 
## Built with
 
- [React](https://react.dev/) for the user interface
- [TypeScript](https://www.typescriptlang.org/) for type checking
- [Vite](https://vite.dev/) for the dev server and build
- Plain CSS, with colors defined as CSS variables
 
## Getting started
 
Requires [Node.js](https://nodejs.org/) (LTS version).
 
```
npm install
npm run dev
```
 
Then open the local address printed in the terminal (usually `http://localhost:5173`).
 
To create a production build:
 
```
npm run build
npm run preview
```
 
## Project structure
 
```
src/
  App.tsx     The app: state, event handlers, and markup
  index.css   Global styles and color variables
  main.tsx    Entry point that mounts the app
```
 
## How it works
 
- The deck, the current card position, and whether the definition is showing are stored as React state. The screen updates whenever that state changes.
- Updates never modify the deck in place. Each change builds a new array, which is how React detects that something changed.
- The deck is written to `localStorage` as JSON whenever it changes, and read back when the app loads. Corrupted or missing saved data falls back to an empty deck.
