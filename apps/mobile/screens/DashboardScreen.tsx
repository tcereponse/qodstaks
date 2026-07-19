
import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { Cpu, Activity, Zap, HardDrive, Terminal } from 'lucide-react-native';

export default function DashboardScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        <Text style={styles.title}>REAL-TIME TELEMETRY</Text>

        {/* Main Status Block */}
        <View style={styles.statCard}>
          <View style={styles.cardHeader}>
            <Activity color="#3FB950" size={16} />
            <Text style={styles.cardTitle}>ATOMIC FUSION STATUS</Text>
          </View>
          <Text style={styles.statusMain}>OPTIMIZED</Text>
          <Text style={styles.statusSub}>All systems functioning within normal parameters.</Text>
        </View>

        {/* Grid Stats */}
        <View style={styles.grid}>
          <View style={styles.miniCard}>
            <Cpu color="#FF6B35" size={20} />
            <Text style={styles.miniLabel}>CPU LOAD</Text>
            <Text style={styles.miniValue}>12.4%</Text>
          </View>
          <View style={styles.miniCard}>
            <Zap color="#FFD700" size={20} />
            <Text style={styles.miniLabel}>RAM USAGE</Text>
            <Text style={styles.miniValue}>4.2 GB</Text>
          </View>
        </View>

        <View style={[styles.grid, { marginTop: 15 }]}>
          <View style={styles.miniCard}>
            <HardDrive color="#C9D1D9" size={20} />
            <Text style={styles.miniLabel}>LATENCY</Text>
            <Text style={styles.miniValue}>42 MS</Text>
          </View>
          <View style={styles.miniCard}>
            <Terminal color="#8B949E" size={20} />
            <Text style={styles.miniLabel}>UPTIME</Text>
            <Text style={styles.miniValue}>14H 21M</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <Text style={[styles.title, { marginTop: 30 }]}>SYSTEM LOGS</Text>
        <View style={styles.logCard}>
          <Text style={styles.logText}>[17:08] INFO: Tiger Gateway Link Established</Text>
          <Text style={styles.logText}>[17:08] INFO: Services starting in non-interactive mode</Text>
          <Text style={[styles.logText, { color: '#FFD700' }]}>[17:06] WARN: Multiple instances detected</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D1117' },
  content: { padding: 20 },
  title: { color: '#8B949E', fontSize: 10, fontWeight: 'bold', marginBottom: 15, letterSpacing: 2 },
  statCard: { backgroundColor: '#161B22', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#30363D', marginBottom: 20 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  cardTitle: { color: '#8B949E', fontSize: 9, fontWeight: 'bold', marginLeft: 8, letterSpacing: 1 },
  statusMain: { color: '#3FB950', fontSize: 24, fontWeight: 'bold', letterSpacing: -1 },
  statusSub: { color: '#8B949E', fontSize: 11, marginTop: 4 },
  grid: { flexDirection: 'row', gap: 15 },
  miniCard: { flex: 1, backgroundColor: '#161B22', borderRadius: 12, padding: 15, borderWidth: 1, borderColor: '#30363D', alignItems: 'center' },
  miniLabel: { color: '#8B949E', fontSize: 8, fontWeight: 'bold', marginTop: 8, letterSpacing: 1 },
  miniValue: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold', marginTop: 4 },
  logCard: { backgroundColor: '#0D1117', borderRadius: 12, padding: 15, borderWidth: 1, borderColor: '#30363D' },
  logText: { color: '#C9D1D9', fontSize: 9, fontFamily: 'monospace', marginBottom: 4 }
});
