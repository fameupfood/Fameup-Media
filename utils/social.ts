
/**
 * Opens an Instagram profile.
 * 
 * Logic:
 * 1. If running inside the FameUp Android App (detected via UserAgent), 
 *    it navigates to the https URL. The Android WebView intercepts this 
 *    via shouldOverrideUrlLoading and launches the Native Intent.
 * 2. If running in a standard browser, it opens the https link in a new tab.
 */
export const openInstagram = (username: string | undefined) => {
  if (!username) return;
  const cleanUser = username.replace('@', '').trim();
  const url = `https://www.instagram.com/${cleanUser}`;
  
  if (navigator.userAgent.includes("FameUpApp")) {
    // Native App Interception Trigger
    window.location.href = url;
  } else {
    // Standard Web Fallback
    window.open(url, '_blank');
  }
};
