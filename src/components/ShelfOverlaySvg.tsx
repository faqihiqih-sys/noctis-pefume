export function ShelfOverlaySvg() {
  return (
    <svg
      className="extrait-shelf"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1035 229"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <g filter="url(#extraitShelfNoise)">
        <rect
          width="1035"
          height="229"
          fill="url(#extraitShelfGradient)"
          fillOpacity="0.2"
        />
      </g>
      <defs>
        <filter
          id="extraitShelfNoise"
          x="0"
          y="0"
          width="1035"
          height="229"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feTurbulence
            type="fractalNoise"
            baseFrequency="8.333334 8.333334"
            stitchTiles="stitch"
            numOctaves="3"
            result="noise"
            seed="1323"
          />
          <feColorMatrix in="noise" type="luminanceToAlpha" result="alphaNoise" />
          <feComponentTransfer in="alphaNoise" result="coloredNoise1">
            <feFuncA
              type="discrete"
              tableValues="1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 "
            />
          </feComponentTransfer>
          <feComposite operator="in" in2="shape" in="coloredNoise1" result="noise1Clipped" />
          <feFlood floodColor="rgba(0, 0, 0, 0.25)" result="color1Flood" />
          <feComposite operator="in" in2="noise1Clipped" in="color1Flood" result="color1" />
          <feMerge result="effect1_noise">
            <feMergeNode in="shape" />
            <feMergeNode in="color1" />
          </feMerge>
        </filter>
        <linearGradient
          id="extraitShelfGradient"
          x1="510.45"
          y1="229"
          x2="515.829"
          y2="-0.204684"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#000000" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
      </defs>
    </svg>
  );
}
