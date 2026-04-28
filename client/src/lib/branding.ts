const fallbackLogo = "/logo.png";

// Prefer remote logo URL (e.g. Firebase Storage), fallback to bundled asset.
export const APP_LOGO_URL = import.meta.env.VITE_APP_LOGO_URL || fallbackLogo;
