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
    sm: { width: 140, height: 110, icon: 36 },
    md: { width: 220, height: 175, icon: 48 },
    lg: { width: 320, height: 255, icon: 64 },
    xl: { width: 440, height: 350, icon: 96 },
  };

  const textColor = lightMode ? "#0C1075" : "#FFFFFF";
  const accentColor = "#780B2B"; // Maroon accent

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
        <defs>
          <linearGradient id="lsBgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0C1075" />
            <stop offset="65%" stopColor="#070A52" />
            <stop offset="100%" stopColor="#780B2B" />
          </linearGradient>
          <linearGradient id="micGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>
        </defs>

        {/* Rounded Icon Background */}
        <rect width="100" height="100" rx="24" fill="url(#lsBgGradient)" />

        {/* Subtle border glow */}
        <rect
          x="1"
          y="1"
          width="98"
          height="98"
          rx="23"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="2"
          fill="none"
        />

        {/* Microphone Graphic */}
        <g transform="translate(50, 44)">
          {/* Mic Capsule */}
          <rect x="-11" y="-24" width="22" height="34" rx="11" fill="url(#micGradient)" />
          {/* Mic Grille slits */}
          <line x1="-7" y1="-16" x2="-7" y2="-8" stroke="#0C1075" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="0" y1="-18" x2="0" y2="-6" stroke="#0C1075" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="7" y1="-16" x2="7" y2="-8" stroke="#0C1075" strokeWidth="1.8" strokeLinecap="round" />

          {/* Mic Cradle / U-mount */}
          <path
            d="M -16 -8 C -16 12, 16 12, 16 -8"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          {/* Stem & Stand */}
          <line x1="0" y1="12" x2="0" y2="24" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="-12" y1="24" x2="12" y2="24" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
        </g>

        {/* Bottom accent dot */}
        <circle cx="50" cy="82" r="3" fill="#FFFFFF" opacity="0.9" />
      </svg>
    );
  }

  const { width, height } = sizeMap[size];

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 320 250"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none ${className}`}
    >
      <defs>
        <linearGradient id="logoShine" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E6ECF8" />
        </linearGradient>
      </defs>

      {/* Row 1: LIVING */}
      <text
        x="160"
        y="80"
        textAnchor="middle"
        fill="url(#logoShine)"
        fontFamily="system-ui, -apple-system, 'Inter', 'Segoe UI', Roboto, sans-serif"
        fontWeight="900"
        fontSize="64"
        letterSpacing="2.5"
      >
        LIVING
      </text>

      {/* Row 2: ST [MIC] NE */}
      {/* "ST" */}
      <text
        x="68"
        y="155"
        textAnchor="middle"
        fill="url(#logoShine)"
        fontFamily="system-ui, -apple-system, 'Inter', 'Segoe UI', Roboto, sans-serif"
        fontWeight="900"
        fontSize="64"
        letterSpacing="2"
      >
        ST
      </text>

      {/* Stylized Microphone replacing "O" */}
      <g transform="translate(160, 132)">
        {/* Mic Head / Capsule */}
        <rect x="-14" y="-28" width="28" height="42" rx="14" fill="url(#logoShine)" />
        {/* Grille Slots */}
        <line x1="-8" y1="-18" x2="-8" y2="-6" stroke="#0C1075" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="0" y1="-21" x2="0" y2="-3" stroke="#0C1075" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="8" y1="-18" x2="8" y2="-6" stroke="#0C1075" strokeWidth="2.2" strokeLinecap="round" />

        {/* Cradle / U-Shape holder */}
        <path
          d="M -20 -10 C -20 16, 20 16, 20 -10"
          stroke="url(#logoShine)"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />

        {/* Mic Stem */}
        <line x1="0" y1="15" x2="0" y2="30" stroke="url(#logoShine)" strokeWidth="4" strokeLinecap="round" />
      </g>

      {/* "NE" */}
      <text
        x="252"
        y="155"
        textAnchor="middle"
        fill="url(#logoShine)"
        fontFamily="system-ui, -apple-system, 'Inter', 'Segoe UI', Roboto, sans-serif"
        fontWeight="900"
        fontSize="64"
        letterSpacing="2"
      >
        NE
      </text>

      {/* Row 3: Horizontal line and WORSHIP TEAM */}
      {/* Cable Jack circle & horizontal wire */}
      <circle cx="56" cy="190" r="4.5" stroke="url(#logoShine)" strokeWidth="3" fill="none" />
      <line x1="60.5" y1="190" x2="160" y2="190" stroke="url(#logoShine)" strokeWidth="3.2" strokeLinecap="round" />
      <path
        d="M 160 190 L 160 162"
        stroke="url(#logoShine)"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />

      {/* WORSHIP TEAM */}
      <text
        x="180"
        y="197"
        textAnchor="start"
        fill="url(#logoShine)"
        fontFamily="system-ui, -apple-system, 'Inter', 'Segoe UI', Roboto, sans-serif"
        fontWeight="800"
        fontSize="21"
        letterSpacing="3.5"
      >
        WORSHIP TEAM
      </text>
    </svg>
  );
}

export default LivingStoneLogo;
