
import React, { useState } from 'react';
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  LayoutDashboard,
  MessageSquare,
  Bot,
  Folder,
  Settings,
  Mic,
  Terminal,
  Cpu,
  Layers,
  Zap
} from 'lucide-react-native';

import DashboardScreen from './screens/DashboardScreen';
import ChatScreen from './screens/ChatScreen';
import ProjectsScreen from './screens/ProjectsScreen';
import SkillsScreen from './screens/SkillsScreen';
import VoiceChatScreen from './screens/VoiceChatScreen';
import WizardScreen from './screens/WizardScreen';

export default function App() {
  const [view, setView] = useState('DASHBOARD');

  const renderContent = () => {
    switch (view) {
      case 'CHAT': return <ChatScreen />;
      case 'VOICE': return <VoiceChatScreen />;
      case 'PROJECTS': return <ProjectsScreen />;
      case 'SKILLS': return <SkillsScreen />;
      case 'WIZARD': return <WizardScreen />;
      default: return (
        <ScrollView style={styles.content}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>SYSTEM STATUS</Text>
            <View style={styles.statRow}>
              <Cpu color="#FF6B35" size={14} style={{ marginRight: 8 }} />
              <Text style={styles.statLabel}>CPU</Text>
              <Text style={styles.statValue}>12%</Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: '12%', backgroundColor: '#FF6B35' }]} />
            </View>
          </View>

          <View style={styles.actionGrid}>
            <TouchableOpacity onPress={() => setView('VOICE')} style={styles.actionBtn}>
              <Mic color="white" size={24} />
              <Text style={styles.btnText}>LIVE VOICE</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setView('PROJECTS')} style={styles.actionBtn}>
              <Folder color="white" size={24} />
              <Text style={styles.btnText}>PROJECTS</Text>
            </TouchableOpacity>
          </View>
          <View style={[styles.actionGrid, { marginTop: 15 }]}>
            <TouchableOpacity onPress={() => setView('SKILLS')} style={[styles.actionBtn, { backgroundColor: '#161B22', borderWidth: 1, borderColor: '#30363D' }]}>
              <Terminal color="#FF6B35" size={24} />
              <Text style={styles.btnText}>SKILLS</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setView('WIZARD')} style={[styles.actionBtn, { backgroundColor: '#30363D' }]}>
              <Bot color="white" size={24} />
              <Text style={styles.btnText}>WIZARD</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🐯 QOD V4</Text>
        <TouchableOpacity onPress={() => setView('DASHBOARD')}>
          <View style={styles.statusBadge}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>GATEWAY ONLINE</Text>
          </View>
        </TouchableOpacity>
      </View>

      {renderContent()}

      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => setView('DASHBOARD')} style={styles.navItem}>
          <LayoutDashboard color={view === 'DASHBOARD' ? '#FF6B35' : '#8B949E'} size={20} />
          <Text style={[styles.navText, view === 'DASHBOARD' && styles.navTextActive]}>HOME</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setView('CHAT')} style={styles.navItem}>
          <MessageSquare color={view === 'CHAT' ? '#FF6B35' : '#8B949E'} size={20} />
          <Text style={[styles.navText, view === 'CHAT' && styles.navTextActive]}>CHAT</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setView('VOICE')} style={styles.navItem}>
          <Mic color={view === 'VOICE' ? '#FF6B35' : '#8B949E'} size={20} />
          <Text style={[styles.navText, view === 'VOICE' && styles.navTextActive]}>VOICE</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setView('SKILLS')} style={styles.navItem}>
          <Zap color={view === 'SKILLS' ? '#FF6B35' : '#8B949E'} size={20} />
          <Text style={[styles.navText, view === 'SKILLS' && styles.navTextActive]}>SKILLS</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setView('PROJECTS')} style={styles.navItem}>
          <Folder color={view === 'PROJECTS' ? '#FF6B35' : '#8B949E'} size={20} />
          <Text style={[styles.navText, view === 'PROJECTS' && styles.navTextActive]}>PROJS</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D1117',
  },
  header: {
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#30363D',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(63, 185, 80, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(63, 185, 80, 0.3)',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#3FB950',
    marginRight: 6,
  },
  statusText: {
    color: '#3FB950',
    fontSize: 10,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  card: {
    backgroundColor: '#161B22',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#30363D',
    marginBottom: 20,
  },
  cardTitle: {
    color: '#8B949E',
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 15,
    letterSpacing: 2,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statLabel: {
    color: '#C9D1D9',
    fontSize: 12,
  },
  statValue: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#30363D',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  actionGrid: {
    flexDirection: 'row',
    gap: 15,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: '#FF6B35',
    height: 80,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
    letterSpacing: 1,
  },
  navBar: {
    height: 60,
    backgroundColor: '#161B22',
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#30363D',
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navText: {
    color: '#8B949E',
    fontSize: 10,
    fontWeight: 'bold',
  },
  navTextActive: {
    color: '#FF6B35',
  }
});
