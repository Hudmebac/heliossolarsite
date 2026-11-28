// Keyboard helpers for the two popovers on the site. Static export means no
// component library, so the tab cycle is done by hand. Elements that are
// display:none (the desktop nav inside the mobile breakpoint) are filtered out
// because offsetParent is null for them.

const SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "summary",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

export function focusables(root: HTMLElement | null): HTMLElement[] {
  if (!root) return [];
  return Array.from(root.querySelectorAll<HTMLElement>(SELECTOR)).filter(
    (element) =>
      element.offsetParent !== null ||
      element.getClientRects().length > 0 ||
      element === document.activeElement,
  );
}

export function focusFirst(root: HTMLElement | null): void {
  focusables(root)[0]?.focus();
}

export function focusSelected(root: HTMLElement | null, selector: string): void {
  const match = root?.querySelector<HTMLElement>(selector);
  (match ?? focusables(root)[0])?.focus();
}

// Wraps Tab and Shift+Tab inside the container. Returns false when the key is
// not Tab, so callers can chain other keys.
export function trapTab(event: KeyboardEvent, root: HTMLElement | null): boolean {
  if (event.key !== "Tab") return false;
  const items = focusables(root);
  if (items.length === 0) return false;

  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement as HTMLElement | null;

  if (!active || !root?.contains(active)) {
    event.preventDefault();
    first.focus();
    return true;
  }
  if (event.shiftKey && active === first) {
    event.preventDefault();
    last.focus();
    return true;
  }
  if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
    return true;
  }
  return false;
}
