const ANIMATION_MS = 700;
const timers = new Map();
let nonce = 0;

// Plays the reveal/fail icon animation on the tab, then hands back to theme_icons.
async function animate(tabId, ok) {
  clearTimeout(timers.get(tabId));
  // Toolbar ink follows the theme; light ink on dark toolbars.
  const ink = matchMedia("(prefers-color-scheme: dark)").matches ? "light" : "dark";
  // A fresh URL restarts the SVG animation instead of reusing the finished one.
  const path = `icons/${ok ? "reveal" : "fail"}-${ink}.svg?${++nonce}`;
  await browser.action.setIcon({ tabId, path });
  timers.set(tabId, setTimeout(() => {
    timers.delete(tabId);
    browser.action.setIcon({ tabId, path: null }).catch(() => {});
  }, ANIMATION_MS));
}

// Toolbar click and the keyboard shortcut both land here.
browser.action.onClicked.addListener(async (tab) => {
  let ok = false;
  try {
    const [{ result }] = await browser.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["reveal.js"],
    });
    ok = result === true;
  } catch (err) {
    console.error("[reveal] injection failed:", err);
  }
  await animate(tab.id, ok).catch((err) => console.error("[reveal] animation failed:", err));
});
