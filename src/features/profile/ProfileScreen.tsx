import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { Input } from '@/components/Input';
import { ScreenContainer } from '@/components/ScreenContainer';
import { control, radius, spacing } from '@/constants/theme';
import { pickProfilePhoto } from '@/features/account/pickProfilePhoto';
import { deleteAccount, logoutAccount, switchAccount, updateAccount, useAccounts } from '@/features/account/store';
import type { AccountProfile } from '@/features/account/types';
import { ConfirmActions } from '@/features/academics/parts';
import { useAppTheme } from '@/hooks/useAppTheme';
import { signOut } from '@/services/supabase/auth';

const emptyProfile: AccountProfile = {
  name: '',
  university: '',
  photo: null,
};

export function ProfileScreen() {
  const { colors } = useAppTheme();
  const { ready, error, accounts, active } = useAccounts();
  const [draft, setDraft] = useState<AccountProfile>(emptyProfile);
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!active) return;
    setDraft({
      name: active.name,
      university: active.university,
      photo: active.photo,
    });
    setSaved(false);
  }, [active?.id]);

  async function choosePhoto() {
    setFormError(null);
    setSaved(false);
    try {
      const photo = await pickProfilePhoto();
      if (photo) setDraft((current) => ({ ...current, photo }));
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'That photo could not be added.');
    }
  }

  async function logout() {
    setFormError(null);
    setSigningOut(true);
    const result = await signOut();
    setSigningOut(false);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    logoutAccount();
  }

  function saveProfile() {
    if (!active) return;
    const result = updateAccount(active.id, draft);
    setFormError(result);
    setSaved(result === null);
  }

  return (
    <ScreenContainer edges={['top', 'left', 'right']}>
      <Header title="Profile" subtitle="Your photo, name, and accounts on this device." />
      {error ? (
        <Card>
          <AppText tone="secondary">{error}</AppText>
        </Card>
      ) : null}

      {!ready ? (
        <Card>
          <AppText variant="label">Loading profile</AppText>
        </Card>
      ) : active ? (
        <Card>
          <View style={styles.identity}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={draft.photo ? 'Change profile photo' : 'Add profile photo'}
              onPress={() => void choosePhoto()}
              style={[styles.photoButton, { backgroundColor: colors.muted, borderColor: colors.accent }]}>
              {draft.photo ? (
                <Image accessibilityIgnoresInvertColors source={{ uri: draft.photo }} style={styles.photo} />
              ) : (
                <AppText variant="label" style={{ color: colors.primary }}>
                  Add photo
                </AppText>
              )}
            </Pressable>
            <View style={styles.identityCopy}>
              <AppText variant="heading">{draft.name || active.name}</AppText>
              {draft.university ? <AppText tone="secondary">{draft.university}</AppText> : null}
            </View>
          </View>
          <Button label={draft.photo ? 'Change photo' : 'Add photo'} variant="secondary" onPress={() => void choosePhoto()} />
          {draft.photo ? (
            <Button
              label="Remove photo"
              variant="secondary"
              onPress={() => {
                setDraft((current) => ({ ...current, photo: null }));
                setSaved(false);
              }}
            />
          ) : null}
          <Input label="Name" value={draft.name} onChangeText={(name) => setDraft((current) => ({ ...current, name }))} />
          <Input
            label="University"
            value={draft.university}
            onChangeText={(university) => setDraft((current) => ({ ...current, university }))}
            placeholder="Optional"
          />
          {formError ? <AppText tone="secondary">{formError}</AppText> : null}
          {saved ? <AppText tone="secondary">Profile saved on this device.</AppText> : null}
          <Button label="Save profile" onPress={saveProfile} />
          <Button label="Logout" variant="secondary" onPress={() => void logout()} loading={signingOut} />
        </Card>
      ) : (
        <Card>
          <AppText variant="label">You are signed out</AppText>
          <AppText tone="secondary">Login to open your profile, or create an account on this device.</AppText>
          <Button label="Login" onPress={() => router.push('/login')} />
          <Button label="Create account" variant="secondary" onPress={() => router.push('/register')} />
        </Card>
      )}

      <View style={styles.section}>
        <AppText variant="heading" accessibilityRole="header">
          Switch account
        </AppText>
        <Button label="Add account" onPress={() => router.push('/register')} />
        {accounts.filter((account) => account.id !== active?.id).length === 0 ? (
          <Card>
            <AppText variant="label">No other accounts</AppText>
            <AppText tone="secondary">Add an account to switch to it here.</AppText>
          </Card>
        ) : (
          accounts
            .filter((account) => account.id !== active?.id)
            .map((account) => {
            const confirming = pendingDeleteId === account.id;
            return (
              <Card key={account.id} style={styles.accountCard}>
                <View style={styles.identity}>
                  <View style={[styles.smallPhoto, { backgroundColor: colors.background, borderColor: colors.border }]}>
                    {account.photo ? (
                      <Image accessibilityIgnoresInvertColors source={{ uri: account.photo }} style={styles.smallImage} />
                    ) : (
                      <AppText variant="label" style={{ color: colors.primary }}>
                        {account.name.slice(0, 1).toUpperCase()}
                      </AppText>
                    )}
                  </View>
                  <View style={styles.identityCopy}>
                    <AppText variant="label">{account.name}</AppText>
                    {account.university ? <AppText variant="caption" tone="secondary">{account.university}</AppText> : null}
                  </View>
                </View>
                <Button
                  label={`Switch to ${account.name}`}
                  variant="secondary"
                  onPress={() => {
                    const result = switchAccount(account.id);
                    setFormError(result);
                    setPendingDeleteId(null);
                  }}
                />
                {confirming ? (
                  <ConfirmActions
                    message={`Delete ${account.name}? This removes the account and its grades from this device.`}
                    confirmLabel="Delete"
                    cancelLabel="Keep"
                    onConfirm={() => {
                      const result = deleteAccount(account.id);
                      setFormError(result);
                      setPendingDeleteId(null);
                    }}
                    onCancel={() => setPendingDeleteId(null)}
                  />
                ) : (
                  <Button
                    label="Delete account"
                    variant="secondary"
                    accessibilityLabel={`Delete ${account.name}`}
                    onPress={() => setPendingDeleteId(account.id)}
                  />
                )}
              </Card>
            );
          })
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  identityCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  photoButton: {
    width: 96,
    height: 96,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photo: {
    width: 96,
    height: 96,
  },
  smallPhoto: {
    width: control.minHeight,
    height: control.minHeight,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  smallImage: {
    width: control.minHeight,
    height: control.minHeight,
  },
  section: {
    gap: spacing.md,
  },
  accountCard: {
    gap: spacing.md,
  },
});
