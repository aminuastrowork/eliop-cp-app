import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ShieldCheck } from 'lucide-react-native';
import { useEliop } from '../../context/EliopContext';
import { COLORS, FONTS, RADII } from '../../theme/tokens';
import { ResponsiveModal } from './ResponsiveModal';

export function DeviceResetModal() {
  const { isDeviceModalOpen, setDeviceModalOpen, deviceName, updateDeviceName } = useEliop();
  const [newDevice, setNewDevice] = useState(deviceName);
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (newDevice.trim()) {
      await updateDeviceName(newDevice.trim(), reason);
    }
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setReason('');
      setDeviceModalOpen(false);
    }, 900);
  };

  return (
    <ResponsiveModal
      visible={isDeviceModalOpen}
      onClose={() => setDeviceModalOpen(false)}
      title="Request Device Change"
      subtitle="Bind your attendance profile to a new verified workstation or phone."
      maxWidth={460}
    >
      <View style={styles.currentBox}>
        <ShieldCheck size={18} color={COLORS.emerald} />
        <Text style={styles.currentText}>
          Current verified device: <Text style={styles.bold}>{deviceName}</Text>
        </Text>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>New Device Label</Text>
        <TextInput
          value={newDevice}
          onChangeText={setNewDevice}
          placeholder="e.g. MacBook Air M3 / Pixel 8"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Reason for Reset</Text>
        <TextInput
          value={reason}
          onChangeText={setReason}
          placeholder="e.g. Switched primary work laptop"
          placeholderTextColor={COLORS.textMuted}
          multiline
          numberOfLines={3}
          style={[styles.input, styles.textArea]}
        />
      </View>

      {submitted ? (
        <View style={styles.successBanner}>
          <Text style={styles.successText}>
            Device verification updated and saved.
          </Text>
        </View>
      ) : (
        <View style={styles.actions}>
          <Pressable onPress={() => setDeviceModalOpen(false)} style={styles.cancelBtn}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
          <Pressable onPress={handleSubmit} style={styles.submitBtn}>
            <Text style={styles.submitText}>Submit & Verify</Text>
          </Pressable>
        </View>
      )}
    </ResponsiveModal>
  );
}

const styles = StyleSheet.create({
  currentBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.emeraldSoft,
    borderWidth: 1,
    borderColor: COLORS.emeraldBorder,
    borderRadius: RADII.md,
    padding: 12,
    marginBottom: 16,
  },
  currentText: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textPrimary,
    flex: 1,
  },
  bold: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
  },
  field: {
    marginBottom: 14,
  },
  label: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  input: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
  },
  textArea: {
    minHeight: 84,
    textAlignVertical: 'top',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 6,
  },
  cancelBtn: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
  },
  cancelText: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  submitBtn: {
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: RADII.md,
    backgroundColor: COLORS.navy,
    justifyContent: 'center',
  },
  submitText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 14,
    color: COLORS.textInverse,
  },
  successBanner: {
    backgroundColor: COLORS.emeraldSoft,
    borderColor: COLORS.emeraldBorder,
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: 12,
    alignItems: 'center',
  },
  successText: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.emeraldDark,
  },
});
