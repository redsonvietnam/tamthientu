interface StatusBarProps {
  currentIndex: number;
  totalCount: number;
  currentCharacter: { hanViet: string; meaningVi: string } | null;
}

export function StatusBar({ currentIndex, totalCount, currentCharacter }: StatusBarProps) {
  return (
    <div className="status" role="status" aria-live="polite">
      <span>Đang học: <strong>{currentIndex + 1} / {totalCount}</strong></span>
      <span>
        Đọc: <strong>{currentCharacter ? `${currentCharacter.hanViet} — ${currentCharacter.meaningVi}` : '—'}</strong>
      </span>
    </div>
  );
}