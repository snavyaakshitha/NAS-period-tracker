import { Platform } from 'react-native';

/** True where a file can be chosen from the phone (the web app, for now). */
export const canPickFiles = Platform.OS === 'web' && typeof document !== 'undefined';

/**
 * Opens the phone's file picker and resolves with the chosen file, or null if cancelled.
 * Call it straight from a tap: Safari only opens the picker during a user action.
 */
export function pickFile(accept: string): Promise<File | null> {
  if (!canPickFiles) return Promise.resolve(null);
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    // Kept on the page but out of sight (some Safari versions ignore clicks on hidden inputs).
    Object.assign(input.style, { position: 'fixed', left: '-1000px', top: '0', opacity: '0' });
    let done = false;
    const finish = (f: File | null) => { if (done) return; done = true; input.remove(); resolve(f); };
    input.addEventListener('change', () => finish(input.files?.[0] ?? null));
    input.addEventListener('cancel', () => finish(null));
    document.body.appendChild(input);
    input.click();
  });
}
