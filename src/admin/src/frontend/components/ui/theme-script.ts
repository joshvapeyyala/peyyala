/** Where this browser keeps your pick */
export const THEME_KEY = "theme";

/** Runs in <head>, before the page is drawn, so it never flashes the wrong one */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}")}catch(e){}document.documentElement.classList.toggle("dark",t?t==="dark":matchMedia("(prefers-color-scheme:dark)").matches)`;
