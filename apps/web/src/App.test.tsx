import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  it('renders without crashing', () => {
    render(<App />);
    expect(screen.getByText('Tam Thiên Tự — Karaoke')).toBeInTheDocument();
  });

  it('renders hero section', () => {
    render(<App />);
    expect(screen.getByText('Học chữ Hán • nghe • nhìn • lặp lại')).toBeInTheDocument();
    expect(screen.getByText('三千字')).toBeInTheDocument();
  });

  it('renders toolbar with controls', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: /Bắt đầu/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Previous/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Next/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Reset/i })).toBeInTheDocument();
  });

  it('renders view mode buttons', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: /Bảng/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Thẻ lật/i })).toBeInTheDocument();
  });

  it('renders status bar', () => {
    render(<App />);
    expect(screen.getByText(/Đang học:/i)).toBeInTheDocument();
    expect(screen.getByText(/Đọc:/i)).toBeInTheDocument();
  });
});