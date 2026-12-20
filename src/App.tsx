import { useCallback, useEffect, useState } from 'react';
import { Menu, Moon, Search, Star, Sun, X } from 'lucide-react';
import { ALL_VIEWS, TOOLS, ToolId, V3_LOGO_SRC } from './types/tools';
import { OverviewView } from './components/OverviewView';
import { JsonTool } from './components/JsonTool';
import { RegexTool } from './components/RegexTool';
import { UnitTool } from './components/UnitTool';
import { BaseTool } from './components/BaseTool';
import { MatrixTool } from './components/MatrixTool';
import { CommandPalette } from './components/CommandPalette';

const PINNED_STORAGE_KEY = 'v3_pinned';
const THEME_STORAGE_KEY = 'v3_theme';

function loadPinned(): Exclude<ToolId, 'overview'>[] {
  try {
    const raw = localStorage.getItem(PINNED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(TOOLS.map((t) => t.id));
    return parsed.filter((id): id is Exclude<ToolId, 'overview'> => validIds.has(id));
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ToolId>('overview');
  const [pinned, setPinned] = useState<Exclude<ToolId, 'overview'>[]>(() => loadPinned());
  const [cmdOpen, setCmdOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light') return false;
      return true;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Storage unavailable
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(pinned));
    } catch {
      // Storage unavailable
    }
  }, [pinned]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setCmdOpen(false);
        setMobileNavOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const selectTab = useCallback((id: ToolId) => {
    setActiveTab(id);
    setCmdOpen(false);
    setMobileNavOpen(false);
  }, []);

  const togglePin = useCallback((id: Exclude<ToolId, 'overview'>) => {
    setPinned((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => !prev);
  }, []);

  const activeMeta = ALL_VIEWS.find((v) => v.id === activeTab) ?? ALL_VIEWS[0];

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="mb-4 flex items-center justify-between border-b border-[var(--v3-border)] px-2 pb-4 pt-1">
        <button
          type="button"
          onClick={() => selectTab('overview')}
          className="flex min-w-0 items-center gap-2.5 text-left"
        >
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[var(--v3-border)] bg-[#0b0f14]">
            <img
              src={V3_LOGO_SRC}
              alt="V3 Logo"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <div className="truncate text-base font-bold tracking-wide text-[var(--v3-text)]">
              V3
            </div>
            <div className="truncate text-[11px] text-[var(--v3-muted)]">
              Engineering Workbench
            </div>
          </div>
        </button>
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileNavOpen(false)}
          className="rounded-lg p-1.5 text-[var(--v3-muted)] hover:bg-[var(--v3-surface-2)] hover:text-[var(--v3-text)] md:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label="Workspace navigation" className="flex-1 overflow-y-auto space-y-5">
        <div>
          <div className="px-2.5 pb-1.5 text-[11px] font-semibold tracking-wider text-[var(--v3-muted)]">
            Workspace
          </div>
          <button
            type="button"
            onClick={() => selectTab('overview')}
            className={`flex w-full items-center rounded-lg border px-2.5 py-2 text-left text-sm transition-colors whitespace-nowrap ${
              activeTab === 'overview'
                ? 'v3-nav-active font-medium'
                : 'border-transparent text-[var(--v3-muted)] hover:bg-[var(--v3-surface-2)] hover:text-[var(--v3-text)]'
            }`}
          >
            Overview Hub
          </button>
        </div>

        {pinned.length > 0 && (
          <div>
            <div className="px-2.5 pb-1.5 text-[11px] font-semibold tracking-wider text-[var(--v3-muted)]">
              Pinned
            </div>
            <div className="space-y-0.5">
              {pinned.map((id) => {
                const tool = TOOLS.find((t) => t.id === id);
                if (!tool) return null;
                return (
                  <button
                    key={`pin-${id}`}
                    type="button"
                    onClick={() => selectTab(id)}
                    className={`flex w-full items-center rounded-lg border px-2.5 py-2 text-left text-sm transition-colors whitespace-nowrap ${
                      activeTab === id
                        ? 'v3-nav-active font-medium'
                        : 'border-transparent text-[var(--v3-muted)] hover:bg-[var(--v3-surface-2)] hover:text-[var(--v3-text)]'
                    }`}
                  >
                    <span className="truncate">{tool.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <div className="px-2.5 pb-1.5 text-[11px] font-semibold tracking-wider text-[var(--v3-muted)]">
            Micro-Tools
          </div>
          <div className="space-y-0.5">
            {TOOLS.map((tool) => {
              const isPinned = pinned.includes(tool.id);
              const isActive = activeTab === tool.id;
              return (
                <div
                  key={tool.id}
                  className={`flex items-center justify-between rounded-lg border transition-colors ${
                    isActive
                      ? 'v3-nav-active'
                      : 'border-transparent text-[var(--v3-muted)] hover:bg-[var(--v3-surface-2)] hover:text-[var(--v3-text)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => selectTab(tool.id)}
                    className={`min-w-0 flex-1 px-2.5 py-2 text-left text-sm whitespace-nowrap ${
                      isActive ? 'font-medium text-[var(--v3-text)]' : ''
                    }`}
                  >
                    <span className="block truncate">{tool.shortName}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePin(tool.id)}
                    aria-label={isPinned ? `Unpin ${tool.shortName}` : `Pin ${tool.shortName}`}
                    aria-pressed={isPinned}
                    className={`mr-1.5 rounded p-1 transition-colors ${
                      isPinned
                        ? 'text-[var(--v3-orange)]'
                        : 'text-[var(--v3-muted)]/50 hover:text-[var(--v3-orange)]'
                    }`}
                  >
                    <Star className="h-3.5 w-3.5" fill={isPinned ? 'currentColor' : 'none'} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </nav>

      <div className="mt-4 flex items-center gap-2 border-t border-[var(--v3-border)] pt-3">
        <button
          type="button"
          onClick={() => setCmdOpen(true)}
          title="Command Palette (Cmd/Ctrl+K)"
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--v3-border)] bg-[var(--v3-surface-2)] px-2.5 py-2 text-xs font-medium text-[var(--v3-text)] transition-colors hover:border-[var(--v3-cyan)] whitespace-nowrap shrink-0"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="font-mono">⌘K</span>
        </button>
        <button
          type="button"
          onClick={toggleTheme}
          title={isDark ? 'Switch to Light theme' : 'Switch to Dark theme'}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--v3-border)] bg-[var(--v3-surface-2)] px-2.5 py-2 text-xs font-medium text-[var(--v3-text)] transition-colors hover:border-[var(--v3-cyan)] whitespace-nowrap shrink-0"
        >
          {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          <span>{isDark ? 'Light' : 'Dark'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[var(--v3-bg)] text-[var(--v3-text)] md:flex-row">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[var(--v3-border)] bg-[var(--v3-surface)] px-4 py-2.5 md:hidden">
        <button
          type="button"
          onClick={() => selectTab('overview')}
          className="flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <img
            src={V3_LOGO_SRC}
            alt="V3 Logo"
            referrerPolicy="no-referrer"
            className="h-7 w-7 rounded-md border border-[var(--v3-border)] object-cover"
          />
          <span className="text-base font-bold tracking-wide text-[var(--v3-text)]">V3</span>
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            aria-label="Open command palette"
            className="rounded-lg border border-[var(--v3-border)] bg-[var(--v3-surface-2)] p-2 text-[var(--v3-text)]"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation menu"
            className="rounded-lg border border-[var(--v3-border)] bg-[var(--v3-surface-2)] p-2 text-[var(--v3-text)]"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 flex md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/55"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 border-r border-[var(--v3-border)] bg-[var(--v3-surface)] p-3.5">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-[var(--v3-border)] bg-[var(--v3-surface)] p-3.5 md:block">
        {renderSidebarContent()}
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-7 md:px-9 md:py-8">
        <div className="mx-auto max-w-[1140px]">
          {activeTab !== 'overview' && (
            <div className="mb-4 flex items-center gap-2 text-xs text-[var(--v3-muted)]">
              <button
                type="button"
                onClick={() => selectTab('overview')}
                className="transition-colors hover:text-[var(--v3-cyan)]"
              >
                V3
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-[var(--v3-text)]">{activeMeta.name}</span>
            </div>
          )}

          {activeTab === 'overview' && (
            <OverviewView
              onSelectTool={selectTab}
              onOpenCommand={() => setCmdOpen(true)}
            />
          )}
          {activeTab === 'json' && <JsonTool />}
          {activeTab === 'regex' && <RegexTool />}
          {activeTab === 'units' && <UnitTool />}
          {activeTab === 'base' && <BaseTool />}
          {activeTab === 'matrix' && <MatrixTool />}
        </div>
      </main>

      <CommandPalette
        open={cmdOpen}
        isDark={isDark}
        onClose={() => setCmdOpen(false)}
        onSelect={selectTab}
        onToggleTheme={toggleTheme}
      />
    </div>
  );
}
