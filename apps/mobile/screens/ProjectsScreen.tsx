
import React, { useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, SafeAreaView } from 'react-native';
import { useProjectStore } from '../store/useProjectStore';

export default function ProjectsScreen() {
  const { projects, fetchProjects, openInIde } = useProjectStore();

  useEffect(() => {
    fetchProjects();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>PROJECT REPOSITORY</Text>
      <FlatList
        data={projects}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View>
              <Text style={styles.projName}>{item.name}</Text>
              <Text style={styles.projPath}>{item.path}</Text>
            </View>
            <View style={styles.actions}>
              <TouchableOpacity onPress={() => openInIde(item.path, 'vscode')} style={styles.actionBtn}>
                <Text style={styles.actionText}>VSCODE</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => openInIde(item.path, 'cursor')} style={[styles.actionBtn, { backgroundColor: '#30363D' }]}>
                <Text style={styles.actionText}>CURSOR</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => openInIde(item.path, 'antigravity')} style={[styles.actionBtn, { backgroundColor: '#7928CA' }]}>
                <Text style={styles.actionText}>ANTIGRAVITY</Text>
              </TouchableOpacity>
            </View>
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
  projName: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },
  projPath: { color: '#484F58', fontSize: 10, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 15 },
  actionBtn: { paddingHorizontal: 15, paddingVertical: 8, backgroundColor: '#FF6B35', borderRadius: 6 },
  actionText: { color: '#FFFFFF', fontSize: 10, fontWeight: 'bold' }
});
