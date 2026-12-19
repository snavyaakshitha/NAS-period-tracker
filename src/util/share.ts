import { Platform, Share } from 'react-native';

/** Share or download text. Nothing is uploaded: it goes to the OS share sheet or a local file download. */
export async function shareText(filename: string, text: string, title = 'Export'): Promise<void> {
  if (Platform.OS === 'web') {
    const g: any = globalThis;
    if (g.navigator?.share) { try { await g.navigator.share({ title, text }); return; } catch (e: any) { if (e?.name === 'AbortError') return; } }
    try {
      const blob = new g.Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = g.URL.createObjectURL(blob);
      const a = g.document.createElement('a');
      a.href = url; a.download = filename; g.document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => g.URL.revokeObjectURL(url), 1000);
    } catch { /* ignore */ }
    return;
  }
  await Share.share({ message: text, title });
}
