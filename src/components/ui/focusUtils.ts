const isFocusableElement = (el: Element | null): el is HTMLElement =>
  Boolean(el && 'focus' in el && typeof el.focus === 'function');

export function restoreFocus(target: Element | null, fallback?: Element | null): void {
  const el = target?.isConnected ? target : (fallback ?? null);
  if (isFocusableElement(el)) {
    el.focus({ preventScroll: true });
  }
}
