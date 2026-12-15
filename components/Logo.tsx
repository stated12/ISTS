// The Institute's own shield logo (public/brand/logo-shield.png), background removed.
export function Logo({ size = 44 }: { size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/brand/logo-shield.png" alt="ISTS Institute logo" width={Math.round(size * 0.82)} height={size} style={{ height: size, width: "auto" }} />;
}
