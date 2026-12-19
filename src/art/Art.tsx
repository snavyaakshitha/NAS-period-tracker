import React, { useState } from 'react';
import { Image, PixelRatio, Pressable, Text, View, ViewStyle, StyleProp } from 'react-native';
import { IconUterus } from '../v3/icons';
import { ART, ArtEntry, ArtId, artFile, Hotspot, PhaseKey } from './registry';

const BERRY = '#8E2445';

/**
 * Shows one illustration from the registry. Hotspots, labels and the selected outline are drawn in code
 * on top, positioned as fractions of the image so they stay aligned at any size.
 * `zoom` (> 1) enlarges the image inside the same frame, centred on the selected hotspot.
 * Until an image is ready, a soft placeholder keeps the layout and names the missing file.
 */
export function Art({ id, phase, width, style, onHotspot, selected, showSpots = true, zoom = 1, only }: {
  id: ArtId; phase?: PhaseKey; width?: number; style?: StyleProp<ViewStyle>;
  onHotspot?: (h: Hotspot) => void; selected?: string; showSpots?: boolean; zoom?: number;
  only?: string[]; // show only these hotspot ids
}) {
  const e: ArtEntry = ART[id];
  const [w, setW] = useState(width ?? 0);
  const h = w ? w / e.aspect : 0;
  const size = w * zoom * PixelRatio.get() > 900 ? 'l' : 'm';
  const uri = `art/${artFile(id, phase)}-${size}.webp`;
  const sel = e.hotspots?.find((s) => s.id === selected);
  const spots = showSpots && !!onHotspot;

  // Zoomed: shift the enlarged image so the selected spot sits in the middle, without showing past its edges.
  const Z = e.ready ? Math.max(1, zoom) : 1;
  const cx = sel?.x ?? 0.5, cy = sel?.y ?? 0.5;
  const left = Z > 1 ? Math.min(0, Math.max(w - w * Z, w / 2 - cx * w * Z)) : 0;
  const top = Z > 1 ? Math.min(0, Math.max(h - h * Z, h / 2 - cy * h * Z)) : 0;

  return (
    <View style={[{ width: width ?? '100%', aspectRatio: e.aspect, overflow: 'hidden' }, style]} onLayout={(ev) => setW(ev.nativeEvent.layout.width)}>
      {e.ready ? (
        <View style={{ position: 'absolute', left, top, width: w ? w * Z : '100%', height: h ? h * Z : '100%' } as any}>
          <Image source={{ uri }} accessibilityLabel={e.alt} resizeMode="contain" style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }} />
          {spots && sel?.rx ? (
            <View pointerEvents="none" style={{ position: 'absolute', left: `${(sel.x - sel.rx) * 100}%`, top: `${(sel.y - (sel.ry ?? sel.rx)) * 100}%`, width: `${sel.rx * 200}%`, height: `${(sel.ry ?? sel.rx) * 200}%`,
              borderRadius: 999, borderWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(142,36,69,0.85)', backgroundColor: 'rgba(255,255,255,0.16)' } as any} />
          ) : null}
          {spots && e.hotspots?.filter((s) => !only || only.includes(s.id)).map((s) => {
            const on = s.id === selected;
            return (
              <Pressable key={s.id} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={s.label} onPress={() => onHotspot!(s)} hitSlop={12}
                style={{ position: 'absolute', left: `${s.x * 100}%`, top: `${s.y * 100}%`, width: 24, height: 24, marginLeft: -12, marginTop: -12, borderRadius: 12,
                  backgroundColor: on ? BERRY : 'rgba(255,255,255,0.92)', borderWidth: 2, borderColor: on ? '#fff' : BERRY, alignItems: 'center', justifyContent: 'center',
                  shadowColor: BERRY, shadowOpacity: 0.35, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } } as any}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: on ? '#fff' : BERRY }} />
              </Pressable>
            );
          })}
          {spots && sel ? (
            <View pointerEvents="none" style={{ position: 'absolute', left: `${sel.x * 100}%`, top: `${sel.y * 100}%`, marginTop: sel.y > 0.7 ? -44 : 16, transform: [{ translateX: '-50%' as any }] } as any}>
              <View style={{ backgroundColor: BERRY, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 }}>
                <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }} numberOfLines={1}>{sel.label}</Text>
              </View>
            </View>
          ) : null}
        </View>
      ) : (
        <View accessible accessibilityLabel={`${e.alt} (illustration coming soon)`} style={{ position: 'absolute', inset: 0, borderRadius: w && w < 160 ? 16 : 24, backgroundColor: 'rgba(255,255,255,0.35)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'center' } as any}>
          <IconUterus size={w && w < 160 ? Math.max(24, w * 0.35) : 56} color="rgba(142,36,69,0.25)" />
          {w >= 160 ? (
            <>
              <Text style={{ color: 'rgba(122,36,64,0.55)', fontSize: 13, textAlign: 'center', paddingHorizontal: 16, marginTop: 6 }}>Illustration coming soon</Text>
              <Text style={{ color: 'rgba(122,36,64,0.4)', fontSize: 11, textAlign: 'center', paddingHorizontal: 16, marginTop: 2 }}>{artFile(id, phase)}.png</Text>
            </>
          ) : null}
        </View>
      )}
    </View>
  );
}
