import { Platform } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';

export interface BiometricStatus {
  supported: boolean;
  enrolled: boolean;
  label: string;
}

export async function getBiometricStatus(): Promise<BiometricStatus> {
  if (Platform.OS === 'web') {
    return {
      supported: false,
      enrolled: false,
      label: 'Web browser (biometrics N/A)',
    };
  }

  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    if (!hasHardware) {
      return {
        supported: false,
        enrolled: false,
        label: 'No biometric hardware detected',
      };
    }

    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
    const hasFingerprint = types.includes(
      LocalAuthentication.AuthenticationType.FINGERPRINT
    );
    const kind = hasFingerprint ? 'Fingerprint' : 'Biometrics';

    return {
      supported: true,
      enrolled: isEnrolled,
      label: isEnrolled
        ? `${kind} ready`
        : `${kind} hardware found (not enrolled in device settings)`,
    };
  } catch {
    return {
      supported: false,
      enrolled: false,
      label: 'Biometric check unavailable',
    };
  }
}

export async function promptBiometricVerify(
  promptMessage = 'Verify fingerprint to confirm'
): Promise<{ ok: boolean; error?: string }> {
  if (Platform.OS === 'web') {
    return { ok: true };
  }

  try {
    const status = await getBiometricStatus();
    if (!status.supported || !status.enrolled) {
      // Allow fallback when hardware is missing or not enrolled
      return { ok: true };
    }

    const res = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel: 'Cancel',
      disableDeviceFallback: false,
    });

    if (res.success) {
      return { ok: true };
    }
    return {
      ok: false,
      error: res.error === 'user_cancel' ? 'Fingerprint verification cancelled.' : 'Fingerprint verification failed.',
    };
  } catch {
    return { ok: true };
  }
}
