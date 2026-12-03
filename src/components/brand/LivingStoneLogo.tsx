import React from "react";

interface LivingStoneLogoProps {
  className?: string;
  variant?: "full" | "icon" | "horizontal" | "badge";
  size?: "sm" | "md" | "lg" | "xl";
  lightMode?: boolean;
}

export function LivingStoneLogo({
  className = "",
  variant = "full",
  size = "md",
  lightMode = false,
}: LivingStoneLogoProps) {
  const sizeMap = {
    sm: { width: 150, height: 112, icon: 36 },
    md: { width: 210, height: 156, icon: 48 },
    lg: { width: 280, height: 208, icon: 64 },
    xl: { width: 360, height: 268, icon: 96 },
  };

  const fg = lightMode ? "#0C1075" : "#FFFFFF";
  const cutBg = lightMode ? "#FFFFFF" : "#0D0E73";

  if (variant === "icon") {
    const s = sizeMap[size].icon;
    return (
      <svg
        width={s}
        height={s}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`inline-block select-none ${className}`}
      >
        <rect width="100" height="100" rx="22" fill="#0D0E73" />
        <rect
          x="1.5"
          y="1.5"
          width="97"
          height="97"
          rx="20.5"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="2"
        />

        {/* Official Side-Vented Microphone */}
        <g transform="translate(52, 42)">
          <rect x="-13" y="-24" width="26" height="40" rx="13" fill="#FFFFFF" />
          {/* 3 Left horizontal vents */}
          <rect x="-13.5" y="-13" width="8.5" height="3.2" rx="1.6" fill="#0D0E73" />
          <rect x="-13.5" y="-6.5" width="8.5" height="3.2" rx="1.6" fill="#0D0E73" />
          <rect x="-13.5" y="0" width="8.5" height="3.2" rx="1.6" fill="#0D0E73" />
          {/* 3 Right horizontal vents */}
          <rect x="5" y="-13" width="8.5" height="3.2" rx="1.6" fill="#0D0E73" />
          <rect x="5" y="-6.5" width="8.5" height="3.2" rx="1.6" fill="#0D0E73" />
          <rect x="5" y="0" width="8.5" height="3.2" rx="1.6" fill="#0D0E73" />

          {/* U-mount cradle */}
          <path
            d="M -18 -2 C -18 22, 18 22, 18 -2"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Stem + bottom stand loop + cable to jack */}
          <path
            d="M 0 19 L 0 36 Q 0 41 6 41 L 12 41 Q 16 41 16 37 Q 16 33 11 33 L -29 33"
            stroke="#FFFFFF"
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {/* Jack ring */}
          <circle cx="-33" cy="33" r="4" stroke="#FFFFFF" strokeWidth="3.2" fill="none" />
        </g>
      </svg>
    );
  }

  const { width, height } = sizeMap[size];

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 360 268"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none ${className}`}
    >
      {/* Row 1: LIVING (x=36..324) */}
      <text
        x="180"
        y="94"
        textAnchor="middle"
        textLength="288"
        lengthAdjust="spacingAndGlyphs"
        fill={fg}
        fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
        fontWeight="900"
        fontSize="72"
      >
        LIVING
      </text>

      {/* Row 2: ST (x=36..124) */}
      <text
        x="36"
        y="168"
        textAnchor="start"
        textLength="88"
        lengthAdjust="spacingAndGlyphs"
        fill={fg}
        fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
        fontWeight="900"
        fontSize="72"
      >
        ST
      </text>

      {/* Official Side-Vented Microphone replacing O */}
      <g transform="translate(172, 141)">
        <rect x="-19" y="-35" width="38" height="58" rx="19" fill={fg} />
        {/* 3 Left horizontal vents */}
        <rect x="-20" y="-18" width="12.5" height="4.6" rx="2.3" fill={cutBg} />
        <rect x="-20" y="-9" width="12.5" height="4.6" rx="2.3" fill={cutBg} />
        <rect x="-20" y="0" width="12.5" height="4.6" rx="2.3" fill={cutBg} />
        {/* 3 Right horizontal vents */}
        <rect x="7.5" y="-18" width="12.5" height="4.6" rx="2.3" fill={cutBg} />
        <rect x="7.5" y="-9" width="12.5" height="4.6" rx="2.3" fill={cutBg} />
        <rect x="7.5" y="0" width="12.5" height="4.6" rx="2.3" fill={cutBg} />

        {/* U-Cradle */}
        <path
          d="M -26 -3 C -26 30, 26 30, 26 -3"
          stroke={fg}
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />

        {/* Stem + Loop Foot + Cable Line to Jack */}
        <path
          d="M 0 27 L 0 58 Q 0 65 8.5 65 L 17.5 65 Q 23.5 65 23.5 58.5 Q 23.5 52 16 52 L -115 52"
          stroke={fg}
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Cable Jack Ring under S */}
        <circle cx="-122" cy="52" r="6.5" stroke={fg} strokeWidth="4.8" fill="none" />
      </g>

      {/* Row 2: NE (x=218..324) */}
      <text
        x="218"
        y="168"
        textAnchor="start"
        textLength="106"
        lengthAdjust="spacingAndGlyphs"
        fill={fg}
        fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
        fontWeight="900"
        fontSize="72"
      >
        NE
      </text>

      {/* Row 3: WORSHIP TEAM aligned flush under NE (x=210..324) */}
      <text
        x="210"
        y="206"
        textAnchor="start"
        textLength="114"
        lengthAdjust="spacingAndGlyphs"
        fill={fg}
        fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
        fontWeight="800"
        fontSize="19"
      >
        WORSHIP TEAM
      </text>
    </svg>
  );
}

export default LivingStoneLogo;
