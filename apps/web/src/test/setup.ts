import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock Audio for testing
vi.stubGlobal('Audio', vi.fn().mockImplementation(() => ({
  play: vi.fn().mockResolvedValue(undefined),
  pause: vi.fn(),
  onended: null,
  onerror: null,
})));

// Mock fetch for testing
vi.stubGlobal('fetch', vi.fn());

// Mock scrollIntoView
Element.prototype.scrollIntoView = vi.fn();