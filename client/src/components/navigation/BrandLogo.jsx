export const LOGO_STORAGE_KEY = 'myresult_logo_variant';
export const DEFAULT_LOGO_VARIANT = 'vermilion';

export const LOGO_VARIANTS = [
  {
    id: 'vermilion',
    name: 'Vermilion Pulse',
    subtitle: 'Brand Match · Light Accent',
    bgTop: '#ff5c2a',
    bgMid: '#fe330a',
    bgBottom: '#9e1900',
    glow: 'rgba(255, 196, 168, 0.45)',
    rim: 'rgba(255, 255, 255, 0.34)',
    markTop: '#ffffff',
    markBottom: '#ffd9cc',
    cutout: '#c92300',
    shadow: 'rgba(84, 8, 0, 0.36)',
  },
  {
    id: 'obsidian',
    name: 'Obsidian Carbon',
    subtitle: 'Sleek Matte · Metallic Mark',
    bgTop: '#2e2e34',
    bgMid: '#141417',
    bgBottom: '#050506',
    glow: 'rgba(255, 255, 255, 0.16)',
    rim: 'rgba(255, 255, 255, 0.22)',
    markTop: '#ffffff',
    markBottom: '#a1a1aa',
    cutout: '#111114',
    shadow: 'rgba(0, 0, 0, 0.55)',
  },
  {
    id: 'cobalt',
    name: 'Cobalt Electric',
    subtitle: 'Brand Match · Dark Accent',
    bgTop: '#3b82f6',
    bgMid: '#1447e6',
    bgBottom: '#091f66',
    glow: 'rgba(186, 214, 255, 0.42)',
    rim: 'rgba(255, 255, 255, 0.32)',
    markTop: '#ffffff',
    markBottom: '#cfe0ff',
    cutout: '#0e32a8',
    shadow: 'rgba(5, 17, 66, 0.4)',
  },
  {
    id: 'porcelain',
    name: 'Porcelain Mono',
    subtitle: 'Minimal Light · Bold Ink',
    bgTop: '#ffffff',
    bgMid: '#f3f6fc',
    bgBottom: '#dce3f0',
    glow: 'rgba(255, 255, 255, 0.9)',
    rim: 'rgba(18, 18, 18, 0.12)',
    markTop: '#26262b',
    markBottom: '#0a0a0c',
    cutout: '#edf1f9',
    shadow: 'rgba(18, 18, 18, 0.18)',
  },
  {
    id: 'emerald',
    name: 'Emerald Core',
    subtitle: 'Deep Botanical · Mint Glow',
    bgTop: '#0b7a58',
    bgMid: '#064e3b',
    bgBottom: '#02241b',
    glow: 'rgba(110, 231, 183, 0.36)',
    rim: 'rgba(167, 243, 208, 0.28)',
    markTop: '#a7f3d0',
    markBottom: '#10b981',
    cutout: '#033528',
    shadow: 'rgba(0, 28, 18, 0.48)',
  },
];

export function getLogoVariant(variantId) {
  return LOGO_VARIANTS.find((v) => v.id === variantId) || LOGO_VARIANTS[0];
}

export function getStoredLogoVariant() {
  try {
    const saved = localStorage.getItem(LOGO_STORAGE_KEY);
    return LOGO_VARIANTS.some((v) => v.id === saved) ? saved : DEFAULT_LOGO_VARIANT;
  } catch {
    return DEFAULT_LOGO_VARIANT;
  }
}

export function saveLogoVariant(variantId) {
  const safeId = getLogoVariant(variantId).id;
  try {
    localStorage.setItem(LOGO_STORAGE_KEY, safeId);
  } catch {
    // Ignore storage errors
  }
  return safeId;
}

export function buildFaviconSvg(variantId) {
  const v = getLogoVariant(variantId);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <defs>
    <linearGradient id="bg" x1="10" y1="4" x2="54" y2="60" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${v.bgTop}"/>
      <stop offset="52%" stop-color="${v.bgMid}"/>
      <stop offset="100%" stop-color="${v.bgBottom}"/>
    </linearGradient>
    <radialGradient id="gl" cx="50%" cy="14%" r="60%">
      <stop offset="0%" stop-color="${v.glow}"/>
      <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
    </radialGradient>
    <linearGradient id="mk" x1="18" y1="14" x2="46" y2="52" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${v.markTop}"/>
      <stop offset="100%" stop-color="${v.markBottom}"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#bg)"/>
  <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#gl)"/>
  <rect x="2.75" y="2.75" width="58.5" height="58.5" rx="15.25" stroke="${v.rim}" stroke-width="1.5"/>
  <path fill-rule="evenodd" clip-rule="evenodd" d="M18 16C18 14.895 18.895 14 20 14H34.5C42.508 14 48 18.925 48 26.2C48 31.38 45.14 35.42 40.35 37.24L47.36 47.42C48.14 48.55 47.33 50.1 45.95 50.1H38.56C37.9 50.1 37.28 49.77 36.91 49.22L30.35 39.2H27.8V48.1C27.8 49.205 26.905 50.1 25.8 50.1H20C18.895 50.1 18 49.205 18 48.1V16ZM27.8 22.7V30.8H33.55C36.68 30.8 38.45 29.18 38.45 26.75C38.45 24.32 36.68 22.7 33.55 22.7H27.8Z" fill="url(#mk)"/>
  <circle cx="22.9" cy="44.8" r="1.8" fill="${v.cutout}" fill-opacity="0.32"/>
</svg>`;
}

export function buildFaviconDataUri(variantId) {
  return `data:image/svg+xml,${encodeURIComponent(buildFaviconSvg(variantId))}`;
}

export function syncBrowserFavicon(variantId) {
  if (typeof document === 'undefined') return;
  let link = document.querySelector("link[rel~='icon']");
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.type = 'image/svg+xml';
  link.href = buildFaviconDataUri(variantId);
}

export default function BrandLogo({ variant = DEFAULT_LOGO_VARIANT, size = 36, className = '', idPrefix = 'nav' }) {
  const v = getLogoVariant(variant);
  const bgId = `${idPrefix}-bg-${v.id}`;
  const glowId = `${idPrefix}-glow-${v.id}`;
  const markId = `${idPrefix}-mark-${v.id}`;
  const sheenId = `${idPrefix}-sheen-${v.id}`;
  const shadowId = `${idPrefix}-shadow-${v.id}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="myResult logo"
      className={className}
    >
      <defs>
        <linearGradient id={bgId} x1="10" y1="4" x2="54" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={v.bgTop} />
          <stop offset="52%" stopColor={v.bgMid} />
          <stop offset="100%" stopColor={v.bgBottom} />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="14%" r="62%">
          <stop offset="0%" stopColor={v.glow} />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
        <linearGradient id={markId} x1="18" y1="14" x2="46" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={v.markTop} />
          <stop offset="100%" stopColor={v.markBottom} />
        </linearGradient>
        <linearGradient id={sheenId} x1="32" y1="2" x2="32" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <filter id={shadowId} x="-15%" y="-10%" width="130%" height="135%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.2" floodColor={v.shadow} floodOpacity="1" />
        </filter>
      </defs>

      {/* Squircle app-icon tile */}
      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${bgId})`} />
      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${glowId})`} />
      <path d="M18 3H46C54.284 3 61 9.716 61 18V22C49 27 15 27 3 22V18C3 9.716 9.716 3 18 3Z" fill={`url(#${sheenId})`} />
      <rect x="2.75" y="2.75" width="58.5" height="58.5" rx="15.25" stroke={v.rim} strokeWidth="1.5" />

      {/* Geometric faceted abstract "R" monogram */}
      <g filter={`url(#${shadowId})`}>
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M18 16C18 14.895 18.895 14 20 14H34.5C42.508 14 48 18.925 48 26.2C48 31.38 45.14 35.42 40.35 37.24L47.36 47.42C48.14 48.55 47.33 50.1 45.95 50.1H38.56C37.9 50.1 37.28 49.77 36.91 49.22L30.35 39.2H27.8V48.1C27.8 49.205 26.905 50.1 25.8 50.1H20C18.895 50.1 18 49.205 18 48.1V16ZM27.8 22.7V30.8H33.55C36.68 30.8 38.45 29.18 38.45 26.75C38.45 24.32 36.68 22.7 33.55 22.7H27.8Z"
          fill={`url(#${markId})`}
        />
        {/* Subtle geometric bevel accent separating the diagonal leg */}
        <path
          d="M27.8 39.2H30.35L35.4 46.9L31.4 48.3L27.8 39.2Z"
          fill={v.cutout}
          fillOpacity="0.18"
        />
      </g>
    </svg>
  );
}
