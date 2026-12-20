"use client";

export function CookieSettingsButton() {
  return (
    <button type="button" className="button button-quiet" onClick={() => window.dispatchEvent(new Event("elhai:cookie-settings"))}>
      Change cookie settings
    </button>
  );
}
