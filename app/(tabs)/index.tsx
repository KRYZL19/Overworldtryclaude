import { StyleSheet, View } from 'react-native';
import OverworldMap3D from '@/components/OverworldMap3D';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">3D Overworld Map</ThemedText>
        <ThemedText style={styles.subtitle}>NYC • Rome • Ocean</ThemedText>
      </ThemedView>
      <OverworldMap3D />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    paddingTop: 60,
    alignItems: 'center',
    gap: 4,
    zIndex: 1,
  },
  subtitle: {
    fontSize: 14,
    opacity: 0.7,
  },
});
