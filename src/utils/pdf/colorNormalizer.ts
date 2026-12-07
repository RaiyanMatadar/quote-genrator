const COLOR_PROPS = [
  'color',
  'backgroundColor',
  'borderColor',
  'borderTopColor',
  'borderBottomColor',
  'borderLeftColor',
  'borderRightColor',
  'outlineColor',
  'fill',
  'stroke',
] as const;

/**
 * Normalizes Tailwind v4 `oklch(...)` computed colors into hex/rgb strings via a 2D canvas
 * so html2canvas-pro / html2canvas never encounters unsupported color spaces.
 */
export function normalizeOklchColors(root: HTMLElement): void {
  try {
    const helperCanvas = document.createElement('canvas');
    const helperCtx = helperCanvas.getContext('2d');
    if (!helperCtx) return;

    const elements: Array<HTMLElement> = [root, ...Array.from(root.querySelectorAll<HTMLElement>('*'))];
    for (const el of elements) {
      const computed = window.getComputedStyle(el);

      for (const prop of COLOR_PROPS) {
        const value = computed[prop];
        if (typeof value === 'string' && value.includes('oklch')) {
          try {
            helperCtx.fillStyle = '#000000';
            helperCtx.fillStyle = value;
            el.style[prop] = helperCtx.fillStyle;
          } catch {
            // Ignore unsupported colors.
          }
        }
      }

      if (computed.boxShadow && computed.boxShadow.includes('oklch')) {
        el.style.boxShadow = 'none';
      }
    }
  } catch (error) {
    console.warn('Color normalization warning:', error);
  }
}
