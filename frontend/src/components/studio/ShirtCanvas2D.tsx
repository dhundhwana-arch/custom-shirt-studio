import React from 'react';
import { ShirtDesignConfig } from '../../types/shirt';

interface Props {
  design: ShirtDesignConfig;
}

const BUTTON_COLORS: Record<ShirtDesignConfig['buttons'], string> = {
  'Pearl White': '#FFFFFF',
  'Smoke Grey': '#6B7280',
  'Horn Brown': '#6F4E37',
  Navy: '#1E3A5F',
};

const THREAD_COLORS: Record<ShirtDesignConfig['thread'], string> = {
  Matching: '#94A3B8',
  'Navy Contrast': '#1E3A5F',
  'Brass Contrast': '#9A5B2F',
};

export const ShirtCanvas2D: React.FC<Props> = ({ design }) => {
  const fill = design.color || '#F8F9FA';
  const stroke = '#1E293B';
  const btnColor = BUTTON_COLORS[design.buttons];
  const threadColor = THREAD_COLORS[design.thread];
  const waistInset = design.fit === 'Slim' ? 18 : design.fit === 'Relaxed' ? 4 : 11;
  const isHalf = design.sleeves === 'Half Sleeve';

  return (
    <div className="w-full flex items-center justify-center bg-white border border-slate-200 rounded-lg p-4">
      <svg viewBox="0 0 360 400" className="w-full max-w-sm h-auto" role="img" aria-label="2D Custom Shirt Preview">
        {/* Left Sleeve */}
        {isHalf ? (
          <path d="M98 92 L48 168 L84 188 L106 146 Z" fill={fill} stroke={stroke} strokeWidth="2" />
        ) : (
          <path d="M98 92 L34 294 L66 304 L106 146 Z" fill={fill} stroke={stroke} strokeWidth="2" />
        )}
        {/* Right Sleeve */}
        {isHalf ? (
          <path d="M262 92 L312 168 L276 188 L254 146 Z" fill={fill} stroke={stroke} strokeWidth="2" />
        ) : (
          <path d="M262 92 L326 294 L294 304 L254 146 Z" fill={fill} stroke={stroke} strokeWidth="2" />
        )}

        {/* Cuffs (only on full sleeves) */}
        {!isHalf && (
          <>
            <rect
              x="31"
              y="286"
              width="36"
              height={design.cuffs === 'French Cuff' ? 28 : 20}
              rx={design.cuffs === 'Rounded' ? 6 : 1}
              transform="rotate(15 49 296)"
              fill={fill}
              stroke={stroke}
              strokeWidth="2"
            />
            <rect
              x="293"
              y="286"
              width="36"
              height={design.cuffs === 'French Cuff' ? 28 : 20}
              rx={design.cuffs === 'Rounded' ? 6 : 1}
              transform="rotate(-15 311 296)"
              fill={fill}
              stroke={stroke}
              strokeWidth="2"
            />
          </>
        )}

        {/* Torso */}
        <path
          d={`M98 92 L144 68 L216 68 L262 92 L${254 - waistInset} 230 L260 356 Q180 374 100 356 L${106 + waistInset} 230 Z`}
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
        />

        {/* Placket */}
        <rect x="172" y="96" width="16" height="264" fill={fill} stroke={threadColor} strokeWidth="1.2" strokeDasharray="3 2" />

        {/* Collar */}
        {design.collar === 'Mandarin' ? (
          <path d="M144 68 Q180 86 216 68 L212 90 Q180 104 148 90 Z" fill={fill} stroke={stroke} strokeWidth="2" />
        ) : (
          <>
            <path
              d={
                design.collar === 'Spread'
                  ? 'M144 68 L120 112 L174 98 Z'
                  : 'M144 68 L138 124 L174 98 Z'
              }
              fill={fill}
              stroke={stroke}
              strokeWidth="2"
            />
            <path
              d={
                design.collar === 'Spread'
                  ? 'M216 68 L240 112 L186 98 Z'
                  : 'M216 68 L222 124 L186 98 Z'
              }
              fill={fill}
              stroke={stroke}
              strokeWidth="2"
            />
            {design.collar === 'Button-Down' && (
              <>
                <circle cx="141" cy="116" r="2.5" fill={btnColor} stroke={stroke} strokeWidth="1" />
                <circle cx="219" cy="116" r="2.5" fill={btnColor} stroke={stroke} strokeWidth="1" />
              </>
            )}
          </>
        )}

        {/* Pockets */}
        {(design.pockets === 'Left Chest' || design.pockets === 'Dual Chest') && (
          <path d="M206 146 H244 V186 L225 196 L206 186 Z" fill={fill} stroke={stroke} strokeWidth="1.6" />
        )}
        {design.pockets === 'Dual Chest' && (
          <path d="M116 146 H154 V186 L135 196 L116 186 Z" fill={fill} stroke={stroke} strokeWidth="1.6" />
        )}

        {/* Buttons & Buttonholes */}
        {[114, 152, 190, 228, 266, 304, 340].map((y) => (
          <g key={y}>
            <line x1="176" y1={y} x2="184" y2={y} stroke={threadColor} strokeWidth="1.5" />
            <circle cx="180" cy={y} r="4" fill={btnColor} stroke={stroke} strokeWidth="1.2" />
          </g>
        ))}
      </svg>
    </div>
  );
};
