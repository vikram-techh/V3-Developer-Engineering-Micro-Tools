import { useState, useCallback, useEffect } from 'react';
import { Check, Copy, Trash2 } from 'lucide-react';

const DEFAULT_JSON =
  '{"service":"v3","version":3,"tools":["json","regex","units","base","matrix"],"offline":true}';

function sortObjectKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortObjectKeys);
  }
  if (value !== null && typeof value === 'object') {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      sorted[key] = sortObjectKeys((value as Record<string, unknown>)[key]);
    }
    return sorted;
  }
  return value;
}

export function JsonTool() {
  const [input, setInput] = useState(DEFAULT_JSON);
  const [output, setOutput] = useState('');
  const [status, setStatus] = useState<{ ok: boolean; message: string }>({
    ok: true,
    message: 'Ready.',
  });
  const [copied, setCopied] = useState(false);

  const runFormat = useCallback(
    (spaces: number, sortKeys = false, source?: string) => {
      const text = source ?? input;
      if (!text.trim()) {
        setOutput('');
        setStatus({ ok: true, message: 'Input is empty.' });
        return;
      }
      try {
        const parsed = JSON.parse(text);
        const target = sortKeys ? sortObjectKeys(parsed) : parsed;
        const formatted = JSON.stringify(target, null, spaces);
        setOutput(formatted);
        const bytes = new Blob([formatted]).size;
        const topKeys =
          target && typeof target === 'object' && !Array.isArray(target)
            ? Object.keys(target).length
            : null;
        const meta = topKeys !== null ? ` · ${topKeys} top-level ${topKeys === 1 ? 'key' : 'keys'}` : '';
        setStatus({
          ok: true,
          message: `Valid JSON (${bytes.toLocaleString()} bytes${meta})`,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unknown error';
        setStatus({ ok: false, message: `Syntax Error: ${msg}` });
      }
    },
    [input]
  );

  useEffect(() => {
    runFormat(2, false, DEFAULT_JSON);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setStatus({ ok: false, message: 'Clipboard access was blocked by the browser.' });
    }
  };

  const handleClear = () => {
    setInput('');
    setOutput('');
    setStatus({ ok: true, message: 'Cleared.' });
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--v3-text)]">
          JSON Formatter &amp; Validator
        </h1>
        <p className="mt-1 text-sm text-[var(--v3-muted)]">
          Format, minify, validate, and sort JSON keys locally in your browser.
        </p>
      </header>

      <div className="rounded-xl border border-[var(--v3-border)] bg-[var(--v3-surface)] p-5">
        <div className="mb-4 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => runFormat(2)}
            className="rounded-lg bg-[var(--v3-cyan-strong)] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--v3-cyan)] hover:text-[#081018] whitespace-nowrap shrink-0"
          >
            Prettify (2 spaces)
          </button>
          <button
            type="button"
            onClick={() => runFormat(4)}
            className="rounded-lg border border-[var(--v3-border)] bg-[var(--v3-surface-2)] px-3.5 py-2 text-xs font-medium text-[var(--v3-text)] transition-colors hover:border-[var(--v3-cyan)] whitespace-nowrap shrink-0"
          >
            Prettify (4 spaces)
          </button>
          <button
            type="button"
            onClick={() => runFormat(0)}
            className="rounded-lg border border-[var(--v3-border)] bg-[var(--v3-surface-2)] px-3.5 py-2 text-xs font-medium text-[var(--v3-text)] transition-colors hover:border-[var(--v3-cyan)] whitespace-nowrap shrink-0"
          >
            Minify
          </button>
          <button
            type="button"
            onClick={() => runFormat(2, true)}
            className="rounded-lg border border-[var(--v3-border)] bg-[var(--v3-surface-2)] px-3.5 py-2 text-xs font-medium text-[var(--v3-text)] transition-colors hover:border-[var(--v3-cyan)] whitespace-nowrap shrink-0"
          >
            Sort Keys
          </button>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--v3-border)] bg-[var(--v3-surface-2)] px-3 py-2 text-xs font-medium text-[var(--v3-muted)] transition-colors hover:border-[var(--v3-err)] hover:text-[var(--v3-err)] whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!output}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--v3-orange-strong)] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--v3-orange)] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Output'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex flex-col">
            <label
              htmlFor="json-input"
              className="mb-1.5 text-xs font-medium text-[var(--v3-muted)]"
            >
              Input JSON
            </label>
            <textarea
              id="json-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              placeholder='{"service":"v3","ok":true,"latency_ms":4}'
              className="font-mono min-h-[280px] w-full resize-y rounded-lg border border-[var(--v3-border)] bg-[var(--v3-bg)] p-3 text-sm leading-relaxed text-[var(--v3-text)] outline-none transition-colors focus:border-[var(--v3-cyan)]"
            />
          </div>
          <div className="flex flex-col">
            <label
              htmlFor="json-output"
              className="mb-1.5 text-xs font-medium text-[var(--v3-muted)]"
            >
              Output
            </label>
            <textarea
              id="json-output"
              value={output}
              readOnly
              spellCheck={false}
              placeholder="Formatted output will appear here..."
              className="font-mono min-h-[280px] w-full resize-y rounded-lg border border-[var(--v3-border)] bg-[var(--v3-bg)] p-3 text-sm leading-relaxed text-[var(--v3-text)] outline-none"
            />
          </div>
        </div>

        <div
          role="status"
          className="font-mono mt-3 rounded-lg px-3 py-2 text-xs font-medium"
          style={{
            backgroundColor: status.ok ? 'var(--v3-ok-bg)' : 'var(--v3-err-bg)',
            color: status.ok ? 'var(--v3-ok)' : 'var(--v3-err)',
          }}
        >
          {status.ok ? 'Valid · ' : 'Error · '}
          {status.message}
        </div>
      </div>
    </div>
  );
}
