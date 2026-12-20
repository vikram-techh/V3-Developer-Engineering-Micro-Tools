import { useEffect, useMemo, useRef, useState } from 'react';
import { ALL_VIEWS, ToolId } from '../types/tools';

interface CommandPaletteProps {
  open: boolean;
  isDark: boolean;
  onClose: () => void;
  onSelect: (id: ToolId) => void;
  onToggleTheme: () => void;
}

interface PaletteItem {
  id: string;
  label: string;
  hint: string;
  action: () => void;
}

export function CommandPalette({
  open,
  isDark,
  onClose,
  onSelect,
  onToggleTheme,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<PaletteItem[]>(() => {
    const viewItems: PaletteItem[] = ALL_VIEWS.map((view) => ({
      id: view.id,
      label: view.name,
      hint: view.id,
      action: () => onSelect(view.id),
    }));
    viewItems.push({
      id: 'theme',
      label: isDark ? 'Switch to Light theme' : 'Switch to Dark theme',
      hint: 'theme',
      action: () => {
        onToggleTheme();
        onClose();
      },
    });
    const q = query.trim().toLowerCase();
    if (!q) return viewItems;
    return viewItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q)
    );
  }, [query, isDark, onSelect, onToggleTheme, onClose]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        items.length ? (prev - 1 + items.length) % items.length : 0
      );
    } else if (e.key === 'Enter' && items[activeIndex]) {
      e.preventDefault();
      items[activeIndex].action();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-[2px]"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-xl border border-[var(--v3-border)] bg-[var(--v3-surface)] shadow-2xl">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Jump to a tool (e.g. json, regex, unit, base, matrix)..."
          className="w-full border-b border-[var(--v3-border)] bg-[var(--v3-surface)] px-4 py-3.5 text-sm text-[var(--v3-text)] placeholder:text-[var(--v3-muted)] outline-none"
        />
        <div className="max-h-72 overflow-y-auto p-2">
          {items.length === 0 ? (
            <div className="px-3 py-6 text-center text-xs text-[var(--v3-muted)]">
              No matching tools found.
            </div>
          ) : (
            items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                  idx === activeIndex
                    ? 'bg-[var(--v3-surface-2)] text-[var(--v3-cyan)]'
                    : 'text-[var(--v3-text)] hover:bg-[var(--v3-surface-2)]'
                }`}
              >
                <span className="truncate font-medium">{item.label}</span>
                <span className="font-mono ml-3 text-xs text-[var(--v3-muted)]">
                  {item.hint}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
