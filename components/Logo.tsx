export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="ISTS Institute" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="2" width="44" height="44" rx="6" fill="#0f1f3a" />
      <path d="M10 33h28" stroke="#b8913a" strokeWidth="2.5" strokeLinecap="round" />
      <text x="24" y="28" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="700" fontSize="15" fill="#faf7f0" letterSpacing="0.5">ISTS</text>
    </svg>
  );
}
