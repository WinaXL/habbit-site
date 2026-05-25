import React, { useMemo } from 'react';

interface PixelTreeProps {
  ratio: number;    // 0..1 — today's completion ratio
  streak: number;
}

type PixelColor = 'empty' | 'trunk' | 'leaf-dim' | 'leaf-mid' | 'leaf-bright' | 'leaf-glow' | 'root' | 'ground';

interface Pixel {
  color: PixelColor;
}

// 11 cols × 18 rows pixel art "cyber tree" definition
// Each character: ' '=empty, 'T'=trunk, 'L'=leaf-dim, 'M'=leaf-mid, 'B'=bright, 'G'=glow, 'R'=root, 'D'=ground
const TREE_STAGES = [
  // Stage 0: Sprout (0%)
  [
    '           ',
    '           ',
    '           ',
    '           ',
    '           ',
    '           ',
    '           ',
    '           ',
    '           ',
    '           ',
    '           ',
    '           ',
    '           ',
    '     T     ',
    '     T     ',
    '    TTT    ',
    '   DDDDD   ',
    ' DDDDDDDDD ',
  ],
  // Stage 1: Seedling (25%)
  [
    '           ',
    '           ',
    '           ',
    '           ',
    '           ',
    '           ',
    '           ',
    '           ',
    '           ',
    '    LLL    ',
    '   LLLLL   ',
    '    LTL    ',
    '     T     ',
    '     T     ',
    '    TTT    ',
    '   TTTTT   ',
    '   DDDDD   ',
    ' DDDDDDDDD ',
  ],
  // Stage 2: Sapling (50%)
  [
    '           ',
    '           ',
    '           ',
    '           ',
    '    MMM    ',
    '   MMMMM   ',
    '  MMMMMMM  ',
    '   MMTMM   ',
    '    MTM    ',
    '    MTM    ',
    '   MMTMM   ',
    '  MMMTMMM  ',
    '    TTT    ',
    '     T     ',
    '    TTT    ',
    '   TTTTT   ',
    '   DDDDD   ',
    ' DDDDDDDDD ',
  ],
  // Stage 3: Tree (75%)
  [
    '           ',
    '   BBBBB   ',
    '  BBBBBBB  ',
    ' BBBBBBBBB ',
    '  BBBBBBB  ',
    '   BBTBB   ',
    '    BTB    ',
    '   BBTBB   ',
    '  BBBTBBB  ',
    ' BBBBTBBBB ',
    '  BBBBBBB  ',
    '    BTB    ',
    '    TTT    ',
    '     T     ',
    '    TTT    ',
    '   TTTTT   ',
    '   DDDDD   ',
    ' DDDDDDDDD ',
  ],
  // Stage 4: Glowing Cyber Tree (100%)
  [
    '    GGG    ',
    '  GGGGGGG  ',
    ' GGGGGGGGG ',
    'GGGGGGGGGGG',
    ' GGGGGGGGG ',
    '  GGGGGGG  ',
    '   GGTGG   ',
    '    GTG    ',
    '   GGTGG   ',
    '  GGGTGGG  ',
    ' GGGGTGGGG ',
    '  GGGGGGG  ',
    '    GTG    ',
    '    TTT    ',
    '     T     ',
    '    TTT    ',
    '   DDDDD   ',
    ' DDDDDDDDD ',
  ],
];

const COLOR_MAP: Record<PixelColor, string> = {
  empty: 'transparent',
  trunk: '#7c5a2a',
  root: '#5a3e1b',
  ground: '#1a2a1a',
  'leaf-dim': '#1a3a1a',
  'leaf-mid': '#2d7a3a',
  'leaf-bright': '#39c96a',
  'leaf-glow': '#39ff8a',
};

const GLOW_MAP: Record<PixelColor, string> = {
  empty: 'none',
  trunk: 'none',
  root: 'none',
  ground: 'none',
  'leaf-dim': 'none',
  'leaf-mid': 'none',
  'leaf-bright': '0 0 4px #39c96a',
  'leaf-glow': '0 0 8px #39ff8a, 0 0 16px rgba(57,255,138,0.5)',
};

function charToPixelColor(c: string): PixelColor {
  switch (c) {
    case 'T': return 'trunk';
    case 'R': return 'root';
    case 'D': return 'ground';
    case 'L': return 'leaf-dim';
    case 'M': return 'leaf-mid';
    case 'B': return 'leaf-bright';
    case 'G': return 'leaf-glow';
    default: return 'empty';
  }
}

export const PixelTree: React.FC<PixelTreeProps> = ({ ratio, streak }) => {
  const stageIndex = useMemo(() => {
    if (ratio >= 1) return 4;
    if (ratio >= 0.75) return 3;
    if (ratio >= 0.5) return 2;
    if (ratio >= 0.25) return 1;
    return 0;
  }, [ratio]);

  const grid: Pixel[][] = useMemo(() => {
    return TREE_STAGES[stageIndex].map(row =>
      row.split('').map(c => ({ color: charToPixelColor(c) }))
    );
  }, [stageIndex]);

  const stageLabels = ['Dormant', 'Sprouting', 'Growing', 'Thriving', 'Radiant'];
  const stageColors = ['#475569', '#22c55e', '#38bdf8', '#a78bfa', '#39ff8a'];

  const percentDone = Math.round(ratio * 100);

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Pixel grid */}
      <div
        className="relative"
        style={{ imageRendering: 'pixelated' }}
      >
        <div
          className="grid"
          style={{
            gridTemplateColumns: 'repeat(11, 14px)',
            gridTemplateRows: 'repeat(18, 14px)',
            gap: '1px',
          }}
        >
          {grid.map((row, rowIdx) =>
            row.map((pixel, colIdx) => (
              <div
                key={`${rowIdx}-${colIdx}`}
                style={{
                  width: 14,
                  height: 14,
                  backgroundColor: COLOR_MAP[pixel.color],
                  boxShadow: GLOW_MAP[pixel.color],
                  borderRadius: pixel.color === 'leaf-glow' ? '2px' : '1px',
                  transition: 'all 0.6s ease',
                }}
              />
            ))
          )}
        </div>

        {/* Ambient glow behind the tree for stage 4 */}
        {stageIndex === 4 && (
          <div
            className="absolute inset-0 pointer-events-none animate-pulse-glow"
            style={{
              background: 'radial-gradient(ellipse at center, rgba(57,255,138,0.12) 0%, transparent 70%)',
            }}
          />
        )}
      </div>

      {/* Stage label */}
      <div className="flex flex-col items-center gap-1">
        <span
          className="text-xs font-bold tracking-widest uppercase"
          style={{
            color: stageColors[stageIndex],
            textShadow: stageIndex >= 3 ? `0 0 8px ${stageColors[stageIndex]}` : 'none',
            transition: 'all 0.6s ease',
          }}
        >
          {stageLabels[stageIndex]}
        </span>
        <span className="text-slate-500 text-xs">{percentDone}% today</span>
      </div>

      {/* Streak multiplier */}
      <div
        className="flex items-center gap-2 px-3 py-1.5 rounded-full"
        style={{
          background: streak > 0 ? 'rgba(251,146,60,0.1)' : 'rgba(71,85,105,0.2)',
          border: `1px solid ${streak > 0 ? 'rgba(251,146,60,0.3)' : 'rgba(71,85,105,0.3)'}`,
          transition: 'all 0.4s ease',
        }}
      >
        <span
          className="text-base"
          style={{
            filter: streak >= 3 ? 'drop-shadow(0 0 4px #fb923c)' : streak > 0 ? 'none' : 'grayscale(1)',
            transition: 'filter 0.4s ease',
          }}
        >
          🔥
        </span>
        <span
          className="text-sm font-semibold"
          style={{ color: streak > 0 ? '#fb923c' : '#475569' }}
        >
          {streak > 0 ? `${streak}× Streak` : 'No streak yet'}
        </span>
      </div>
    </div>
  );
};
