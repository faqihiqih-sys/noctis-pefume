import type { ExtraitItem } from '../utils/topExtraits';

interface ExtraitBottleArtworkProps {
  item: ExtraitItem;
}

export function ExtraitBottleArtwork({ item }: ExtraitBottleArtworkProps) {
  const uid = item.id;

  if (item.imageUrl) {
    return (
      <img
        src={item.imageUrl}
        alt={`${item.name} perfume bottle`}
        className="extrait-product-img"
        draggable={false}
      />
    );
  }

  const renderBody = () => {
    switch (item.shape) {
      case 'decanter':
        return (
          <>
            <polygon
              points="74,78 166,78 192,148 164,258 76,258 48,148"
              fill={`url(#glass-${uid})`}
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1.2"
            />
            <polygon
              points="80,92 160,92 182,148 158,248 82,248 58,148"
              fill={`url(#liq-${uid})`}
            />
            <polygon
              points="80,92 120,148 82,248 58,148"
              fill="rgba(255,255,255,0.14)"
            />
            <polygon
              points="160,92 182,148 158,248 120,148"
              fill="rgba(0,0,0,0.18)"
            />
          </>
        );
      case 'prism':
        return (
          <>
            <polygon
              points="82,78 158,78 184,258 56,258"
              fill={`url(#glass-${uid})`}
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1.2"
            />
            <polygon
              points="88,92 152,92 174,248 66,248"
              fill={`url(#liq-${uid})`}
            />
            <polygon
              points="88,92 114,92 104,248 66,248"
              fill="rgba(255,255,255,0.12)"
            />
          </>
        );
      case 'amphora':
        return (
          <>
            <path
              d="M84 96 C84 76, 156 76, 156 96 C178 144, 174 218, 152 256 L88 256 C66 218, 62 144, 84 96 Z"
              fill={`url(#glass-${uid})`}
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1.2"
            />
            <path
              d="M90 106 C90 90, 150 90, 150 106 C168 146, 165 212, 146 246 L94 246 C75 212, 72 146, 90 106 Z"
              fill={`url(#liq-${uid})`}
            />
          </>
        );
      case 'obelisk':
        return (
          <>
            <polygon
              points="92,76 148,76 168,258 72,258"
              fill={`url(#glass-${uid})`}
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1.2"
            />
            <polygon
              points="97,90 143,90 159,248 81,248"
              fill={`url(#liq-${uid})`}
            />
          </>
        );
      case 'monolith':
      default:
        return (
          <>
            <rect
              x="64"
              y="78"
              width="112"
              height="180"
              rx="10"
              fill={`url(#glass-${uid})`}
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1.2"
            />
            <rect
              x="73"
              y="92"
              width="94"
              height="154"
              rx="6"
              fill={`url(#liq-${uid})`}
            />
            <rect
              x="76"
              y="94"
              width="18"
              height="150"
              rx="4"
              fill="rgba(255,255,255,0.14)"
            />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 240 280"
      className="extrait-product-svg"
      role="img"
      aria-label={`${item.name} bottle`}
    >
      <defs>
        <linearGradient id={`cap-${uid}`} x1="90" y1="20" x2="150" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="35%" stopColor={item.capColor} />
          <stop offset="100%" stopColor="#2e2518" />
        </linearGradient>
        <linearGradient id={`glass-${uid}`} x1="60" y1="78" x2="180" y2="258" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
          <stop offset="50%" stopColor="rgba(25,25,25,0.55)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.14)" />
        </linearGradient>
        <linearGradient id={`liq-${uid}`} x1="120" y1="90" x2="120" y2="250" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={item.liquidTopColor} />
          <stop offset="65%" stopColor={item.accentColor} />
          <stop offset="100%" stopColor={item.liquidBottomColor} />
        </linearGradient>
        <radialGradient id={`glow-${uid}`} cx="50%" cy="52%" r="48%">
          <stop offset="0%" stopColor={item.accentColor} stopOpacity="0.45" />
          <stop offset="100%" stopColor={item.accentColor} stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="120" cy="170" rx="84" ry="86" fill={`url(#glow-${uid})`} />

      {/* Cap & Collar */}
      <rect x="92" y="20" width="56" height="40" rx="3" fill={`url(#cap-${uid})`} />
      <line x1="100" y1="22" x2="100" y2="58" stroke="rgba(0,0,0,0.28)" strokeWidth="1" />
      <line x1="110" y1="22" x2="110" y2="58" stroke="rgba(0,0,0,0.2)" strokeWidth="1" />
      <line x1="130" y1="22" x2="130" y2="58" stroke="rgba(0,0,0,0.2)" strokeWidth="1" />
      <line x1="140" y1="22" x2="140" y2="58" stroke="rgba(0,0,0,0.28)" strokeWidth="1" />
      <rect
        x="103"
        y="60"
        width="34"
        height="18"
        fill="#161412"
        stroke={item.capColor}
        strokeWidth="1"
      />

      {renderBody()}

      {/* Center Plaque */}
      <rect
        x="86"
        y="138"
        width="68"
        height="58"
        rx="2"
        fill="rgba(8, 8, 8, 0.84)"
        stroke={item.capColor}
        strokeWidth="1"
      />
      <text
        x="120"
        y="158"
        fill="#faf4eb"
        fontFamily="Cinzel, serif"
        fontSize="9"
        fontWeight="600"
        textAnchor="middle"
        letterSpacing="2.2"
      >
        NOCTIS
      </text>
      <line x1="96" y1="164" x2="144" y2="164" stroke={item.accentColor} strokeWidth="0.9" />
      <text
        x="120"
        y="176"
        fill={item.capColor}
        fontFamily="Space Mono, monospace"
        fontSize="5.4"
        textAnchor="middle"
        letterSpacing="1.1"
      >
        {item.code.split(' // ')[1] || 'EXTRAIT'}
      </text>
      <text
        x="120"
        y="186"
        fill="rgba(250,244,235,0.62)"
        fontFamily="Space Mono, monospace"
        fontSize="4.8"
        textAnchor="middle"
      >
        EXTRAIT DE PARFUM
      </text>
    </svg>
  );
}
