import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Bell, Camera, Fingerprint, KeyRound, Trash2 } from 'lucide-react-native';
import { useEliop } from '../../context/EliopContext';
import { COLORS, FONTS, RADII } from '../../theme/tokens';
import { StatusPill } from '../common/StatusPill';
import { ResponsiveModal } from './ResponsiveModal';

export function ProfileModal() {
  const {
    isProfileOpen,
    setProfileOpen,
    user,
    updateAvatarUri,
    changePassword,
    reminderEnabled,
    reminderStatus,
    biometricStatus,
    toggleWorkdayReminders,
    triggerTestReminder,
    testBiometricVerify,
  } = useEliop();

  const [bioTestMsg, setBioTestMsg] = useState('');

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwFeedback, setPwFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handlePickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setPwFeedback({
        ok: false,
        text: 'Media library permission is required to choose a profile picture.',
      });
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      await updateAvatarUri(result.assets[0].uri);
    }
  };

  const handleChangePassword = async () => {
    if (newPw !== confirmPw) {
      setPwFeedback({ ok: false, text: 'New password and confirmation do not match.' });
      return;
    }
    const res = await changePassword(currentPw, newPw);
    setPwFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setCurrentPw('');
      setNewPw('');
      setConfirmPw('');
    }
  };

  return (
    <ResponsiveModal
      visible={isProfileOpen}
      onClose={() => {
        setPwFeedback(null);
        setProfileOpen(false);
      }}
      title="My Profile"
      subtitle="Update your profile photo, password, and account role."
      maxWidth={480}
    >
      {/* Avatar & Identity */}
      <View style={styles.heroRow}>
        {user.avatarUri ? (
          <Image source={{ uri: user.avatarUri }} style={styles.avatarImg} />
        ) : (
          <View style={styles.avatarFallback}>
            <Text style={styles.avatarInitials}>{user.initials}</Text>
          </View>
        )}

        <View style={styles.identity}>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>
          <View style={styles.roleRow}>
            <StatusPill
              label={user.isAdmin ? 'Admin' : 'Staff'}
              tone={user.isAdmin ? 'emerald' : 'navy'}
            />
            <Text style={styles.position}>{user.role}</Text>
          </View>
        </View>
      </View>

      {/* Photo Actions */}
      <View style={styles.photoActions}>
        <Pressable
          onPress={handlePickImage}
          style={({ pressed }) => [styles.photoBtn, pressed && { opacity: 0.85 }]}
        >
          <Camera size={16} color={COLORS.navy} />
          <Text style={styles.photoBtnText}>
            {user.avatarUri ? 'Change Photo' : 'Upload Photo'}
          </Text>
        </Pressable>

        {user.avatarUri && (
          <Pressable
            onPress={() => updateAvatarUri(null)}
            style={({ pressed }) => [styles.removeBtn, pressed && { opacity: 0.85 }]}
          >
            <Trash2 size={15} color={COLORS.rose} />
            <Text style={styles.removeBtnText}>Remove</Text>
          </Pressable>
        )}
      </View>

      {/* Workday Check-In Reminders */}
      <View style={styles.sectionBox}>
        <View style={styles.sectionTitleRow}>
          <Bell size={15} color={COLORS.navy} />
          <Text style={styles.sectionTitle}>Workday Reminders (8:45 AM)</Text>
        </View>
        <Text style={styles.reminderMeta}>{reminderStatus}</Text>
        <View style={styles.photoActions}>
          <Pressable
            onPress={() => toggleWorkdayReminders(!reminderEnabled)}
            style={[
              styles.photoBtn,
              reminderEnabled && { backgroundColor: COLORS.emeraldSoft, borderColor: COLORS.emeraldBorder },
            ]}
          >
            <Text
              style={[
                styles.photoBtnText,
                reminderEnabled && { color: COLORS.emeraldDark },
              ]}
            >
              {reminderEnabled ? 'Reminders On' : 'Turn Reminders On'}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => triggerTestReminder()}
            style={styles.photoBtn}
          >
            <Text style={styles.photoBtnText}>Test Ring</Text>
          </Pressable>
        </View>
      </View>

      {/* Biometric / Fingerprint */}
      <View style={styles.sectionBox}>
        <View style={styles.sectionTitleRow}>
          <Fingerprint size={15} color={COLORS.navy} />
          <Text style={styles.sectionTitle}>Fingerprint Verification</Text>
        </View>
        <Text style={styles.reminderMeta}>{bioTestMsg || biometricStatus}</Text>
        <Pressable
          onPress={async () => {
            const msg = await testBiometricVerify();
            setBioTestMsg(msg);
          }}
          style={styles.photoBtn}
        >
          <Text style={styles.photoBtnText}>Test Fingerprint</Text>
        </Pressable>
      </View>

      {/* Change Password */}
      <View style={styles.sectionBox}>
        <View style={styles.sectionTitleRow}>
          <KeyRound size={15} color={COLORS.navy} />
          <Text style={styles.sectionTitle}>Change Password</Text>
        </View>

        <TextInput
          value={currentPw}
          onChangeText={setCurrentPw}
          placeholder="Current password"
          placeholderTextColor={COLORS.textMuted}
          secureTextEntry
          style={styles.input}
        />
        <TextInput
          value={newPw}
          onChangeText={setNewPw}
          placeholder="New password (min 6 chars)"
          placeholderTextColor={COLORS.textMuted}
          secureTextEntry
          style={styles.input}
        />
        <TextInput
          value={confirmPw}
          onChangeText={setConfirmPw}
          placeholder="Confirm new password"
          placeholderTextColor={COLORS.textMuted}
          secureTextEntry
          style={styles.input}
        />

        {pwFeedback && (
          <Text
            style={[
              styles.feedback,
              { color: pwFeedback.ok ? COLORS.emeraldDark : COLORS.rose },
            ]}
          >
            {pwFeedback.text}
          </Text>
        )}

        <Pressable
          onPress={handleChangePassword}
          style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.9 }]}
        >
          <Text style={styles.saveBtnText}>Update Password</Text>
        </Pressable>
      </View>
    </ResponsiveModal>
  );
}

const styles = StyleSheet.create({
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 14,
  },
  avatarImg: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: COLORS.emerald,
  },
  avatarFallback: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 22,
    color: COLORS.textInverse,
  },
  identity: {
    flex: 1,
    gap: 3,
  },
  name: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 17,
    color: COLORS.textPrimary,
  },
  email: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  position: {
    fontFamily: FONTS.medium,
    fontSize: 12.5,
    color: COLORS.textSecondary,
  },
  photoActions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  photoBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  photoBtnText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 13.5,
    color: COLORS.navy,
  },
  removeBtn: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.roseBorder,
    backgroundColor: COLORS.roseSoft,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  removeBtnText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 13,
    color: COLORS.rose,
  },
  sectionBox: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.background,
    padding: 14,
    gap: 10,
    marginBottom: 14,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  sectionTitle: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  reminderMeta: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    color: COLORS.textMuted,
  },
  roleSwitchRow: {
    flexDirection: 'row',
    gap: 8,
  },
  rolePill: {
    flex: 1,
    minHeight: 44,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rolePillActive: {
    backgroundColor: COLORS.navy,
    borderColor: COLORS.navy,
  },
  rolePillText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.md,
    paddingHorizontal: 12,
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
  },
  feedback: {
    fontFamily: FONTS.medium,
    fontSize: 13,
  },
  saveBtn: {
    minHeight: 44,
    borderRadius: RADII.md,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  saveBtnText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 14,
    color: COLORS.textInverse,
  },
});
