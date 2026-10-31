// Shared secret + opener for the Complete Learning Studio cover tool.
export const STUDIO_PASSWORD = 'fagitataco911';

export function openStudio() {
  window.dispatchEvent(new CustomEvent('nova:open-studio'));
}