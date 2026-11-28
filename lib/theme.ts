// Theme registry and the pre-paint boot script.
//
// The script runs in <head> before the body paints, so a returning visitor does
// not see the default theme flash before their choice applies. It is the only
// inline script on the site and it does nothing but read one localStorage key.

export const THEME_STORAGE_KEY = "helios-theme";

export const THEME_IDS = ["helios", "light", "dark", "contrast", "future", "ember"] as const;

export type ThemeId = (typeof THEME_IDS)[number];

export const DEFAULT_THEME: ThemeId = "helios";

export const THEME_BOOT = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});if(t&&${JSON.stringify(THEME_IDS)}.indexOf(t)>-1){document.documentElement.setAttribute("data-theme",t)}}catch(e){}})();`;
