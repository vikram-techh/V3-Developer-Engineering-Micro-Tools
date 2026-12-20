import { useState } from 'react';

const BASE_PATTERNS: Record<number, RegExp> = {
  10: /^[0-9]+$/,
  16: /^[0-9a-fA-F]+$/,
  2: /^[01]+$/,
  8: /^[0-7]+$/,
};

export function BaseTool() {
  const [value, setValue] = useState<number>(42 >>> 0);
  const [drafts, setDrafts] = useState({
    dec: '42',
    hex: '2A',
    bin: '101010',
    oct: '52',
  });
  const [error, setError] = useState<string | null>(null);

  const syncFromUint = (next: number) => {
    const unsigned = next >>> 0;
    setValue(unsigned);
    setDrafts({
      dec: unsigned.toString(10),
      hex: unsigned.toString(16).toUpperCase(),
      bin: unsigned.toString(2),
      oct: unsigned.toString(8),
    });
    setError(null);
  };

  const handleBaseInput = (radix: 10 | 16 | 2 | 8, key: keyof typeof drafts, raw: string) => {
    const clean = raw.trim();
    if (!clean) {
      setDrafts((prev) => ({ ...prev, [key]: '' }));
      setError(null);
      return;
    }
    if (!BASE_PATTERNS[radix].test(clean)) {
      setDrafts((prev) => ({ ...prev, [key]: raw }));
      setError(`Invalid base-${radix} character in "${clean}".`);
      return;
    }
    const parsed = parseInt(clean, radix);
    if (Number.isNaN(parsed)) {
      setError(`Could not parse base-${radix} value.`);
      return;
    }
    syncFromUint(parsed >>> 0);
  };

  const toggleBit = (index: number) => {
    syncFromUint((value ^ (1 << index)) >>> 0);
  };

  const bitIndices = Array.from({ length: 32 }, (_, i) => 31 - i);
  const signedInt32 = value | 0;

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--v3-text)]">
          Base &amp; Bitwise Converter
        </h1>
        <p className="mt-1 text-sm text-[var(--v3-muted)]">
          Convert between DEC, HEX, BIN, and OCT or click individual bits in the 32-bit register.
        </p>
      </header>

      <div className="space-y-5 rounded-xl border border-[var(--v3-border)] bg-[var(--v3-surface)] p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="base-dec"
              className="mb-1.5 block text-xs font-medium text-[var(--v3-muted)]"
            >
              Decimal (DEC)
            </label>
            <input
              id="base-dec"
              type="text"
              value={drafts.dec}
              onChange={(e) => handleBaseInput(10, 'dec', e.target.value)}
              spellCheck={false}
              className="font-mono w-full rounded-lg border border-[var(--v3-border)] bg-[var(--v3-bg)] px-3 py-2.5 text-sm text-[var(--v3-text)] outline-none transition-colors focus:border-[var(--v3-cyan)]"
            />
          </div>
          <div>
            <label
              htmlFor="base-hex"
              className="mb-1.5 block text-xs font-medium text-[var(--v3-muted)]"
            >
              Hexadecimal (HEX)
            </label>
            <input
              id="base-hex"
              type="text"
              value={drafts.hex}
              onChange={(e) => handleBaseInput(16, 'hex', e.target.value)}
              spellCheck={false}
              className="font-mono w-full rounded-lg border border-[var(--v3-border)] bg-[var(--v3-bg)] px-3 py-2.5 text-sm text-[var(--v3-text)] outline-none transition-colors focus:border-[var(--v3-cyan)]"
            />
          </div>
          <div>
            <label
              htmlFor="base-bin"
              className="mb-1.5 block text-xs font-medium text-[var(--v3-muted)]"
            >
              Binary (BIN)
            </label>
            <input
              id="base-bin"
              type="text"
              value={drafts.bin}
              onChange={(e) => handleBaseInput(2, 'bin', e.target.value)}
              spellCheck={false}
              className="font-mono w-full rounded-lg border border-[var(--v3-border)] bg-[var(--v3-bg)] px-3 py-2.5 text-sm text-[var(--v3-text)] outline-none transition-colors focus:border-[var(--v3-cyan)]"
            />
          </div>
          <div>
            <label
              htmlFor="base-oct"
              className="mb-1.5 block text-xs font-medium text-[var(--v3-muted)]"
            >
              Octal (OCT)
            </label>
            <input
              id="base-oct"
              type="text"
              value={drafts.oct}
              onChange={(e) => handleBaseInput(8, 'oct', e.target.value)}
              spellCheck={false}
              className="font-mono w-full rounded-lg border border-[var(--v3-border)] bg-[var(--v3-bg)] px-3 py-2.5 text-sm text-[var(--v3-text)] outline-none transition-colors focus:border-[var(--v3-cyan)]"
            />
          </div>
        </div>

        {error && (
          <div
            role="status"
            className="font-mono rounded-lg px-3 py-2 text-xs font-medium"
            style={{ backgroundColor: 'var(--v3-err-bg)', color: 'var(--v3-err)' }}
          >
            {error}
          </div>
        )}

        <div className="border-t border-[var(--v3-border)] pt-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-medium text-[var(--v3-muted)]">
              Interactive 32-Bit Register (MSB 31 → LSB 0)
              <span className="ml-2 font-mono text-[var(--v3-text)]">
                · Signed Int32: {signedInt32}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => syncFromUint((value << 1) >>> 0)}
                className="font-mono rounded-md border border-[var(--v3-border)] bg-[var(--v3-surface-2)] px-2.5 py-1.5 text-xs font-medium text-[var(--v3-text)] transition-colors hover:border-[var(--v3-cyan)] whitespace-nowrap shrink-0"
              >
                &lt;&lt; 1
              </button>
              <button
                type="button"
                onClick={() => syncFromUint(value >>> 1)}
                className="font-mono rounded-md border border-[var(--v3-border)] bg-[var(--v3-surface-2)] px-2.5 py-1.5 text-xs font-medium text-[var(--v3-text)] transition-colors hover:border-[var(--v3-cyan)] whitespace-nowrap shrink-0"
              >
                &gt;&gt; 1
              </button>
              <button
                type="button"
                onClick={() => syncFromUint((~value) >>> 0)}
                className="font-mono rounded-md border border-[var(--v3-border)] bg-[var(--v3-surface-2)] px-2.5 py-1.5 text-xs font-medium text-[var(--v3-text)] transition-colors hover:border-[var(--v3-orange)] whitespace-nowrap shrink-0"
              >
                NOT (~)
              </button>
              <button
                type="button"
                onClick={() => syncFromUint(0)}
                className="rounded-md border border-[var(--v3-border)] bg-[var(--v3-surface-2)] px-2.5 py-1.5 text-xs font-medium text-[var(--v3-muted)] transition-colors hover:border-[var(--v3-err)] hover:text-[var(--v3-err)] whitespace-nowrap shrink-0"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
            {bitIndices.map((idx) => {
              const isOn = ((value >>> idx) & 1) === 1;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleBit(idx)}
                  aria-label={`Bit ${idx}: ${isOn ? '1' : '0'}`}
                  aria-pressed={isOn}
                  className={`font-mono flex flex-col items-center justify-center rounded-md border py-2 transition-colors ${
                    isOn
                      ? 'border-[var(--v3-cyan)] bg-[var(--v3-cyan)]/15 text-[var(--v3-cyan)]'
                      : 'border-[var(--v3-border)] bg-[var(--v3-bg)] text-[var(--v3-muted)] hover:border-[var(--v3-cyan)]/50 hover:text-[var(--v3-text)]'
                  }`}
                >
                  <span className="text-[10px] opacity-75">{idx}</span>
                  <span className="text-sm font-semibold">{isOn ? '1' : '0'}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
