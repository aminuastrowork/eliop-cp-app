import React from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AnimatedLogoLoader } from './src/components/common/AnimatedLogoLoader';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { EliopProvider, useEliop } from './src/context/EliopContext';
import { COLORS } from './src/theme/tokens';
import { AppShell } from './src/components/shell/AppShell';
import { LogTaskModal } from './src/components/modals/LogTaskModal';
import { DeviceResetModal } from './src/components/modals/DeviceResetModal';
import { EmployeeDetailModal } from './src/components/modals/EmployeeDetailModal';
import { GlobalSearchModal } from './src/components/modals/GlobalSearchModal';
import { ProfileModal } from './src/components/modals/ProfileModal';
import { AdminScreen } from './src/screens/AdminScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { AttendanceScreen } from './src/screens/AttendanceScreen';
import { HRScreen } from './src/screens/HRScreen';
import { CRMScreen } from './src/screens/CRMScreen';
import { ParticipantsScreen } from './src/screens/ParticipantsScreen';
import { OKRScreen } from './src/screens/OKRScreen';
import { BoardsScreen } from './src/screens/BoardsScreen';
import { WorkplanScreen } from './src/screens/WorkplanScreen';
import { SocialScreen } from './src/screens/SocialScreen';
import { EmptyModuleScreen } from './src/screens/EmptyModuleScreen';

function EliopRouter() {
  const { isReady, isAuthenticated, activeModule } = useEliop();

  if (!isReady) {
    return (
      <View style={styles.loader}>
        <AnimatedLogoLoader size="lg" label="Loading ELIOP..." />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  const renderScreen = () => {
    switch (activeModule) {
      case 'dashboard':
        return <DashboardScreen />;
      case 'attendance':
        return <AttendanceScreen />;
      case 'hr':
        return <HRScreen />;
      case 'crm':
        return <CRMScreen />;
      case 'participants':
        return <ParticipantsScreen />;
      case 'okr':
        return <OKRScreen />;
      case 'board':
        return <BoardsScreen />;
      case 'workplan':
        return <WorkplanScreen />;
      case 'social':
        return <SocialScreen />;
      case 'admin':
        return <AdminScreen />;
      default:
        return <EmptyModuleScreen moduleId={activeModule} />;
    }
  };

  return (
    <AppShell>
      {renderScreen()}
      <LogTaskModal />
      <DeviceResetModal />
      <EmployeeDetailModal />
      <GlobalSearchModal />
      <ProfileModal />
    </AppShell>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.loader}>
        <AnimatedLogoLoader size="lg" label="Loading ELIOP..." />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <EliopProvider>
        <StatusBar style="dark" />
        <EliopRouter />
      </EliopProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
