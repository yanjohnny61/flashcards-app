/**
 * Flashcard study app.
 *
 * Features: flip a card between term and definition, navigate the deck
 * (buttons or arrow keys), track mastery from 0 to MAX_MASTERY, and
 * shuffle, add, and delete cards. The deck is persisted to localStorage.
 */

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent, ReactElement } from "react";

type Flashcard = {
  term: string;
  definition: string;
  mastery: number; // 0 to MAX_MASTERY
};

const STORAGE_KEY: string = "customFlashcards";
const MAX_MASTERY: number = 3;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

// Returns the saved deck, or an empty deck if nothing valid is stored.
function loadFlashcards(): Flashcard[] {
  const raw: string | null = localStorage.getItem(STORAGE_KEY);
  if (raw === null) {
    return [];
  }

  try {
    const parsed: Partial<Flashcard>[] = JSON.parse(raw);

    return parsed.map(function (saved: Partial<Flashcard>): Flashcard {
      return {
        term: saved.term ?? "",
        definition: saved.definition ?? "",
        mastery: saved.mastery ?? 0, // older saves may lack mastery
      };
    });
  } catch {
    return []; // stored text was not valid JSON
  }
}

function saveFlashcards(cards: Flashcard[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
}

// Fisher-Yates shuffle. Works on a copy: state must not be modified in place.
function shuffleArray(array: Flashcard[]): Flashcard[] {
  const copy: Flashcard[] = array.slice();

  for (let i: number = copy.length - 1; i > 0; i--) {
    const j: number = Math.floor(Math.random() * (i + 1));
    const temp: Flashcard = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

function App(): ReactElement {
  // State. The screen is redrawn whenever a setter is called with a new value.
  const [flashcards, setFlashcards] = useState<Flashcard[]>(loadFlashcards);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [showingDefinition, setShowingDefinition] = useState<boolean>(false);
  const [termInput, setTermInput] = useState<string>("");
  const [definitionInput, setDefinitionInput] = useState<string>("");

  // Values derived from state.
  const isEmpty: boolean = flashcards.length === 0;
  const lastIndex: number = flashcards.length - 1;
  const card: Flashcard | undefined = flashcards[currentIndex];

  // Persist the deck after every change.
  useEffect(
    function (): void {
      saveFlashcards(flashcards);
    },
    [flashcards]
  );

  // Keyboard shortcuts: left/right arrows navigate, space flips.
  // The listener is re-attached when the values it reads change.
  useEffect(
    function (): () => void {
      function handleKeyDown(event: KeyboardEvent): void {
        const target: HTMLElement = event.target as HTMLElement;
        if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") {
          return; // the user is typing
        }

        if (event.key === "ArrowRight") {
          if (currentIndex < lastIndex) {
            setCurrentIndex(currentIndex + 1);
          }
          setShowingDefinition(false);
        } else if (event.key === "ArrowLeft") {
          if (currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
          }
          setShowingDefinition(false);
        } else if (event.key === " ") {
          event.preventDefault(); // keep Space from scrolling the page
          setShowingDefinition(!showingDefinition);
        }
      }

      document.addEventListener("keydown", handleKeyDown);
      return function removeListener(): void {
        document.removeEventListener("keydown", handleKeyDown);
      };
    },
    [currentIndex, lastIndex, showingDefinition]
  );

  /* ---------------- Event handlers ---------------- */

  function flipCard(): void {
    setShowingDefinition(!showingDefinition);
  }

  function goNext(): void {
    if (currentIndex < lastIndex) {
      setCurrentIndex(currentIndex + 1);
      setShowingDefinition(false);
    }
  }

  function goPrev(): void {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setShowingDefinition(false);
    }
  }

  function shuffleCards(): void {
    setFlashcards(shuffleArray(flashcards));
    setCurrentIndex(0);
    setShowingDefinition(false);
  }

  // Adjusts the current card's mastery by delta, clamped to [0, MAX_MASTERY].
  // Builds a new deck rather than editing the existing one.
  function changeMastery(delta: number): void {
    const updated: Flashcard[] = flashcards.map(function (
      c: Flashcard,
      i: number
    ): Flashcard {
      if (i !== currentIndex) {
        return c; // every other card is reused unchanged
      }

      let newMastery: number = c.mastery + delta;
      if (newMastery > MAX_MASTERY) {
        newMastery = MAX_MASTERY;
      }
      if (newMastery < 0) {
        newMastery = 0;
      }
      return { term: c.term, definition: c.definition, mastery: newMastery };
    });
    setFlashcards(updated);
  }

  function markKnow(): void {
    changeMastery(1);
  }

  function markDontKnow(): void {
    changeMastery(-1);
  }

  function deleteCurrentCard(): void {
    if (card === undefined) {
      return;
    }
    if (!confirm(`Delete "${card.term}"?`)) {
      return;
    }

    // Keep every card except the one at currentIndex.
    const remaining: Flashcard[] = flashcards.filter(function (
      _c: Flashcard,
      i: number
    ): boolean {
      return i !== currentIndex;
    });
    setFlashcards(remaining);

    // Keep the index pointing at a valid card.
    let newIndex: number = currentIndex;
    if (newIndex > remaining.length - 1) {
      newIndex = remaining.length - 1;
    }
    if (newIndex < 0) {
      newIndex = 0;
    }
    setCurrentIndex(newIndex);
    setShowingDefinition(false);
  }

  function handleTermChange(event: ChangeEvent<HTMLInputElement>): void {
    setTermInput(event.target.value);
  }

  function handleDefinitionChange(event: ChangeEvent<HTMLInputElement>): void {
    setDefinitionInput(event.target.value);
  }

  function handleAddCard(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault(); // prevent the browser from reloading the page

    const term: string = termInput.trim();
    const definition: string = definitionInput.trim();
    if (term === "" || definition === "") {
      return;
    }

    const updated: Flashcard[] = flashcards.slice();
    updated.push({ term: term, definition: definition, mastery: 0 });
    setFlashcards(updated);

    setTermInput("");
    setDefinitionInput("");
    setCurrentIndex(updated.length - 1); // jump to the new card
    setShowingDefinition(false);
  }

  /* ---------------- Values used by the markup ---------------- */

  let label: string = "EMPTY";
  let text: string = "No cards yet — add one below.";
  let cardClass: string = "card";
  let progress: string = "0 cards";

  if (card !== undefined) {
    if (showingDefinition) {
      label = "DEFINITION";
      text = card.definition;
      cardClass += " is-definition";
    } else {
      label = "TERM";
      text = card.term;
    }
    progress = `Card ${currentIndex + 1} of ${flashcards.length}`;
  }

  // One segment per mastery level; filled segments are marked with a class.
  const masterySegments: ReactElement[] = [];
  for (let i: number = 0; i < MAX_MASTERY; i++) {
    let segmentClass: string = "mastery-segment";
    if (card !== undefined && i < card.mastery) {
      segmentClass += " filled";
    }
    masterySegments.push(<div key={i} className={segmentClass}></div>);
  }

  const prevDisabled: boolean = isEmpty || currentIndex === 0;
  const nextDisabled: boolean = isEmpty || currentIndex === lastIndex;
  const shuffleDisabled: boolean = flashcards.length <= 1;

  /* ---------------- Markup ---------------- */

  return (
    <div className="app">
      <h1>Flashcards</h1>
      <p className="subtitle">
        Click the card to flip between the term and its definition.
      </p>

      <div className={cardClass} onClick={flipCard}>
        <div className="card-label">{label}</div>
        <div className="card-text">{text}</div>
      </div>

      <div className="mastery-bar">{masterySegments}</div>

      <p className="hint">Click the card to reveal the definition</p>

      <div className="mastery-controls">
        <button disabled={isEmpty} onClick={markDontKnow}>
          Don't Know
        </button>
        <button disabled={isEmpty} onClick={markKnow}>
          Know
        </button>
      </div>

      <div className="controls">
        <div className="nav-buttons">
          <button
            className="icon-btn"
            aria-label="Shuffle cards"
            title="Shuffle cards"
            disabled={shuffleDisabled}
            onClick={shuffleCards}
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="16 3 21 3 21 8"></polyline>
              <line x1="4" y1="20" x2="21" y2="3"></line>
              <polyline points="21 16 21 21 16 21"></polyline>
              <line x1="15" y1="15" x2="21" y2="21"></line>
              <line x1="4" y1="4" x2="9" y2="9"></line>
            </svg>
          </button>
          <button disabled={prevDisabled} onClick={goPrev}>
            Previous
          </button>
          <button disabled={nextDisabled} onClick={goNext}>
            Next
          </button>
        </div>
        <div className="progress">{progress}</div>
      </div>

      <button
        className="delete-btn"
        disabled={isEmpty}
        onClick={deleteCurrentCard}
      >
        Delete This Card
      </button>

      <div className="add-card">
        <h2>Add a card</h2>
        <form id="addCardForm" onSubmit={handleAddCard}>
          <input
            type="text"
            placeholder="Term"
            required
            value={termInput}
            onChange={handleTermChange}
          />
          <input
            type="text"
            placeholder="Definition"
            required
            value={definitionInput}
            onChange={handleDefinitionChange}
          />
          <button type="submit">Add Card</button>
        </form>
      </div>
    </div>
  );
}

export default App;