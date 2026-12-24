import { STORAGE } from '#/constants/storage'

export const THEME_BOOTSTRAP = `(function(){try{var s=localStorage.getItem(${JSON.stringify(
  STORAGE.theme,
)});var t=s==="light"||s==="dark"?s:(s==="system"&&window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="dark";}})();`
