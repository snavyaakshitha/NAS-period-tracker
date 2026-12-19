import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, View } from 'react-native';
import { c } from './tokens';
import { Say, Ui } from './type';
import { Primary } from './ui';
import { IconApple, Mark } from './icons';
import { useCloud } from '../cloud/CloudProvider';
import { EmailForm } from './EmailForm';

/** First screen: one tap to sign in, so your data always comes back. */
export function Welcome({ onNext }: { onNext: () => void }) {
  const cloud = useCloud();
  const [waiting, setWaiting] = useState(false);
  const [useEmail, setUseEmail] = useState(false);

  // After sign-in the cloud copy is restored; if it had finished setup, the app moves on by itself.
  useEffect(() => { if (waiting && (cloud.state === 'synced' || cloud.state === 'error')) { setWaiting(false); onNext(); } }, [waiting, cloud.state, onNext]);

  const apple = async () => {
    if (!cloud.configured) { onNext(); return; }
    const ok = await cloud.signIn();
    if (ok) setWaiting(true);
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingHorizontal: 28, paddingTop: 96, paddingBottom: 40, justifyContent: 'space-between' }}>
      <View>
        <Mark size={52} />
        <Say size={36} style={{ marginTop: 28, letterSpacing: -0.6 }}>Know what your body is doing, every day.</Say>
        <Ui size={17} color={c.inkSoft} style={{ marginTop: 14 }}>Monthlies explains your cycle in plain words, and why you feel the way you do.</Ui>
      </View>
      <View>
        {waiting ? (
          <View style={{ height: 54, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10 }}><ActivityIndicator color={c.ink} /><Ui color={c.inkSoft}>Looking for your data…</Ui></View>
        ) : useEmail ? (
          <EmailForm onSignedIn={() => setWaiting(true)} />
        ) : (
          <>
            {Platform.OS === 'web' ? (
              <Primary label="Continue with email" onPress={() => setUseEmail(true)} />
            ) : (
              <>
                {Platform.OS === 'ios' && cloud.configured ? <AppleNativeButton onPress={apple} /> : <Primary dark label="Continue with Apple" icon={<IconApple size={19} />} onPress={apple} />}
                <View style={{ height: 10 }} />
                <Primary outline label="Continue with email" onPress={() => setUseEmail(true)} />
              </>
            )}
            <Ui size={13} color={c.inkSoft} style={{ textAlign: 'center', marginTop: 12 }}>Your data is backed up privately, so it comes back if you reinstall or change phones.</Ui>
            {cloud.error ? <Ui size={13} color={c.rose} style={{ textAlign: 'center', marginTop: 8 }}>{cloud.error}</Ui> : null}
          </>
        )}
        <Pressable onPress={() => (useEmail ? setUseEmail(false) : onNext())} accessibilityRole="button" style={{ alignSelf: 'center', marginTop: 18, minHeight: 44, justifyContent: 'center' }}>
          <Ui size={15} color={c.inkSoft} style={{ textDecorationLine: 'underline' }}>{useEmail ? 'Back' : 'Continue without backup'}</Ui>
        </Pressable>
      </View>
    </View>
  );
}

function AppleNativeButton({ onPress }: { onPress: () => void }) {
  // Apple's own button (required look for Sign in with Apple on iOS).
  const A = require('expo-apple-authentication');
  return (
    <A.AppleAuthenticationButton
      buttonType={A.AppleAuthenticationButtonType.CONTINUE}
      buttonStyle={A.AppleAuthenticationButtonStyle.BLACK}
      cornerRadius={14}
      style={{ width: '100%', height: 54 }}
      onPress={onPress}
    />
  );
}
