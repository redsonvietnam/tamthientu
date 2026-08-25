import { useState } from 'react';
import { LessonBlock, HanCharacter } from '@tamthientu/types';

interface FlashcardViewProps {
  blocks: LessonBlock[];
  currentIndex: number;
  currentBlockIndex: number;
  onCardClick: (index: number) => void;
  onPreviousBlock: () => void;
  onNextBlock: () => void;
  hasPreviousBlock: boolean;
  hasNextBlock: boolean;
}

export function FlashcardView({
  blocks,
  currentIndex,
  currentBlockIndex,
  onCardClick,
  onPreviousBlock,
  onNextBlock,
  hasPreviousBlock,
  hasNextBlock,
}: FlashcardViewProps) {
  const [flippedCards, setFlippedCards] = useState<Set<number>>(new Set());
  const currentBlock = blocks[currentBlockIndex];

  const toggleFlip = (index: number) => {
    setFlippedCards((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
    onCardClick(index);
  };

  return (
    <main id="cardView" className="view" role="region" aria-label="Flashcard view">
      <div className="card-nav">
        <button
          onClick={onPreviousBlock}
          disabled={!hasPreviousBlock}
          aria-label="Previous block"
        >
          ← Khối trước
        </button>
        <div className="block-title" id="cardBlockTitle">
          {currentBlock?.title} — Từ {currentBlock?.order * 8 + 1}–{currentBlock?.order * 8 + currentBlock?.characters.length}
        </div>
        <button
          onClick={onNextBlock}
          disabled={!hasNextBlock}
          aria-label="Next block"
        >
          Khối sau →
        </button>
      </div>

      <div className="deck" role="list" aria-label="Flashcard deck">
        {currentBlock?.characters.map((char) => (
          <Flashcard
            key={char.id}
            char={char}
            index={currentBlock.order * 8 + currentBlock.characters.indexOf(char)}
            isCurrent={currentIndex === currentBlock.order * 8 + currentBlock.characters.indexOf(char)}
            isPassed={currentIndex > currentBlock.order * 8 + currentBlock.characters.indexOf(char)}
            isFlipped={flippedCards.has(currentBlock.order * 8 + currentBlock.characters.indexOf(char))}
            onClick={() => toggleFlip(currentBlock.order * 8 + currentBlock.characters.indexOf(char))}
          />
        ))}
      </div>

      <div className="hint">
        Bấm vào thẻ để lật xem Hán Việt • Nghĩa • English
      </div>
    </main>
  );
}

interface FlashcardProps {
  char: HanCharacter;
  index: number;
  isCurrent: boolean;
  isPassed: boolean;
  isFlipped: boolean;
  onClick: () => void;
}

function Flashcard({ char, index, isCurrent, isPassed, isFlipped, onClick }: FlashcardProps) {
  return (
    <div
      className={`flashcard ${isFlipped ? 'flipped' : ''} ${isCurrent ? 'active' : ''} ${isPassed ? 'passed' : ''}`}
      onClick={onClick}
      role="listitem"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      aria-label={`Flashcard ${index + 1}: ${char.hanViet} - ${char.meaningVi}`}
    >
      <div className="inner">
        <div className="face front">
          <span className="num">{index + 1}</span>
          <div className="hz">{char.hanzi}</div>
          <div className="py">{char.pinyin}</div>
        </div>
        <div className="face back">
          <span className="num">{index + 1}</span>
          <div className="em">{char.emoji}</div>
          <div className="hv">{char.hanViet}</div>
          <div className="mn">{char.meaningVi}</div>
          <div className="en">{char.english}</div>
        </div>
      </div>
    </div>
  );
}