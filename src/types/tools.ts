export type ToolId = 'overview' | 'json' | 'regex' | 'units' | 'base' | 'matrix';

export interface ToolMeta {
  id: Exclude<ToolId, 'overview'>;
  name: string;
  shortName: string;
  category: string;
  accent: 'cyan' | 'orange';
  description: string;
}

export const V3_LOGO_SRC = '/assets/aistudio/Gemini_Generated_Image_a4a168b0c2dcc0de_42aeaee1.png';

export const TOOLS: ToolMeta[] = [
  {
    id: 'json',
    name: 'JSON Formatter & Validator',
    shortName: 'JSON Formatter',
    category: 'Data',
    accent: 'cyan',
    description: 'Prettify, minify, sort keys, validate syntax with exact error details, and copy clean JSON instantly.',
  },
  {
    id: 'regex',
    name: 'Regex Tester & Highlighter',
    shortName: 'Regex Tester',
    category: 'Text',
    accent: 'orange',
    description: 'Real-time regular expression matching, flag toggles (g, i, m, s), and highlighted capture preview.',
  },
  {
    id: 'units',
    name: 'Unit Converter',
    shortName: 'Unit Converter',
    category: 'Physics',
    accent: 'cyan',
    description: 'Convert Length, Mass, Temperature, Data Size, Speed, Pressure, and Energy with high precision.',
  },
  {
    id: 'base',
    name: 'Base & Bitwise Converter',
    shortName: 'Base & Bitwise',
    category: 'Low-Level',
    accent: 'orange',
    description: 'Live sync across DEC, HEX, BIN, and OCT with an interactive 32-bit clickable register.',
  },
  {
    id: 'matrix',
    name: 'Matrix Solver',
    shortName: 'Matrix Solver',
    category: 'Linear Algebra',
    accent: 'cyan',
    description: 'Compute 2×2 and 3×3 determinant, trace, transpose, inverse, A+B, and A×B multiplication.',
  },
];

export const ALL_VIEWS: { id: ToolId; name: string; category: string }[] = [
  { id: 'overview', name: 'Overview Hub', category: 'Workspace' },
  ...TOOLS.map((t) => ({ id: t.id, name: t.name, category: t.category })),
];
