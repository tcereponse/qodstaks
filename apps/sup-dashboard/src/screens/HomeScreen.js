import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  StatusBar,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { PROJECTS } from '../constants/data';
import NuclearProtocol from '../components/NuclearProtocol';
import RetroFitView from '../components/RetroFitView';
import NuclearPipelineConsole from '../components/NuclearPipelineConsole';

// ─── MAIN SCREEN ─────────────────────────────────────────
const HomeScreen = () => {
  const [selectedProject, setSelectedProject] = useState(PROJECTS[0]);
  const [chatText, setChatText] = useState('');
  const [activeTab, setActiveTab] = useState('App.js');
  const { width, height } = useWindowDimensions();

  // ─── TABS DATA ─────────
  const tabs = [
    { name: 'App.js', icon: 'logo-javascript' },
    { name: 'index.js', icon: 'document-text-outline' },
    { name: 'styles.js', icon: 'color-palette-outline' },
  ];

  // ─── SIDEBAR TOOLS ─────
  const sidebarTools = [
    { icon: 'grid-outline', label: 'Explorer', id: 'explorer' },
    { icon: 'search-outline', label: 'Recherche', id: 'search' },
    { icon: 'git-branch-outline', label: 'Git', id: 'git' },
    { icon: 'bug-outline', label: 'Debug', id: 'debug' },
    { icon: 'extensions-puzzle-outline', label: 'Extensions', id: 'ext' },
    { icon: 'cube-outline', label: 'Composants', id: 'components' },
  ];

  const [activeTool, setActiveTool] = useState('explorer');

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {/* ═══════════ TOP MENU BAR ═══════════ */}
      <View style={styles.menuBar}>
        <View style={styles.menuLeft}>
          {['File', 'Edit', 'Selection', 'View', 'Go', 'Run', 'Terminal', 'Help'].map((m) => (
            <TouchableOpacity key={m} style={styles.menuItem}>
              <Text style={styles.menuText}>{m}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* ═══════════ TABS BAR ═══════════ */}
      <View style={styles.tabsBar}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.name}
            style={[styles.tab, activeTab === tab.name && styles.tabActive]}
            onPress={() => setActiveTab(tab.name)}
          >
            <Ionicons
              name={tab.icon}
              size={14}
              color={activeTab === tab.name ? '#E8E8E8' : COLORS.textMuted}
            />
            <Text style={[styles.tabText, activeTab === tab.name && styles.tabTextActive]}>
              {tab.name}
            </Text>
            <TouchableOpacity style={styles.tabClose}>
              <Ionicons name="close" size={12} color={COLORS.textMuted} />
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
        <TouchableOpacity style={styles.tabAdd}>
          <Ionicons name="add" size={16} color={COLORS.textMuted} />
        </TouchableOpacity>
      </View>

      {/* ═══════════ MAIN BODY ═══════════ */}
      <View style={styles.body}>

        {/* ─── LEFT SIDEBAR (icons + projects) ─── */}
        <View style={styles.sidebar}>
          {/* Tools */}
          {sidebarTools.map((tool) => (
            <TouchableOpacity
              key={tool.id}
              style={[styles.sidebarBtn, activeTool === tool.id && styles.sidebarBtnActive]}
              onPress={() => setActiveTool(tool.id)}
            >
              <Ionicons
                name={tool.icon}
                size={22}
                color={activeTool === tool.id ? COLORS.white : COLORS.textMuted}
              />
              {activeTool === tool.id && <View style={styles.sidebarIndicator} />}
            </TouchableOpacity>
          ))}

          {/* Divider */}
          <View style={styles.sidebarDivider} />

          {/* Project icons in sidebar */}
          <ScrollView showsVerticalScrollIndicator={false} style={styles.sidebarProjects}>
            {PROJECTS.map((project) => (
              <TouchableOpacity
                key={project.id}
                style={[
                  styles.sidebarProjectBtn,
                  selectedProject.id === project.id && styles.sidebarProjectBtnActive,
                  selectedProject.id === project.id && { backgroundColor: project.bgColor },
                ]}
                onPress={() => setSelectedProject(project)}
              >
                <Ionicons
                  name={project.icon}
                  size={18}
                  color={selectedProject.id === project.id ? project.color : COLORS.textMuted}
                />
                {selectedProject.id === project.id && (
                  <View style={[styles.sidebarProjectIndicator, { backgroundColor: project.color }]} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={{ flex: 1 }} />
          <TouchableOpacity style={styles.sidebarBtn}>
            <Ionicons name="person-outline" size={22} color={COLORS.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.sidebarBtn}>
            <Ionicons name="settings-outline" size={22} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>

        {/* ─── CENTER AREA ─── */}
        <View style={styles.centerArea}>

          {/* Preview + Projects Row */}
          <View style={styles.mainContent}>

            {/* ── DYNAMIC CENTER CONTENT ── */}
            {selectedProject.id === '1' ? (
              /* AI Forge → Nuclear Protocol */
              <NuclearProtocol onInitiate={() => setSelectedProject(PROJECTS[4])} />
            ) : selectedProject.id === '3' ? (
              /* Retro-fit ID → RetroFit View */
              <RetroFitView />
            ) : selectedProject.id === '5' ? (
              /* Nuclear Console → Pipeline Console */
              <NuclearPipelineConsole onClose={() => setSelectedProject(PROJECTS[0])} />
            ) : (
              /* Other projects → Device Preview */
              <View style={styles.previewArea}>
                <View style={styles.previewInner}>
                  <View style={styles.deviceFrame}>
                    <View style={styles.deviceStatusBar}>
                      <Text style={styles.deviceTime}>9:41</Text>
                      <View style={styles.deviceNotch} />
                      <View style={styles.deviceIcons}>
                        <Ionicons name="cellular" size={12} color="#999" />
                        <Ionicons name="wifi" size={12} color="#999" />
                        <Ionicons name="battery-full" size={12} color="#999" />
                      </View>
                    </View>
                    <View style={styles.deviceContent}>
                      <View style={[styles.previewIcon, { backgroundColor: selectedProject.bgColor }]}>
                        <Ionicons name={selectedProject.icon} size={32} color={selectedProject.color} />
                      </View>
                      <Text style={styles.previewName}>{selectedProject.name}</Text>
                      <Text style={styles.previewDesc}>{selectedProject.description}</Text>
                      <View style={styles.previewProgress}>
                        <View style={styles.previewProgressHeader}>
                          <Text style={styles.previewProgressLabel}>Progression</Text>
                          <Text style={[styles.previewProgressVal, { color: selectedProject.color }]}>
                            {Math.round(selectedProject.progress * 100)}%
                          </Text>
                        </View>
                        <View style={styles.previewBar}>
                          <View style={[styles.previewBarFill, { width: `${selectedProject.progress * 100}%`, backgroundColor: selectedProject.color }]} />
                        </View>
                      </View>
                      <View style={styles.previewTags}>
                        {selectedProject.tags.map((tag, i) => (
                          <View key={i} style={[styles.previewTag, { backgroundColor: selectedProject.bgColor }]}>
                            <Text style={[styles.previewTagText, { color: selectedProject.color }]}>{tag}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            )}
          </View>

          {/* ═══════════ BOTTOM CHAT PANEL ═══════════ */}
          <View style={styles.chatPanel}>
            <View style={styles.chatHeader}>
              <View style={styles.chatHeaderLeft}>
                <TouchableOpacity style={styles.chatIconBtn}>
                  <Ionicons name="attach-outline" size={18} color={COLORS.textMuted} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.chatIconBtn}>
                  <Ionicons name="add" size={18} color={COLORS.textMuted} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.chatIconBtn}>
                  <Ionicons name="list-outline" size={18} color={COLORS.textMuted} />
                </TouchableOpacity>
              </View>
              <Text style={styles.chatTabTitle}>Untitled-1</Text>
              <TouchableOpacity style={styles.chatModeBtn}>
                <Ionicons name="sync-outline" size={14} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.chatInputRow}>
              <TextInput
                style={styles.chatInput}
                placeholder="Describe what to build next"
                placeholderTextColor={COLORS.textMuted}
                value={chatText}
                onChangeText={setChatText}
                multiline={false}
              />
            </View>

            <View style={styles.chatFooter}>
              <View style={styles.chatFooterLeft}>
                <TouchableOpacity style={styles.modelSelector}>
                  <Ionicons name="desktop-outline" size={14} color={COLORS.textSecondary} />
                  <Ionicons name="chevron-down" size={12} color={COLORS.textMuted} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.modelSelector}>
                  <Ionicons name="code-slash-outline" size={14} color={COLORS.textSecondary} />
                  <Ionicons name="chevron-down" size={12} color={COLORS.textMuted} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.gptBadge}>
                  <Text style={styles.gptText}>GPT-5.2</Text>
                  <Ionicons name="chevron-down" size={12} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>
              <View style={styles.chatFooterRight}>
                <TouchableOpacity style={styles.chatFooterIcon}>
                  <Ionicons name="radio-button-on-outline" size={16} color={COLORS.textSecondary} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.chatFooterIcon}>
                  <Ionicons name="build-outline" size={16} color={COLORS.textSecondary} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.sendBtn}>
                  <Ionicons name="send" size={16} color={COLORS.textSecondary} />
                  <Ionicons name="chevron-down" size={12} color={COLORS.textMuted} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* ═══════════ STATUS BAR (bottom) ═══════════ */}
      <View style={styles.statusBar}>
        <View style={styles.statusLeft}>
          <Ionicons name="git-branch-outline" size={12} color={COLORS.textMuted} />
          <Text style={styles.statusText}>main</Text>
          <Ionicons name="sync-outline" size={12} color={COLORS.textMuted} />
        </View>
        <View style={styles.statusRight}>
          <Text style={styles.statusText}>Ln 1, Col 1</Text>
          <Text style={styles.statusText}>UTF-8</Text>
          <Text style={styles.statusText}>JavaScript</Text>
        </View>
      </View>
    </View>
  );
};

// ─── STYLES ───────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000000',
  },

  // ═══ MENU BAR ═══
  menuBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 32,
    backgroundColor: '#0A0A12',
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1A2E',
    paddingTop: Platform.OS === 'ios' ? 40 : StatusBar.currentHeight || 0,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  menuItem: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  menuText: {
    color: '#888899',
    fontSize: 12,
    fontWeight: '500',
  },
  menuTitle: {
    color: '#555566',
    fontSize: 12,
    fontWeight: '600',
  },
  menuRight: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  windowBtn: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#2ECC71',
  },

  // ═══ TABS BAR ═══
  tabsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 36,
    backgroundColor: '#0A0A12',
    borderBottomWidth: 1,
    borderBottomColor: '#1A1A2E',
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    height: '100%',
    paddingHorizontal: 14,
    gap: 6,
    borderRightWidth: 1,
    borderRightColor: '#1A1A2E',
    backgroundColor: '#06060C',
  },
  tabActive: {
    backgroundColor: '#101020',
    borderBottomWidth: 2,
    borderBottomColor: '#6C5CE7',
  },
  tabText: {
    color: '#555570',
    fontSize: 12,
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#CCCCDD',
  },
  tabClose: {
    marginLeft: 4,
    padding: 2,
  },
  tabAdd: {
    paddingHorizontal: 12,
    height: '100%',
    justifyContent: 'center',
  },

  // ═══ BODY ═══
  body: {
    flex: 1,
    flexDirection: 'row',
  },

  // ═══ SIDEBAR ═══
  sidebar: {
    width: 48,
    backgroundColor: '#06060C',
    alignItems: 'center',
    paddingVertical: 8,
    borderRightWidth: 1,
    borderRightColor: '#1A1A2E',
    gap: 4,
  },
  sidebarBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    position: 'relative',
  },
  sidebarBtnActive: {
    backgroundColor: '#12121E',
  },
  sidebarIndicator: {
    position: 'absolute',
    left: -4,
    width: 3,
    height: 20,
    borderRadius: 2,
    backgroundColor: '#6C5CE7',
  },
  sidebarDivider: {
    width: 24,
    height: 1,
    backgroundColor: '#1A1A2E',
    marginVertical: 6,
    alignSelf: 'center',
  },
  sidebarProjects: {
    maxHeight: 260,
  },
  sidebarProjectBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    marginBottom: 4,
    position: 'relative',
    alignSelf: 'center',
  },
  sidebarProjectBtnActive: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  sidebarProjectIndicator: {
    position: 'absolute',
    left: -6,
    width: 3,
    height: 16,
    borderRadius: 2,
  },

  // ═══ CENTER AREA ═══
  centerArea: {
    flex: 1,
    flexDirection: 'column',
  },

  mainContent: {
    flex: 1,
    flexDirection: 'row',
  },

  // ═══ PREVIEW ═══
  previewArea: {
    flex: 1,
    backgroundColor: '#08080F',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  previewInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceFrame: {
    width: 280,
    backgroundColor: '#0C0C18',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#1C1C35',
    overflow: 'hidden',
    paddingBottom: 16,
  },
  deviceStatusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 6,
  },
  deviceTime: {
    color: '#777',
    fontSize: 12,
    fontWeight: '600',
  },
  deviceNotch: {
    width: 80,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#000',
  },
  deviceIcons: {
    flexDirection: 'row',
    gap: 4,
  },
  deviceContent: {
    padding: 24,
    alignItems: 'center',
    gap: 14,
  },
  previewIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewName: {
    color: '#EEEEF0',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  previewDesc: {
    color: '#7A7A98',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  previewProgress: {
    width: '100%',
    gap: 6,
  },
  previewProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  previewProgressLabel: {
    color: '#4A4A65',
    fontSize: 11,
  },
  previewProgressVal: {
    fontSize: 12,
    fontWeight: '700',
  },
  previewBar: {
    height: 3,
    backgroundColor: '#1A1A2E',
    borderRadius: 2,
    overflow: 'hidden',
  },
  previewBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  previewTags: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  previewTag: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  previewTagText: {
    fontSize: 11,
    fontWeight: '600',
  },

  // ═══ CHAT PANEL ═══
  chatPanel: {
    backgroundColor: '#0A0A14',
    borderTopWidth: 1,
    borderTopColor: '#1A1A2E',
    paddingHorizontal: 14,
    paddingBottom: 6,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1A2E',
  },
  chatHeaderLeft: {
    flexDirection: 'row',
    gap: 4,
  },
  chatIconBtn: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
  },
  chatTabTitle: {
    color: '#888899',
    fontSize: 12,
    fontWeight: '500',
    fontStyle: 'italic',
  },
  chatModeBtn: {
    padding: 4,
  },
  chatInputRow: {
    paddingVertical: 10,
  },
  chatInput: {
    color: '#EEEEF0',
    fontSize: 14,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  chatFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  chatFooterLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modelSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 6,
  },
  gptBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#12121E',
    borderRadius: 6,
  },
  gptText: {
    color: '#AAAACC',
    fontSize: 12,
    fontWeight: '600',
    // fontFamily: 'monospace',
  },
  chatFooterRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chatFooterIcon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  sendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#12121E',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },

  // ═══ STATUS BAR ═══
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 22,
    backgroundColor: '#6C5CE7',
    paddingHorizontal: 12,
  },
  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statusText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '500',
  },
});

export default HomeScreen;
