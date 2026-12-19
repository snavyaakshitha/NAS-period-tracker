import React, { useState } from 'react';
import { ActivityIndicator, Pressable, TextInput, View } from 'react-native';
import { c, sans } from './tokens';
import { Ui } from './type';
import { Primary } from './ui';
import { useCloud } from '../cloud/CloudProvider';

/** Email + password in one step: the first time it creates your account, after that it signs you in. */
export function EmailForm({ onSignedIn }: { onSignedIn?: () => void }) {
  const cloud = useCloud();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const field = { height: 52, borderRadius: 14, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface, paddingHorizontal: 16, fontSize: 17, color: c.ink, fontFamily: sans } as const;

  const go = async () => { setBusy(true); setNote(null); const ok = await cloud.signInEmail(email, pw); setBusy(false); if (ok) onSignedIn?.(); };
  const forgot = async () => { if (!email.trim()) { setNote('Type your email first, then tap this again.'); return; } if (await cloud.resetPassword(email)) setNote('Check your inbox for a link to set a new password.'); };

  return (
    <View style={{ gap: 10 }}>
      <TextInput value={email} onChangeText={setEmail} placeholder="Email" placeholderTextColor={c.inkFaint} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" textContentType="username" autoComplete="email" accessibilityLabel="Email" style={field} />
      <TextInput value={pw} onChangeText={setPw} placeholder="Password" placeholderTextColor={c.inkFaint} secureTextEntry textContentType="password" autoComplete="password" accessibilityLabel="Password" onSubmitEditing={go} style={field} />
      {busy ? <View style={{ height: 54, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={c.ink} /></View> : <Primary label="Continue" onPress={go} />}
      <Ui size={13} color={c.inkSoft} style={{ textAlign: 'center' }}>New here? This creates your account. Already have one? It signs you in.</Ui>
      {cloud.error ? <Ui size={13} color={c.rose} style={{ textAlign: 'center' }}>{cloud.error}</Ui> : null}
      {note ? <Ui size={13} color={c.sage} style={{ textAlign: 'center' }}>{note}</Ui> : null}
      <Pressable onPress={forgot} accessibilityRole="button" style={{ alignSelf: 'center', minHeight: 40, justifyContent: 'center' }}>
        <Ui size={14} color={c.inkSoft} style={{ textDecorationLine: 'underline' }}>Forgot password?</Ui>
      </Pressable>
    </View>
  );
}
