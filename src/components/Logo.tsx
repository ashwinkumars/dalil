export function LogoMark({ size = 36, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className={className}>
      <rect width="40" height="40" rx="11" fill="#0B1533" />
      <circle cx="27.5" cy="13.5" r="5" fill="#F2683C" />
      <path d="M5 31c7-8 14-8 21-3.5S35 31 35 31" stroke="#ECDCC3" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M9 26.5c2.5-3 5.5-5 9-6" stroke="#0E7C72" strokeWidth="2" fill="none" strokeLinecap="round" strokeDasharray="2 3" />
      <circle cx="9" cy="26.8" r="2.1" fill="#ECDCC3" />
    </svg>
  );
}

export function Logo({ light = false, tagline }: { light?: boolean; tagline?: string }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className={`font-display text-[1.35rem] font-bold tracking-tight ${light ? "text-white" : "text-night"}`}>
          Dalil <span className={`text-[0.95rem] font-medium ${light ? "text-sand-200" : "text-palm"}`} lang="ar">دليل</span>
        </span>
        {tagline ? (
          <span className={`mt-1 hidden text-[0.7rem] sm:block ${light ? "text-sand-200/80" : "text-muted"}`}>{tagline}</span>
        ) : null}
      </span>
    </span>
  );
}
