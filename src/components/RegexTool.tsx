import { useMemo, useState, ReactNode } from 'react';

const FLAG_OPTIONS = [
  { flag: 'g', label: 'Global' },
  { flag: 'i', label: 'Ignore case' },
  { flag: 'm', label: 'Multiline' },
  { flag: 's', label: 'Dot all' },
];

interface MatchEntry {
  value: string;
  index: number;
  groups: string[];
}

export function RegexTool() {
  const [pattern, setPattern] = useState('\\b[A-Z][a-z]+\\b');
  const [flags, setFlags] = useState('g');
  const [text, setText] = useState(
    'V3 provides Fast, Offline developer tools for Engineers in Navi Mumbai and worldwide.'
  );

  const toggleFlag = (f: string) => {
    setFlags((prev) => (prev.includes(f) ? prev.replace(f, '') : prev + f));
  };

  const result = useMemo<{
    error: string | null;
    nodes: ReactNode[];
    matches: MatchEntry[];
  }>(() => {
    if (!pattern) {
      return { error: null, nodes: [text], matches: [] };
    }
    try {
      // Always validate user flags first
      new RegExp(pattern, flags);
      const uniqueFlags = Array.from(new Set((flags + 'g').split(''))).join('');
      const re = new RegExp(pattern, uniqueFlags);
      const isGlobal = flags.includes('g');

      const nodes: ReactNode[] = [];
      const matches: MatchEntry[] = [];
      let lastIndex = 0;
      let m: RegExpExecArray | null;
      let safety = 0;

      while ((m = re.exec(text)) !== null && safety < 2000) {
        safety++;
        const matchStr = m[0];
        if (matchStr === '') {
          re.lastIndex++;
          continue;
        }
        if (m.index > lastIndex) {
          nodes.push(text.slice(lastIndex, m.index));
        }
        nodes.push(
          <mark key={`${m.index}-${safety}`} className="v3-mark">
            {matchStr}
          </mark>
        );
        matches.push({
          value: matchStr,
          index: m.index,
          groups: m.slice(1).map((g) => g ?? ''),
        });
        lastIndex = m.index + matchStr.length;
        if (!isGlobal) break;
      }

      if (lastIndex < text.length) {
        nodes.push(text.slice(lastIndex));
      }

      return { error: null, nodes, matches };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid regular expression';
      return { error: msg, nodes: [text], matches: [] };
    }
  }, [pattern, flags, text]);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--v3-text)]">
          Regex Tester &amp; Highlighter
        </h1>
        <p className="mt-1 text-sm text-[var(--v3-muted)]">
          Test JavaScript regular expressions with live match highlighting and capture inspection.
        </p>
      </header>

      <div className="space-y-4 rounded-xl border border-[var(--v3-border)] bg-[var(--v3-surface)] p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <div className="min-w-0 flex-1">
            <label
              htmlFor="regex-pattern"
              className="mb-1.5 block text-xs font-medium text-[var(--v3-muted)]"
            >
              Pattern
            </label>
            <input
              id="regex-pattern"
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              spellCheck={false}
              className="font-mono w-full rounded-lg border border-[var(--v3-border)] bg-[var(--v3-bg)] px-3 py-2.5 text-sm text-[var(--v3-text)] outline-none transition-colors focus:border-[var(--v3-cyan)]"
            />
          </div>
          <div className="w-full md:w-28">
            <label
              htmlFor="regex-flags"
              className="mb-1.5 block text-xs font-medium text-[var(--v3-muted)]"
            >
              Flags
            </label>
            <input
              id="regex-flags"
              type="text"
              value={flags}
              onChange={(e) => setFlags(e.target.value)}
              spellCheck={false}
              className="font-mono w-full rounded-lg border border-[var(--v3-border)] bg-[var(--v3-bg)] px-3 py-2.5 text-sm text-[var(--v3-text)] outline-none transition-colors focus:border-[var(--v3-cyan)]"
            />
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-[var(--v3-surface-2)] p-1">
            {FLAG_OPTIONS.map(({ flag, label }) => {
              const active = flags.includes(flag);
              return (
                <button
                  key={flag}
                  type="button"
                  title={label}
                  onClick={() => toggleFlag(flag)}
                  className={`font-mono rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[var(--v3-cyan-strong)] text-white'
                      : 'text-[var(--v3-muted)] hover:text-[var(--v3-text)]'
                  }`}
                >
                  {flag}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="regex-text"
            className="mb-1.5 block text-xs font-medium text-[var(--v3-muted)]"
          >
            Test String
          </label>
          <textarea
            id="regex-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            className="font-mono min-h-[140px] w-full resize-y rounded-lg border border-[var(--v3-border)] bg-[var(--v3-bg)] p-3 text-sm leading-relaxed text-[var(--v3-text)] outline-none transition-colors focus:border-[var(--v3-cyan)]"
          />
        </div>

        <div>
          <div className="mb-1.5 text-xs font-medium text-[var(--v3-muted)]">
            Highlighted Matches
          </div>
          <div className="font-mono min-h-[110px] whitespace-pre-wrap break-words rounded-lg border border-[var(--v3-border)] bg-[var(--v3-bg)] p-3.5 text-sm leading-7 text-[var(--v3-text)]">
            {result.nodes.length ? result.nodes : <span className="text-[var(--v3-muted)]">Enter text to test your pattern.</span>}
          </div>
        </div>

        <div
          role="status"
          className="font-mono rounded-lg px-3 py-2 text-xs font-medium"
          style={{
            backgroundColor: result.error ? 'var(--v3-err-bg)' : 'var(--v3-ok-bg)',
            color: result.error ? 'var(--v3-err)' : 'var(--v3-ok)',
          }}
        >
          {result.error
            ? `Invalid Regex: ${result.error}`
            : `${result.matches.length} ${result.matches.length === 1 ? 'match' : 'matches'} found.`}
        </div>

        {!result.error && result.matches.length > 0 && (
          <div className="pt-2">
            <div className="mb-2 text-xs font-medium text-[var(--v3-muted)]">
              Match Details
            </div>
            <div className="max-h-56 overflow-y-auto border-t border-[var(--v3-border)]">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--v3-border)] text-[var(--v3-muted)]">
                    <th className="py-2 pr-3 font-medium">#</th>
                    <th className="py-2 pr-3 font-medium">Match</th>
                    <th className="py-2 pr-3 text-right font-medium">Index</th>
                    <th className="py-2 pl-3 font-medium">Groups</th>
                  </tr>
                </thead>
                <tbody className="font-mono divide-y divide-[var(--v3-border)]/70">
                  {result.matches.slice(0, 50).map((entry, idx) => (
                    <tr key={`${entry.index}-${idx}`} className="hover:bg-[var(--v3-surface-2)]/50">
                      <td className="py-2 pr-3 text-[var(--v3-muted)]">{idx + 1}</td>
                      <td className="py-2 pr-3 font-medium text-[var(--v3-cyan)]">{entry.value}</td>
                      <td className="py-2 pr-3 text-right text-[var(--v3-muted)]">{entry.index}</td>
                      <td className="py-2 pl-3 text-[var(--v3-text)]">
                        {entry.groups.length > 0 ? entry.groups.join(', ') : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
