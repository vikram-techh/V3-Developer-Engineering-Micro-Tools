import { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy } from 'lucide-react';

type UnitCategory = 'length' | 'mass' | 'temp' | 'data' | 'speed' | 'pressure' | 'energy';

const CATEGORY_LABELS: Record<UnitCategory, string> = {
  length: 'Length',
  mass: 'Mass',
  temp: 'Temperature',
  data: 'Data Size',
  speed: 'Speed',
  pressure: 'Pressure',
  energy: 'Energy',
};

const LINEAR_UNITS: Record<Exclude<UnitCategory, 'temp'>, Record<string, { label: string; factor: number }>> = {
  length: {
    m: { label: 'Meters (m)', factor: 1 },
    km: { label: 'Kilometers (km)', factor: 1000 },
    cm: { label: 'Centimeters (cm)', factor: 0.01 },
    mm: { label: 'Millimeters (mm)', factor: 0.001 },
    in: { label: 'Inches (in)', factor: 0.0254 },
    ft: { label: 'Feet (ft)', factor: 0.3048 },
    mi: { label: 'Miles (mi)', factor: 1609.344 },
  },
  mass: {
    kg: { label: 'Kilograms (kg)', factor: 1 },
    g: { label: 'Grams (g)', factor: 0.001 },
    mg: { label: 'Milligrams (mg)', factor: 0.000001 },
    t: { label: 'Metric Tons (t)', factor: 1000 },
    lb: { label: 'Pounds (lb)', factor: 0.45359237 },
    oz: { label: 'Ounces (oz)', factor: 0.028349523125 },
  },
  data: {
    B: { label: 'Bytes (B)', factor: 1 },
    KB: { label: 'Kilobytes (KB)', factor: 1024 },
    MB: { label: 'Megabytes (MB)', factor: 1024 ** 2 },
    GB: { label: 'Gigabytes (GB)', factor: 1024 ** 3 },
    TB: { label: 'Terabytes (TB)', factor: 1024 ** 4 },
  },
  speed: {
    'm/s': { label: 'Meters/sec (m/s)', factor: 1 },
    'km/h': { label: 'Kilometers/hr (km/h)', factor: 1 / 3.6 },
    mph: { label: 'Miles/hr (mph)', factor: 0.44704 },
    knot: { label: 'Knots (kt)', factor: 0.514444 },
  },
  pressure: {
    Pa: { label: 'Pascals (Pa)', factor: 1 },
    kPa: { label: 'Kilopascals (kPa)', factor: 1000 },
    bar: { label: 'Bar (bar)', factor: 100000 },
    atm: { label: 'Atmosphere (atm)', factor: 101325 },
    psi: { label: 'PSI (lb/in²)', factor: 6894.757293168 },
  },
  energy: {
    J: { label: 'Joules (J)', factor: 1 },
    kJ: { label: 'Kilojoules (kJ)', factor: 1000 },
    cal: { label: 'Calories (cal)', factor: 4.184 },
    kcal: { label: 'Kilocalories (kcal)', factor: 4184 },
    Wh: { label: 'Watt-hours (Wh)', factor: 3600 },
    kWh: { label: 'Kilowatt-hours (kWh)', factor: 3600000 },
  },
};

const TEMP_UNITS: Record<string, string> = {
  C: 'Celsius (°C)',
  F: 'Fahrenheit (°F)',
  K: 'Kelvin (K)',
};

function getUnitOptions(cat: UnitCategory): { code: string; label: string }[] {
  if (cat === 'temp') {
    return Object.entries(TEMP_UNITS).map(([code, label]) => ({ code, label }));
  }
  return Object.entries(LINEAR_UNITS[cat]).map(([code, def]) => ({ code, label: def.label }));
}

export function UnitTool() {
  const [category, setCategory] = useState<UnitCategory>('length');
  const [valueStr, setValueStr] = useState('1');
  const [fromUnit, setFromUnit] = useState('m');
  const [toUnit, setToUnit] = useState('km');
  const [copied, setCopied] = useState(false);

  const unitOptions = useMemo(() => getUnitOptions(category), [category]);

  const handleCategoryChange = (next: UnitCategory) => {
    setCategory(next);
    const opts = getUnitOptions(next);
    setFromUnit(opts[0].code);
    setToUnit(opts[1]?.code ?? opts[0].code);
  };

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const converted = useMemo(() => {
    const val = parseFloat(valueStr);
    if (Number.isNaN(val)) return '';
    let res: number;
    if (category === 'temp') {
      const celsius =
        fromUnit === 'C' ? val : fromUnit === 'F' ? ((val - 32) * 5) / 9 : val - 273.15;
      res = toUnit === 'C' ? celsius : toUnit === 'F' ? (celsius * 9) / 5 + 32 : celsius + 273.15;
    } else {
      const table = LINEAR_UNITS[category];
      res = (val * table[fromUnit].factor) / table[toUnit].factor;
    }
    if (!Number.isFinite(res)) return '';
    return String(Number(res.toPrecision(8)));
  }, [category, valueStr, fromUnit, toUnit]);

  const handleCopy = async () => {
    if (!converted) return;
    try {
      await navigator.clipboard.writeText(converted);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked silently
    }
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--v3-text)]">Unit Converter</h1>
        <p className="mt-1 text-sm text-[var(--v3-muted)]">
          High-precision engineering unit conversions across common physical domains.
        </p>
      </header>

      <div className="space-y-5 rounded-xl border border-[var(--v3-border)] bg-[var(--v3-surface)] p-5">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[var(--v3-surface-2)] p-1">
          {(Object.keys(CATEGORY_LABELS) as UnitCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-[var(--v3-surface)] text-[var(--v3-cyan)] shadow-xs'
                  : 'text-[var(--v3-muted)] hover:text-[var(--v3-text)]'
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[1fr_auto_1fr]">
          <div className="space-y-2">
            <label
              htmlFor="unit-input"
              className="block text-xs font-medium text-[var(--v3-muted)]"
            >
              From
            </label>
            <input
              id="unit-input"
              type="number"
              value={valueStr}
              onChange={(e) => setValueStr(e.target.value)}
              className="font-mono w-full rounded-lg border border-[var(--v3-border)] bg-[var(--v3-bg)] px-3 py-2.5 text-sm text-[var(--v3-text)] outline-none transition-colors focus:border-[var(--v3-cyan)]"
            />
            <select
              aria-label="Source unit"
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="w-full rounded-lg border border-[var(--v3-border)] bg-[var(--v3-bg)] px-3 py-2.5 text-sm text-[var(--v3-text)] outline-none transition-colors focus:border-[var(--v3-cyan)]"
            >
              {unitOptions.map((u) => (
                <option key={u.code} value={u.code}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleSwap}
            title="Swap units"
            aria-label="Swap units"
            className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--v3-border)] bg-[var(--v3-surface-2)] text-[var(--v3-text)] transition-colors hover:border-[var(--v3-cyan)] hover:text-[var(--v3-cyan)] md:mb-0.5"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="unit-output"
                className="text-xs font-medium text-[var(--v3-muted)]"
              >
                To
              </label>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!converted}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--v3-cyan)] transition-opacity hover:opacity-80 disabled:opacity-40"
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <input
              id="unit-output"
              type="text"
              readOnly
              value={converted}
              className="font-mono w-full rounded-lg border border-[var(--v3-border)] bg-[var(--v3-bg)] px-3 py-2.5 text-sm font-semibold text-[var(--v3-text)] outline-none"
            />
            <select
              aria-label="Target unit"
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className="w-full rounded-lg border border-[var(--v3-border)] bg-[var(--v3-bg)] px-3 py-2.5 text-sm text-[var(--v3-text)] outline-none transition-colors focus:border-[var(--v3-cyan)]"
            >
              {unitOptions.map((u) => (
                <option key={u.code} value={u.code}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {converted && (
          <div className="font-mono border-t border-[var(--v3-border)] pt-4 text-sm text-[var(--v3-muted)]">
            <span className="text-[var(--v3-text)]">{valueStr || '0'}</span> {fromUnit}{' '}
            <span className="mx-1">=</span>{' '}
            <span className="font-semibold text-[var(--v3-cyan)]">{converted}</span> {toUnit}
          </div>
        )}
      </div>
    </div>
  );
}
