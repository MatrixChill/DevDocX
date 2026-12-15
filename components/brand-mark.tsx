import { BRANDS, type BrandKey } from "@/lib/brand-icons";

/**
 * Brand glyph used by the Nexus and by cards. The path data is CC0 (Simple
 * Icons); the marks identify the product and imply no endorsement.
 */
export function BrandMark({
  mark,
  size = 22,
  className,
}: {
  mark: BrandKey | "editor";
  size?: number;
  className?: string;
}) {
  if (mark === "editor") {
    // Neutral editor window: Microsoft's VS Code logo is not redistributed.
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none">
        <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M2.5 9h19" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 13.5 5.8 15.7 8 17.9M16 13.5l2.2 2.2L16 17.9M13.4 12.6l-2.8 6.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  const brand = BRANDS[mark];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d={brand.path} />
    </svg>
  );
}
