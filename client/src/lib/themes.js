/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const LIGHT_CARD_SHADOW =
  "0 1px 2px rgba(0, 0, 0, 0.04), 0 4px 16px rgba(0, 0, 0, 0.03)";
const DARK_CARD_SHADOW =
  "0 1px 2px rgba(0, 0, 0, 0.45), 0 8px 24px rgba(0, 0, 0, 0.25)";

const LIGHT_GLASS_SHADOW =
  "0 8px 28px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.9), inset 0 -0.5px 0 rgba(0, 0, 0, 0.06)";
const DARK_GLASS_SHADOW =
  "0 12px 32px rgba(0, 0, 0, 0.6), 0 1px 4px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 0 -0.5px 0 rgba(0, 0, 0, 0.5)";

const THEME_EDITIONS = [
  {
    id: "ios-light",
    name: "iOS Light",
    description:
      "Crisp Apple grouped light canvas, pure white surfaces, and subtle frosted liquid glass chrome.",
    isDark: false,
    swatches: ["#F5F5F7", "#FFFFFF", "#007AFF"],
    vars: {
      bg: "#F5F5F7",
      surface: "#FFFFFF",
      surfaceSolid: "#FFFFFF",
      surfaceAlt: "#EFEFF4",
      surfaceHover: "#E5E5EA",
      headerBg: "rgba(245, 245, 247, 0.78)",
      glassBg: "rgba(255, 255, 255, 0.72)",
      glassPillBg: "#FFFFFF",
      glassBorder: "rgba(255, 255, 255, 0.85)",
      glassStroke: "rgba(0, 0, 0, 0.08)",
      glassShadow: LIGHT_GLASS_SHADOW,
      masthead: "#1D1D1F",
      text: "#1D1D1F",
      textSecondary: "#515154",
      textMuted: "#86868B",
      border: "rgba(0, 0, 0, 0.08)",
      borderStrong: "rgba(0, 0, 0, 0.16)",
      accent: "#007AFF",
      accentHover: "#0062CC",
      accentText: "#FFFFFF",
      accentSoft: "rgba(0, 122, 255, 0.10)",
      secondary: "#5856D6",
      secondarySoft: "rgba(88, 86, 214, 0.10)",
      success: "#28A745",
      warning: "#D97706",
      danger: "#D92D20",
      cardShadow: LIGHT_CARD_SHADOW,
      btnShadow: "0 1px 2px rgba(0, 0, 0, 0.06)",
    },
    chart: {
      primary: "#007AFF",
      secondary: "#5856D6",
      tertiary: "#28A745",
      grid: "rgba(0, 0, 0, 0.08)",
      tick: "#86868B",
      tooltipBg: "#FFFFFF",
      tooltipBorder: "rgba(0, 0, 0, 0.12)",
      tooltipText: "#1D1D1F",
      grades: {
        O: "#007AFF",
        "A+": "#0EA5E9",
        A: "#28A745",
        "B+": "#5856D6",
        B: "#D97706",
        C: "#EA580C",
        P: "#86868B",
        F: "#D92D20",
      },
    },
  },
  {
    id: "ios-dark",
    name: "iOS Dark",
    description:
      "True black OLED canvas, elevated dark charcoal cards, and smoked liquid glass bars.",
    isDark: true,
    swatches: ["#000000", "#1C1C1E", "#0A84FF"],
    vars: {
      bg: "#000000",
      surface: "#1C1C1E",
      surfaceSolid: "#1C1C1E",
      surfaceAlt: "#2C2C2E",
      surfaceHover: "#3A3A3C",
      headerBg: "rgba(18, 18, 20, 0.78)",
      glassBg: "rgba(30, 30, 34, 0.72)",
      glassPillBg: "rgba(255, 255, 255, 0.14)",
      glassBorder: "rgba(255, 255, 255, 0.14)",
      glassStroke: "rgba(255, 255, 255, 0.08)",
      glassShadow: DARK_GLASS_SHADOW,
      masthead: "#F5F5F7",
      text: "#F5F5F7",
      textSecondary: "#AEAEB2",
      textMuted: "#8E8E93",
      border: "rgba(255, 255, 255, 0.10)",
      borderStrong: "rgba(255, 255, 255, 0.18)",
      accent: "#0A84FF",
      accentHover: "#409CFF",
      accentText: "#FFFFFF",
      accentSoft: "rgba(10, 132, 255, 0.18)",
      secondary: "#5E5CE6",
      secondarySoft: "rgba(94, 92, 230, 0.18)",
      success: "#30D158",
      warning: "#FF9F0A",
      danger: "#FF453A",
      cardShadow: DARK_CARD_SHADOW,
      btnShadow: "0 1px 2px rgba(0, 0, 0, 0.3)",
    },
    chart: {
      primary: "#0A84FF",
      secondary: "#64D2FF",
      tertiary: "#30D158",
      grid: "rgba(255, 255, 255, 0.09)",
      tick: "#8E8E93",
      tooltipBg: "#1C1C1E",
      tooltipBorder: "rgba(255, 255, 255, 0.14)",
      tooltipText: "#F5F5F7",
      grades: {
        O: "#0A84FF",
        "A+": "#64D2FF",
        A: "#30D158",
        "B+": "#BF5AF2",
        B: "#FF9F0A",
        C: "#FF6961",
        P: "#8E8E93",
        F: "#FF453A",
      },
    },
  },
  {
    id: "apple-titanium",
    name: "Graphite Paper",
    description:
      "Warm neutral stone canvas with crisp white cards and understated monochrome graphite.",
    isDark: false,
    swatches: ["#F6F5F2", "#FFFFFF", "#1D1D1F"],
    vars: {
      bg: "#F6F5F2",
      surface: "#FFFFFF",
      surfaceSolid: "#FFFFFF",
      surfaceAlt: "#EFEDE8",
      surfaceHover: "#E5E2DB",
      headerBg: "rgba(246, 245, 242, 0.80)",
      glassBg: "rgba(255, 255, 255, 0.74)",
      glassPillBg: "#FFFFFF",
      glassBorder: "rgba(255, 255, 255, 0.88)",
      glassStroke: "rgba(29, 29, 31, 0.09)",
      glassShadow: LIGHT_GLASS_SHADOW,
      masthead: "#1D1D1F",
      text: "#1D1D1F",
      textSecondary: "#515154",
      textMuted: "#86868B",
      border: "rgba(29, 29, 31, 0.08)",
      borderStrong: "rgba(29, 29, 31, 0.17)",
      accent: "#1D1D1F",
      accentHover: "#3A3A3C",
      accentText: "#FFFFFF",
      accentSoft: "rgba(29, 29, 31, 0.08)",
      secondary: "#007AFF",
      secondarySoft: "rgba(0, 122, 255, 0.10)",
      success: "#28A745",
      warning: "#D97706",
      danger: "#D92D20",
      cardShadow: LIGHT_CARD_SHADOW,
      btnShadow: "0 1px 2px rgba(0, 0, 0, 0.06)",
    },
    chart: {
      primary: "#1D1D1F",
      secondary: "#007AFF",
      tertiary: "#86868B",
      grid: "rgba(29, 29, 31, 0.08)",
      tick: "#86868B",
      tooltipBg: "#FFFFFF",
      tooltipBorder: "rgba(29, 29, 31, 0.14)",
      tooltipText: "#1D1D1F",
      grades: {
        O: "#1D1D1F",
        "A+": "#007AFF",
        A: "#28A745",
        "B+": "#5856D6",
        B: "#D97706",
        C: "#EA580C",
        P: "#86868B",
        F: "#D92D20",
      },
    },
  },
  {
    id: "ios-midnight",
    name: "Midnight Slate",
    description:
      "Deep neutral slate dark mode with crisp subtle elevation and sky blue accents.",
    isDark: true,
    swatches: ["#0B0E14", "#151922", "#38BDF8"],
    vars: {
      bg: "#0B0E14",
      surface: "#151922",
      surfaceSolid: "#151922",
      surfaceAlt: "#1E2430",
      surfaceHover: "#283040",
      headerBg: "rgba(11, 14, 20, 0.78)",
      glassBg: "rgba(21, 25, 34, 0.74)",
      glassPillBg: "rgba(255, 255, 255, 0.12)",
      glassBorder: "rgba(255, 255, 255, 0.12)",
      glassStroke: "rgba(255, 255, 255, 0.07)",
      glassShadow: DARK_GLASS_SHADOW,
      masthead: "#F8FAFC",
      text: "#F1F5F9",
      textSecondary: "#CBD5E1",
      textMuted: "#94A3B8",
      border: "rgba(255, 255, 255, 0.09)",
      borderStrong: "rgba(255, 255, 255, 0.16)",
      accent: "#38BDF8",
      accentHover: "#7DD3FC",
      accentText: "#06131F",
      accentSoft: "rgba(56, 189, 248, 0.16)",
      secondary: "#818CF8",
      secondarySoft: "rgba(129, 140, 248, 0.16)",
      success: "#34D399",
      warning: "#FBBF24",
      danger: "#F87171",
      cardShadow: DARK_CARD_SHADOW,
      btnShadow: "0 1px 2px rgba(0, 0, 0, 0.3)",
    },
    chart: {
      primary: "#38BDF8",
      secondary: "#818CF8",
      tertiary: "#34D399",
      grid: "rgba(148, 163, 184, 0.12)",
      tick: "#94A3B8",
      tooltipBg: "#151922",
      tooltipBorder: "rgba(148, 163, 184, 0.22)",
      tooltipText: "#F8FAFC",
      grades: {
        O: "#38BDF8",
        "A+": "#818CF8",
        A: "#34D399",
        "B+": "#C084FC",
        B: "#FBBF24",
        C: "#FB923C",
        P: "#94A3B8",
        F: "#F87171",
      },
    },
  },
];

function getThemeEdition(id) {
  return (
    THEME_EDITIONS.find((edition) => edition.id === id) ??
    THEME_EDITIONS.find((edition) => edition.id === "ios-light") ??
    THEME_EDITIONS[0]
  );
}

function applyThemeToDocument(edition) {
  const root = document.documentElement;
  root.dataset.theme = edition.id;
  if (edition.isDark) {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
  const { vars } = edition;
  root.style.setProperty("--t-bg", vars.bg);
  root.style.setProperty("--t-surface", vars.surface);
  root.style.setProperty("--t-surface-solid", vars.surfaceSolid);
  root.style.setProperty("--t-surface-alt", vars.surfaceAlt);
  root.style.setProperty("--t-surface-hover", vars.surfaceHover);
  root.style.setProperty("--t-header-bg", vars.headerBg);
  root.style.setProperty("--t-glass-bg", vars.glassBg);
  root.style.setProperty("--t-glass-pill-bg", vars.glassPillBg);
  root.style.setProperty("--t-glass-border", vars.glassBorder);
  root.style.setProperty("--t-glass-stroke", vars.glassStroke);
  root.style.setProperty("--t-glass-shadow", vars.glassShadow);
  root.style.setProperty("--t-masthead", vars.masthead);
  root.style.setProperty("--t-text", vars.text);
  root.style.setProperty("--t-text-secondary", vars.textSecondary);
  root.style.setProperty("--t-text-muted", vars.textMuted);
  root.style.setProperty("--t-border", vars.border);
  root.style.setProperty("--t-border-strong", vars.borderStrong);
  root.style.setProperty("--t-accent", vars.accent);
  root.style.setProperty("--t-accent-hover", vars.accentHover);
  root.style.setProperty("--t-accent-text", vars.accentText);
  root.style.setProperty("--t-accent-soft", vars.accentSoft);
  root.style.setProperty("--t-secondary", vars.secondary);
  root.style.setProperty("--t-secondary-soft", vars.secondarySoft);
  root.style.setProperty("--t-success", vars.success);
  root.style.setProperty("--t-warning", vars.warning);
  root.style.setProperty("--t-danger", vars.danger);
  root.style.setProperty("--t-card-shadow", vars.cardShadow);
  root.style.setProperty("--t-btn-shadow", vars.btnShadow);

  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.setAttribute("content", vars.bg);
  }
}

let themeTransitionTimer = null;

function applyThemeWithTransition(edition) {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const prefersReducedMotion = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)"
  )?.matches;

  if (prefersReducedMotion) {
    applyThemeToDocument(edition);
    return;
  }

  if (typeof document.startViewTransition === "function") {
    document.startViewTransition(() => {
      applyThemeToDocument(edition);
    });
    return;
  }

  const root = document.documentElement;
  root.classList.add("theme-transitioning");
  applyThemeToDocument(edition);
  if (themeTransitionTimer) window.clearTimeout(themeTransitionTimer);
  themeTransitionTimer = window.setTimeout(() => {
    root.classList.remove("theme-transitioning");
    themeTransitionTimer = null;
  }, 300);
}

export {
  THEME_EDITIONS,
  applyThemeToDocument,
  applyThemeWithTransition,
  getThemeEdition,
};
