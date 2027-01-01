import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { COLORS, FONTS, RADII } from '../../theme/tokens';
import { ResponsiveModal } from './ResponsiveModal';

interface DeclineReasonModalProps {
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  onConfirmDecline: (reason: string) => Promise<void>;
}

export function DeclineReasonModal({
  visible,
  title,
  subtitle,
  onClose,
  onConfirmDecline,
}: DeclineReasonModalProps) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    const trimmed = reason.trim();
    if (!trimmed) {
      setError('Please enter a reason before declining.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await onConfirmDecline(trimmed);
      setReason('');
      onClose();
    } catch (e: any) {
      setError(e?.message || 'Could not decline request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ResponsiveModal
      visible={visible}
      onClose={() => {
        setError('');
        setReason('');
        onClose();
      }}
      title={title}
      subtitle={subtitle}
      maxWidth={440}
    >
      <View style={styles.field}>
        <Text style={styles.label}>Reason for Decline (required)</Text>
        <TextInput
          value={reason}
          onChangeText={(v) => {
            setReason(v);
            if (error) setError('');
          }}
          placeholder="Explain why this request is declined..."
          placeholderTextColor={COLORS.textMuted}
          multiline
          numberOfLines={3}
          style={styles.input}
          autoFocus
        />
      </View>

      {!!error && <Text style={styles.error}>{error}</Text>}

      <View style={styles.actions}>
        <Pressable onPress={onClose} style={styles.cancelBtn}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
        <Pressable
          onPress={handleSubmit}
          disabled={submitting}
          style={[styles.declineBtn, submitting && { opacity: 0.6 }]}
        >
          <Text style={styles.declineText}>
            {submitting ? 'Declining...' : 'Confirm Decline'}
          </Text>
        </Pressable>
      </View>
    </ResponsiveModal>
  );
}

const styles = StyleSheet.create({
  field: { marginBottom: 12 },
  label: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  input: {
    minHeight: 88,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
    textAlignVertical: 'top',
  },
  error: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.rose,
    marginBottom: 10,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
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
  declineBtn: {
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: RADII.md,
    backgroundColor: COLORS.rose,
    justifyContent: 'center',
  },
  declineText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 14,
    color: COLORS.textInverse,
  },
});
