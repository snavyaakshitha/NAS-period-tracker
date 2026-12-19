import React, { useState } from 'react';
import { Image, PixelRatio, Pressable, Text, View, ViewStyle, StyleProp } from 'react-native';
import { IconUterus } from '../v3/icons';
import { ART, ArtEntry, ArtId, artFile, Hotspot, PhaseKey } from './registry';

/**
 * Shows one illustration from the registry, with optional tappable hotspots drawn on top in code.
 * Until the real image is ready, a soft placeholder keeps the layout (same aspect ratio).
 */
export function Art({ id, phase, width, style, onHotspot, selected, showSpots = true }: {
  id: ArtId; phase?: PhaseKey; width?: number; style?: StyleProp<ViewStyle>;
  onHotspot?: (h: Hotspot) => void; selected?: string; showSpots?: boolean;
}) {
  const e: ArtEntry = ART[id];
  const [w, setW] = useState(width ?? 0);
  const size = w * PixelRatio.get() > 900 ? 'l' : 'm';
  const uri = `art/${artFile(id, phase)}-${size}.webp`;
  return (
    <View style={[{ width: width ?? '100%', aspectRatio: e.aspect }, style]} onLayout={(ev) => setW(ev.nativeEvent.layout.width)}>
      {e.ready ? (
        <Image source={{ uri }} accessibilityLabel={e.alt} resizeMode="contain" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' } as any} />
      ) : (
        <View accessible accessibilityLabel={e.alt} style={{ position: 'absolute', inset: 0, borderRadius: w && w < 160 ? 16 : 24, backgroundColor: 'rgba(255,255,255,0.35)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'center' } as any}>
          <IconUterus size={w && w < 160 ? Math.max(24, w * 0.35) : 56} color="rgba(142,36,69,0.25)" />
          {w >= 160 ? <Text style={{ color: 'rgba(122,36,64,0.5)', fontSize: 13, textAlign: 'center', paddingHorizontal: 16, marginTop: 6 }}>Illustration coming soon</Text> : null}
        </View>
      )}
      {e.ready && showSpots && onHotspot && e.hotspots?.map((h, i) => (
        <Pressable key={h.id} accessibilityRole="button" accessibilityLabel={h.label} onPress={() => onHotspot(h)} hitSlop={10}
          style={{ position: 'absolute', left: `${h.x * 100}%`, top: `${h.y * 100}%`, width: 28, height: 28, marginLeft: -14, marginTop: -14, borderRadius: 14,
            backgroundColor: selected === h.id ? '#8E2445' : 'rgba(255,255,255,0.85)', borderWidth: 1.5, borderColor: '#8E2445', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 12, fontWeight: '700', color: selected === h.id ? '#fff' : '#8E2445' }}>{i + 1}</Text>
        </Pressable>
      ))}
    </View>
  );
}
