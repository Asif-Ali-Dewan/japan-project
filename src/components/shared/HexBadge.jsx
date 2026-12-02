import React, { useState } from 'react';
import { Wrench, Wind, Flame, Zap, Award, ShieldCheck } from 'lucide-react';

const PALETTES = {
  '#304FE8': {
    outer: '#0EA5E9',
    base: '#0284C7',
    facet1: '#14B8A6',
    facet2: '#38BDF8',
    facet3: '#0369A1'
  },
  '#0284C7': {
    outer: '#9333EA',
    base: '#A855F7',
    facet1: '#EC4899',
    facet2: '#C084FC',
    facet3: '#7E22CE'
  },
  '#D97706': {
    outer: '#C2410C',
    base: '#EA580C',
    facet1: '#FB923C',
    facet2: '#F97316',
    facet3: '#9A3412'
  },
  '#059669': {
    outer: '#CA8A04',
    base: '#EAB308',
    facet1: '#FACC15',
    facet2: '#F59E0B',
    facet3: '#A16207'
  }
};

function getIconForBadge(badge) {
  const text = `${badge.title || ''} ${badge.courseType || ''}`.toLowerCase();
  if (text.includes('auto') || text.includes('obd') || text.includes('ecu')) return Wrench;
  if (text.includes('hvac') || text.includes('heat') || text.includes('refriger')) return Wind;
  if (text.includes('weld') || text.includes('pipe') || text.includes('hydraulic')) return Flame;
  if (text.includes('elec') || text.includes('plc') || text.includes('ev')) return Zap;
  if (text.includes('safety') || text.includes('nde')) return ShieldCheck;
  return Award;
}

export default function HexBadge({ badge, size = 58 }) {
  const [hovered, setHovered] = useState(false);
  const palette = PALETTES[badge.color] || PALETTES['#304FE8'];
  const Icon = getIconForBadge(badge);
  const iconSize = Math.round(size * 0.36);

  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        cursor: 'pointer',
        transition: 'transform 0.18s ease',
        transform: hovered ? 'translateY(-3px) scale(1.06)' : 'none'
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      title={`${badge.title}${badge.courseType ? ` (${badge.courseType})` : ''}`}
    >
      <div style={{ position: 'relative', width: `${size}px`, height: `${size}px` }}>
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          style={{ display: 'block', filter: 'drop-shadow(0 2px 5px rgba(11, 18, 47, 0.14))' }}
        >
          {/* Outer colored hexagon border */}
          <polygon
            points="50,3 93,27 93,73 50,97 7,73 7,27"
            fill="#FFFFFF"
            stroke={palette.outer}
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          {/* Inner faceted hexagon */}
          <polygon
            points="50,11 86,31 86,69 50,89 14,69 14,31"
            fill={palette.base}
          />
          {/* Geometric facets */}
          <polygon points="50,11 86,31 50,50" fill={palette.facet2} opacity="0.85" />
          <polygon points="86,31 86,69 50,50" fill={palette.facet1} opacity="0.8" />
          <polygon points="14,69 50,89 50,50" fill={palette.facet3} opacity="0.85" />
          <polygon points="14,31 50,11 50,50" fill={palette.facet1} opacity="0.65" />
        </svg>

        {/* Centered White & Dark-Outlined Icon */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <div
            style={{
              width: `${Math.round(size * 0.46)}px`,
              height: `${Math.round(size * 0.46)}px`,
              borderRadius: size < 40 ? '5px' : '7px',
              backgroundColor: '#FFFFFF',
              border: size < 40 ? '1.5px solid #0B122F' : '2px solid #0B122F',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#0B122F',
              boxShadow: '0 1px 3px rgba(0,0,0,0.12)'
            }}
          >
            <Icon size={iconSize} strokeWidth={2.4} />
          </div>
        </div>
      </div>

      {/* Hover Tooltip */}
      {hovered && (
        <div
          style={{
            position: 'absolute',
            bottom: 'calc(100% + 8px)',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: '#0B122F',
            color: '#FFFFFF',
            padding: '6px 10px',
            borderRadius: '8px',
            fontSize: '11px',
            fontWeight: '700',
            whiteSpace: 'nowrap',
            zIndex: 100,
            boxShadow: '0 6px 16px rgba(0, 0, 0, 0.25)',
            pointerEvents: 'none'
          }}
        >
          {badge.title}
          {badge.awardedAt ? ` · ${badge.awardedAt}` : ''}
        </div>
      )}
    </div>
  );
}
