import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../constants/theme';
import TabBar from '../components/TabBar';
import HomeScreen from './HomeScreen';
import TransactionsScreen from './TransactionsScreen';
import ReceiptScannerScreen from './ReceiptScannerScreen';

export default function MainScreen() {
  const [activeTab, setActiveTab] = useState('Home');

  const renderScreen = () => {
    switch (activeTab) {
      case 'Transactions':
        return <TransactionsScreen />;
      case 'Receipt':
        return <ReceiptScannerScreen />;
      default:
        return <HomeScreen onNavigate={setActiveTab} />;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.screen}>{renderScreen()}</View>
      <TabBar activeTab={activeTab} onTabPress={setActiveTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  screen: {
    flex: 1,
  },
});
