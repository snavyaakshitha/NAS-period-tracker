import React from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { c } from './tokens';
import { Label, Say, Ui } from './type';
import { MonogramTile } from '../v3/icons';
import { Title } from '../v3/type';

const ShareIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Path d="M12 3v12M7.5 7.5L12 3l4.5 4.5" stroke={c.ink} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M8 10H6.5A1.5 1.5 0 005 11.5v8A1.5 1.5 0 006.5 21h11a1.5 1.5 0 001.5-1.5v-8a1.5 1.5 0 00-1.5-1.5H16" stroke={c.ink} strokeWidth={1.7} strokeLinecap="round" />
  </Svg>
);
const AddIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Rect x={4} y={4} width={16} height={16} rx={4} stroke={c.ink} strokeWidth={1.7} />
    <Path d="M12 8.5v7M8.5 12h7" stroke={c.ink} strokeWidth={1.7} strokeLinecap="round" />
  </Svg>
);

function Step({ n, icon, title, sub }: { n: number; icon: React.ReactNode; title: string; sub: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center', paddingVertical: 14, borderTopWidth: n === 1 ? 0 : 1, borderTopColor: c.line }}>
      <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' }}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Ui size={16} weight="600">{title}</Ui>
        <Ui size={14} color={c.inkSoft} style={{ marginTop: 2 }}>{sub}</Ui>
      </View>
    </View>
  );
}

/** Shown in iPhone Safari: how to put monthlies on the Home Screen so it opens like an app. */
export function InstallGuide({ onSkip }: { onSkip: () => void }) {
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingHorizontal: 28, paddingTop: 72, paddingBottom: 40, justifyContent: 'space-between' }}>
      <View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><MonogramTile size={40} /><Title size={30} italic>monthlies</Title></View>
        <Say size={32} style={{ marginTop: 24, letterSpacing: -0.5 }}>Add monthlies to your Home Screen</Say>
        <Ui size={16} color={c.inkSoft} style={{ marginTop: 10 }}>It opens full screen like any other app, and works without internet.</Ui>
        <View style={{ marginTop: 26 }}>
          <Label>In Safari</Label>
          <Step n={1} icon={<ShareIcon />} title="Tap Share" sub="The square with an arrow, at the bottom of Safari." />
          <Step n={2} icon={<AddIcon />} title="Tap “Add to Home Screen”" sub="Scroll down the list if you don’t see it." />
          <Step n={3} icon={<MonogramTile size={28} />} title="Open monthlies from your Home Screen" sub="Your data stays in the app, private to you." />
        </View>
      </View>
      <Pressable onPress={onSkip} accessibilityRole="button" style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center' }}>
        <Ui size={15} color={c.inkSoft} style={{ textDecorationLine: 'underline' }}>Use it in Safari instead</Ui>
      </Pressable>
    </View>
  );
}
