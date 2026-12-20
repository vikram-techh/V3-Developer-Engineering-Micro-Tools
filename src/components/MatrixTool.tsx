import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

type Matrix = number[][];
type MatrixOp = 'det' | 'trace' | 'trans' | 'inv' | 'add' | 'mul';

function makeDefaultMatrix(n: 2 | 3, isA: boolean): Matrix {
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => {
      if (isA) return r === c ? 2 : (r + c) % 2;
      return r === c ? 1 : 0;
    })
  );
}

function fmtMat(m: Matrix): string {
  return m
    .map(
      (row) =>
        '[ ' +
        row.map((v) => String(Number(v.toFixed(4))).padStart(8)).join(' ') +
        ' ]'
    )
    .join('\n');
}

function det(m: Matrix): number {
  if (m.length === 2) {
    return m[0][0] * m[1][1] - m[0][1] * m[1][0];
  }
  return (
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
  );
}

function inv(m: Matrix): Matrix | null {
  const d = det(m);
  if (Math.abs(d) < 1e-12) return null;
  if (m.length === 2) {
    return [
      [m[1][1] / d, -m[0][1] / d],
      [-m[1][0] / d, m[0][0] / d],
    ];
  }
  const cof = (r: number, c: number) => {
    const sub = m
      .filter((_, i) => i !== r)
      .map((row) => row.filter((_, j) => j !== c));
    return ((r + c) % 2 ? -1 : 1) * (sub[0][0] * sub[1][1] - sub[0][1] * sub[1][0]);
  };
  return Array.from({ length: 3 }, (_, r) =>
    Array.from({ length: 3 }, (_, c) => cof(c, r) / d)
  );
}

export function MatrixTool() {
  const [size, setSize] = useState<2 | 3>(3);
  const [matA, setMatA] = useState<Matrix>(() => makeDefaultMatrix(3, true));
  const [matB, setMatB] = useState<Matrix>(() => makeDefaultMatrix(3, false));
  const [result, setResult] = useState('Click an operation above to compute.');
  const [copied, setCopied] = useState(false);

  const handleSizeChange = (next: 2 | 3) => {
    setSize(next);
    setMatA(makeDefaultMatrix(next, true));
    setMatB(makeDefaultMatrix(next, false));
    setResult('Click an operation above to compute.');
  };

  const updateCell = (which: 'A' | 'B', r: number, c: number, raw: string) => {
    const num = parseFloat(raw);
    const value = Number.isNaN(num) ? 0 : num;
    const setter = which === 'A' ? setMatA : setMatB;
    setter((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? value : v)) : row))
    );
  };

  const solve = (op: MatrixOp) => {
    if (op === 'det') {
      setResult(`det(A) = ${Number(det(matA).toFixed(6))}`);
    } else if (op === 'trace') {
      const tr = matA.reduce((sum, row, i) => sum + row[i], 0);
      setResult(`trace(A) = ${Number(tr.toFixed(6))}`);
    } else if (op === 'trans') {
      const transposed = matA[0].map((_, c) => matA.map((row) => row[c]));
      setResult(fmtMat(transposed));
    } else if (op === 'inv') {
      const inverse = inv(matA);
      setResult(
        inverse
          ? fmtMat(inverse)
          : 'Matrix A is singular (determinant = 0) and not invertible.'
      );
    } else if (op === 'add') {
      setResult(fmtMat(matA.map((row, i) => row.map((v, j) => v + matB[i][j]))));
    } else if (op === 'mul') {
      setResult(
        fmtMat(
          matA.map((row) =>
            matB[0].map((_, j) => row.reduce((sum, v, k) => sum + v * matB[k][j], 0))
          )
        )
      );
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked silently
    }
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--v3-text)]">Matrix Solver</h1>
        <p className="mt-1 text-sm text-[var(--v3-muted)]">
          Instant determinant, trace, transpose, inverse, addition, and multiplication for 2×2 or 3×3 matrices.
        </p>
      </header>

      <div className="space-y-5 rounded-xl border border-[var(--v3-border)] bg-[var(--v3-surface)] p-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Matrix size"
            value={size}
            onChange={(e) => handleSizeChange(Number(e.target.value) === 2 ? 2 : 3)}
            className="w-28 rounded-lg border border-[var(--v3-border)] bg-[var(--v3-bg)] px-3 py-2 text-sm text-[var(--v3-text)] outline-none transition-colors focus:border-[var(--v3-cyan)]"
          >
            <option value={2}>2 × 2</option>
            <option value={3}>3 × 3</option>
          </select>

          <button
            type="button"
            onClick={() => solve('det')}
            className="rounded-lg bg-[var(--v3-cyan-strong)] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--v3-cyan)] hover:text-[#081018] whitespace-nowrap shrink-0"
          >
            det(A)
          </button>
          <button
            type="button"
            onClick={() => solve('trace')}
            className="rounded-lg border border-[var(--v3-border)] bg-[var(--v3-surface-2)] px-3.5 py-2 text-xs font-medium text-[var(--v3-text)] transition-colors hover:border-[var(--v3-cyan)] whitespace-nowrap shrink-0"
          >
            trace(A)
          </button>
          <button
            type="button"
            onClick={() => solve('trans')}
            className="rounded-lg border border-[var(--v3-border)] bg-[var(--v3-surface-2)] px-3.5 py-2 text-xs font-medium text-[var(--v3-text)] transition-colors hover:border-[var(--v3-cyan)] whitespace-nowrap shrink-0"
          >
            transpose(A)
          </button>
          <button
            type="button"
            onClick={() => solve('inv')}
            className="rounded-lg border border-[var(--v3-border)] bg-[var(--v3-surface-2)] px-3.5 py-2 text-xs font-medium text-[var(--v3-text)] transition-colors hover:border-[var(--v3-cyan)] whitespace-nowrap shrink-0"
          >
            inverse(A)
          </button>
          <button
            type="button"
            onClick={() => solve('add')}
            className="rounded-lg bg-[var(--v3-orange-strong)] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--v3-orange)] whitespace-nowrap shrink-0"
          >
            A + B
          </button>
          <button
            type="button"
            onClick={() => solve('mul')}
            className="rounded-lg bg-[var(--v3-orange-strong)] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--v3-orange)] whitespace-nowrap shrink-0"
          >
            A × B
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--v3-muted)]">Matrix A</span>
              <button
                type="button"
                onClick={() => setMatA(makeDefaultMatrix(size, true))}
                className="text-xs text-[var(--v3-muted)] transition-colors hover:text-[var(--v3-cyan)]"
              >
                Reset
              </button>
            </div>
            <div
              className="inline-grid gap-2"
              style={{ gridTemplateColumns: `repeat(${size}, minmax(64px, 76px))` }}
            >
              {matA.map((row, r) =>
                row.map((val, c) => (
                  <input
                    key={`A-${r}-${c}`}
                    type="number"
                    aria-label={`Matrix A row ${r + 1} column ${c + 1}`}
                    value={val}
                    onChange={(e) => updateCell('A', r, c, e.target.value)}
                    className="font-mono w-full rounded-lg border border-[var(--v3-border)] bg-[var(--v3-bg)] px-2 py-2 text-center text-sm text-[var(--v3-text)] outline-none transition-colors focus:border-[var(--v3-cyan)]"
                  />
                ))
              )}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--v3-muted)]">Matrix B</span>
              <button
                type="button"
                onClick={() => setMatB(makeDefaultMatrix(size, false))}
                className="text-xs text-[var(--v3-muted)] transition-colors hover:text-[var(--v3-cyan)]"
              >
                Reset
              </button>
            </div>
            <div
              className="inline-grid gap-2"
              style={{ gridTemplateColumns: `repeat(${size}, minmax(64px, 76px))` }}
            >
              {matB.map((row, r) =>
                row.map((val, c) => (
                  <input
                    key={`B-${r}-${c}`}
                    type="number"
                    aria-label={`Matrix B row ${r + 1} column ${c + 1}`}
                    value={val}
                    onChange={(e) => updateCell('B', r, c, e.target.value)}
                    className="font-mono w-full rounded-lg border border-[var(--v3-border)] bg-[var(--v3-bg)] px-2 py-2 text-center text-sm text-[var(--v3-text)] outline-none transition-colors focus:border-[var(--v3-cyan)]"
                  />
                ))
              )}
            </div>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--v3-muted)]">Result</span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--v3-cyan)] transition-opacity hover:opacity-80"
            >
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="font-mono overflow-x-auto rounded-lg border border-[var(--v3-border)] bg-[var(--v3-bg)] p-4 text-sm leading-relaxed text-[var(--v3-text)]">
            {result}
          </pre>
        </div>
      </div>
    </div>
  );
}
