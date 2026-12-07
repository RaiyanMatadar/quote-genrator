const isFocusableElement = (el: Element | null): el is HTMLElement =>
  Boolean(el && 'focus' in el && typeof el.focus === 'function');

export function restoreFocus(target: Element | null): void {
  if (isFocusableElement(target)) {
    target.focus({ preventScroll: true });
  }
}
