
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, SafeAreaView, Switch } from 'react-native';
import { gatewayService } from '../services/gatewayService';

export default function SkillsScreen() {
  const [skills, setSkills] = useState<any[]>([]);

  useEffect(() => {
    // We should have an API in the gateway to list skills
    // For now, let's pretend we fetch them
    setSkills([
      { id: '1', name: 'YouTube', description: 'Video search & transcripts', active: true },
      { id: '2', name: 'WhatsApp', description: 'Send automated messages', active: true },
      { id: '3', name: 'Windows Cmd', description: 'OS level execution', active: true }
    ]);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>ACTIVE ATOMIC SKILLS</Text>
      <FlatList
        data={skills}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.skillName}>{item.name}</Text>
                <Text style={styles.skillDesc}>{item.description}</Text>
              </View>
              <Switch
                value={item.active}
                trackColor={{ false: '#30363D', true: '#FF6B35' }}
                thumbColor={item.active ? '#FFFFFF' : '#8B949E'}
              />
            </View>
            <TouchableOpacity style={styles.testBtn}>
              <Text style={styles.testText}>RUN DIAGNOSTIC</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D1117', padding: 20 },
  title: { color: '#8B949E', fontSize: 10, fontWeight: 'bold', marginBottom: 20, letterSpacing: 2 },
  card: { backgroundColor: '#161B22', padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#30363D', marginBottom: 15 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  skillName: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },
  skillDesc: { color: '#8B949E', fontSize: 10, marginTop: 4 },
  testBtn: { backgroundColor: '#30363D', padding: 10, borderRadius: 6, alignItems: 'center' },
  testText: { color: '#C9D1D9', fontSize: 8, fontWeight: 'bold', letterSpacing: 1 }
});
