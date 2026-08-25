import { ReactElement } from 'react';

interface HeaderProps {
  children?: ReactElement;
}

export function Header({ children }: HeaderProps) {
  return (
    <header className="hero">
      <div className="kicker">Học chữ Hán • nghe • nhìn • lặp lại</div>
      <div className="seal">
        <span>三千字</span>
      </div>
      <h1>Tam Thiên Tự — Karaoke</h1>
      <div className="subtitle">
        Hán → Hán Việt → Nghĩa Việt, đọc bằng giọng tiếng Việt. Chọn xem theo bảng hoặc theo thẻ lật, 8 chữ mỗi lượt.
      </div>
      {children}
    </header>
  );
}