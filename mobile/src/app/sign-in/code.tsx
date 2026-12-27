import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Step } from '@/components/onboarding';
import { AppText, Button } from '@/components/ui';
import { Fonts, MinTapTarget, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useCopy, useLanguage } from '@/i18n';
import { announce } from '@/lib/announce';
import { useAuth } from '@/lib/auth';
import { codeFrom } from '@/lib/email-typo';
import { leaveSignIn } from '@/lib/finish-sign-in';
import { applyPendingOptIn } from '@/lib/newsletter';
import { sendEmailCode, verifyEmailCode, type SignInError } from '@/lib/sign-in';
import { track } from '@/lib/track';

const LENGTH = 6;
const RESEND_AFTER_S = 60; // matches auth.email.max_frequency in supabase/config.toml

export default function CodeStep() {
  const t = useTheme();
  const { finishOnboarding } = useAuth();
  const { language } = useLanguage();
  const { email = '' } = useLocalSearchParams<{ email: string }>();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<SignInError | null>(null);
  const copy = useCopy();
  const si = copy.signIn;
  const [noPaste, setNoPaste] = useState(false);
  const [focused, setFocused] = useState(false);
  const [wait, setWait] = useState(RESEND_AFTER_S);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const verify = async (value: string) => {
    setBusy(true);
    setError(null);
    const result = await verifyEmailCode(email, value);
    setBusy(false);
    if (result && result !== 'closed') {
      setError(result);
      announce(si.errors[result]);
      setCode('');
      return;
    }
    track('signed_in', { method: 'email' });
    applyPendingOptIn(language.code);
    finishOnboarding();
    leaveSignIn();
  };

  const onChange = (value: string) => {
    // A paste can bring spaces, or the email's whole line; typing brings one digit at a time.
    const digits = codeFrom(value) ?? value.replace(/\D/g, '').slice(0, LENGTH);
    setCode(digits);
    setNoPaste(false);
    if (digits.length === LENGTH && digits !== code) verify(digits);
  };

  const paste = async () => {
    const found = codeFrom(await Clipboard.getStringAsync().catch(() => ''));
    if (found) return onChange(found);
    setError(null);
    setNoPaste(true);
    announce(si.nothingToPaste);
  };

  const resend = async () => {
    setError(null);
    setWait(RESEND_AFTER_S);
    const result = await sendEmailCode(email);
    if (result && result !== 'closed') setError(result);
  };

  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Step
        actions={
          <>
            <Button label={si.pasteCode} onPress={paste} loading={busy} />
            <Button
              label={wait > 0 ? si.resendIn(wait) : si.resend}
              variant="plain"
              disabled={wait > 0}
              onPress={resend}
            />
          </>
        }>
        <AppText variant="title" accessibilityRole="header">
          {si.codeTitle}
        </AppText>
        {/* The address in full, with a way back: a typo is the likeliest reason no code comes. */}
        <View style={styles.sent}>
          <AppText muted style={styles.address}>
            {si.sentTo(email)}
          </AppText>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel={`${si.changeEmail}, ${si.emailLabel}`}
            style={styles.change}>
            <AppText variant="label" style={{ color: t.primary }}>
              {si.changeEmail}
            </AppText>
          </Pressable>
        </View>
        {/* One real field over six drawn boxes, so autofill, paste and VoiceOver see one input. */}
        <View>
          <View style={styles.boxes} accessible={false} importantForAccessibility="no-hide-descendants">
            {Array.from({ length: LENGTH }, (_, i) => {
              const next = focused && !busy && i === Math.min(code.length, LENGTH - 1);
              return (
                <View
                  key={i}
                  style={[
                    styles.box,
                    {
                      backgroundColor: code[i] ? t.accent : t.card,
                      borderColor: error ? t.destructive : next || code[i] ? t.primary : t.input,
                      borderWidth: next ? 2 : 1,
                    },
                  ]}>
                  <AppText maxFontSizeMultiplier={1.3} style={[styles.digit, { color: t.text }]}>
                    {code[i] ?? ''}
                  </AppText>
                </View>
              );
            })}
          </View>
          <TextInput
            value={code}
            onChangeText={onChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            editable={!busy}
            autoFocus
            caretHidden
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            accessibilityLabel={si.codeLabel}
            selectionColor="transparent"
            style={styles.field}
          />
        </View>
        <AppText variant="small" muted>
          {si.checkSpam}
        </AppText>
        {noPaste ? (
          <AppText variant="label" accessibilityLiveRegion="polite">
            {si.nothingToPaste}
          </AppText>
        ) : null}
        {error ? (
          <AppText variant="label" style={{ color: t.destructive }} accessibilityLiveRegion="polite">
            {si.errors[error]}
          </AppText>
        ) : null}
      </Step>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  sent: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: Spacing.two },
  address: { flexShrink: 1 },
  change: { minHeight: MinTapTarget, minWidth: MinTapTarget, justifyContent: 'center' },
  boxes: { flexDirection: 'row', gap: Spacing.two },
  box: {
    flex: 1,
    minHeight: 62,
    maxWidth: 64,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: { fontFamily: Fonts.semibold, fontSize: 26, lineHeight: 32, fontVariant: ['tabular-nums'] },
  field: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, color: 'transparent', fontSize: 16 },
});
