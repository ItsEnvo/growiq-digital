// GrowIQ wordmark: an orbit mark (the AI core with one worker in orbit) + lowercase "growiq"
// whose i-dot is the glowing core.
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="gq-lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#00e87b" />
          <stop offset="1" stopColor="#00b4d8" />
        </linearGradient>
        <radialGradient id="gq-rg" cx=".38" cy=".35" r=".75">
          <stop offset="0" stopColor="#d9fff0" />
          <stop offset=".35" stopColor="#00e87b" />
          <stop offset="1" stopColor="#008f8a" />
        </radialGradient>
      </defs>
      <ellipse cx="16" cy="16" rx="13.2" ry="5.4" transform="rotate(-28 16 16)" fill="none" stroke="url(#gq-lg)" strokeWidth="1.5" opacity=".95" />
      <circle cx="16" cy="16" r="6.4" fill="url(#gq-rg)" />
      <circle cx="27.2" cy="13.1" r="2.1" fill="#fff" />
    </svg>
  )
}

export default function Logo({ size = 18, mark = true }: { size?: number; mark?: boolean }) {
  return (
    <span className="logo" style={{ fontSize: size }} aria-label="GrowIQ">
      {mark && <LogoMark size={Math.round(size * 1.6)} />}
      <span className="logo-word" aria-hidden="true">grow<span className="logo-i">ı<i /></span>q</span>
    </span>
  )
}
