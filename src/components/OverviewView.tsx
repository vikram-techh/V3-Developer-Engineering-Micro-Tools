import { ArrowRight } from 'lucide-react';
import { TOOLS, ToolId, V3_LOGO_SRC } from '../types/tools';

interface OverviewViewProps {
  onSelectTool: (id: ToolId) => void;
  onOpenCommand: () => void;
}

export function OverviewView({ onSelectTool, onOpenCommand }: OverviewViewProps) {
  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl border border-[var(--v3-border)] bg-[var(--v3-surface)] p-6 md:p-8">
        <div className="v3-hero-glow pointer-events-none absolute inset-0" />
        <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="h-[76px] w-[76px] shrink-0 overflow-hidden rounded-2xl border border-[var(--v3-border)] bg-[#0b0f14] shadow-sm">
            <img
              src={V3_LOGO_SRC}
              alt="V3 Logo"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <h1 className="text-balance text-2xl font-bold tracking-tight text-[var(--v3-text)] md:text-3xl">
              <span className="v3-brand-gradient">V3</span> Developer &amp; Engineering Micro-Tools
            </h1>
            <p className="max-w-2xl text-[15px] leading-relaxed text-[var(--v3-muted)]">
              Zero-latency, client-side utilities built for engineers. Bookmark-ready, offline-capable, and privacy-first—nothing leaves your browser. Press{' '}
              <button
                type="button"
                onClick={onOpenCommand}
                className="font-mono text-[13px] font-semibold text-[var(--v3-cyan)] underline decoration-[var(--v3-cyan)]/40 underline-offset-4 transition-colors hover:decoration-[var(--v3-cyan)]"
              >
                Cmd/Ctrl+K
              </button>{' '}
              to jump anywhere.
            </p>
          </div>
        </div>
      </section>

      <section aria-label="Available micro-tools" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((tool) => (
          <button
            key={tool.id}
            type="button"
            onClick={() => onSelectTool(tool.id)}
            className="group flex flex-col justify-between rounded-xl border border-[var(--v3-border)] bg-[var(--v3-surface)] p-5 text-left transition-all duration-150 ease-out hover:-translate-y-0.5 hover:border-[var(--v3-cyan)]"
          >
            <div>
              <div
                className={`mb-2.5 flex items-center gap-2 text-xs font-semibold tracking-wide ${
                  tool.accent === 'orange' ? 'text-[var(--v3-orange)]' : 'text-[var(--v3-cyan)]'
                }`}
              >
                <span>{tool.category}</span>
                <span aria-hidden="true" className="text-[var(--v3-muted)]/60">
                  ·
                </span>
                <span className="font-normal text-[var(--v3-muted)]">Client-side</span>
              </div>
              <h2 className="mb-2 text-lg font-semibold text-[var(--v3-text)]">{tool.name}</h2>
              <p className="text-sm leading-relaxed text-[var(--v3-muted)]">{tool.description}</p>
            </div>
            <div className="mt-5 flex items-center gap-1.5 text-xs font-medium text-[var(--v3-muted)] transition-colors group-hover:text-[var(--v3-cyan)]">
              <span>Open tool</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
            </div>
          </button>
        ))}
      </section>
    </div>
  );
}
