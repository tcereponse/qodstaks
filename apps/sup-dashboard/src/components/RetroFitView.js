import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

// ── URL du backend Forge (port 3001)
const FORGE_API = Platform.OS === 'web'
  ? 'http://localhost:3001'
  : 'http://192.168.1.148:3001';

// ── Utilitaires de chemins (similaires à RetroView.tsx)
const normalizePath = (p) => p.replace(/[\\\/]+/g, '\\').toLowerCase();
const sanitizeProjectPath = (raw) => {
  let p = String(raw || '').trim();
  if (p.startsWith('file:///')) p = p.slice(8);
  else if (p.startsWith('file://')) p = p.slice(7);
  p = p.replace(/\//g, '\\');
  if (p.startsWith('\\') && p[1] !== '\\') p = p.slice(1);
  return p;
};

const RetroFitView = () => {
  const [projectLoaded, setProjectLoaded] = useState(false);
  const [projectPath, setProjectPath] = useState('E:\\Qodstaks\\staks-build\\project');
  const [searchText, setSearchText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [expandedFolders, setExpandedFolders] = useState({});
  const [nuclearProgress, setNuclearProgress] = useState(0);

  // ── États réels
  const [tree, setTree] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fileContent, setFileContent] = useState('');
  const [loadingFile, setLoadingFile] = useState(false);

  const toggleFolder = (folderPath) => {
    setExpandedFolders((prev) => ({ ...prev, [folderPath]: !prev[folderPath] }));
  };

  // ── SCAN RÉEL
  const handleScan = async () => {
    const cleanPath = sanitizeProjectPath(projectPath);
    if (!cleanPath) return;

    setLoading(true);
    try {
      const res = await fetch(`${FORGE_API}/api/scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: cleanPath }),
      });

      if (!res.ok) throw new Error(`Erreur ${res.status}`);
      const data = await res.json();

      setTree(data.tree || []);
      setProjectLoaded(true);
      setNuclearProgress(100);
      setProjectPath(cleanPath);
    } catch (err) {
      alert(`Erreur scan: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // ── LECTURE FICHIER RÉELLE
  const handleFileSelect = async (file) => {
    if (file.type === 'folder') {
      toggleFolder(file.path);
      return;
    }

    setSelectedFile(file);
    setLoadingFile(true);
    setFileContent('');

    try {
      const res = await fetch(`${FORGE_API}/api/read`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: file.path }),
      });

      if (!res.ok) throw new Error('Impossible de lire le fichier');
      const data = await res.json();
      setFileContent(data.content || '');
    } catch (err) {
      setFileContent(`// Erreur: ${err.message}`);
    } finally {
      setLoadingFile(false);
    }
  };

  const handleNew = () => {
    setProjectLoaded(false);
    setSelectedFile(null);
    setNuclearProgress(0);
    setTree([]);
    setFileContent('');
  };

  // ── MAPPING ICÔNES
  const getFileIcon = (name, isFolder) => {
    if (isFolder) return 'folder-outline';
    const ext = name.split('.').pop().toLowerCase();
    switch (ext) {
      case 'js':
      case 'jsx':
      case 'ts':
      case 'tsx': return 'logo-javascript';
      case 'json': return 'code-working-outline';
      case 'md': return 'document-text-outline';
      case 'css': return 'color-palette-outline';
      case 'html': return 'globe-outline';
      default: return 'document-outline';
    }
  };

  // ── RENDU RÉCURSIF DE L'ARBRE (réel)
  const renderTree = (nodes, depth = 0) => {
    return nodes.map((node) => {
      const isFolder = node.type === 'folder';
      const isExpanded = expandedFolders[node.path];
      const isSelected = selectedFile && selectedFile.path === node.path;

      // Filtre de recherche
      if (searchText && !node.name.toLowerCase().includes(searchText.toLowerCase())) {
        if (!isFolder || !node.children?.some(c => c.name.toLowerCase().includes(searchText.toLowerCase()))) {
          return null;
        }
      }

      return (
        <View key={node.path}>
          <TouchableOpacity
            style={[
              styles.fileItem,
              { paddingLeft: 12 + depth * 16 },
              isSelected && styles.fileItemSelected,
            ]}
            onPress={() => handleFileSelect(node)}
          >
            {isFolder && (
              <Ionicons
                name={isExpanded ? 'chevron-down' : 'chevron-forward'}
                size={12}
                color={COLORS.textMuted}
                style={{ marginRight: 4 }}
              />
            )}
            {!isFolder && <View style={{ width: 16 }} />}
            <Ionicons
              name={getFileIcon(node.name, isFolder)}
              size={14}
              color={isFolder ? '#F59E0B' : '#7A7A98'}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.fileName, isSelected && styles.fileNameSelected]} numberOfLines={1}>
              {node.name}
            </Text>
          </TouchableOpacity>
          {isFolder && isExpanded && node.children && renderTree(node.children, depth + 1)}
        </View>
      );
    });
  };

  // ── RENDU CODE
  const renderCodeContent = () => {
    if (loadingFile) {
      return (
        <View style={styles.loadingFile}>
          <ActivityIndicator size="small" color="#6C5CE7" />
          <Text style={styles.loadingFileText}>Lecture...</Text>
        </View>
      );
    }
    if (!fileContent && !selectedFile) return null;

    const lines = fileContent.split('\n');
    return lines.map((line, i) => (
      <View key={i} style={styles.codeLine}>
        <Text style={styles.lineNumber}>{i + 1}</Text>
        <Text style={styles.lineContent}>{line}</Text>
      </View>
    ));
  };

  return (
    <View style={styles.container}>
      {/* ═══ LEFT PANEL (Explorer) ═══ */}
      <View style={styles.leftPanel}>
        {/* Header */}
        <View style={styles.panelHeader}>
          <View style={styles.headerTitleRow}>
            <Ionicons name="id-card-outline" size={16} color="#14B8A6" />
            <Text style={styles.headerTitle}>RETRO-FIT</Text>
          </View>
          <View style={styles.sovereignBadge}>
            <Text style={styles.sovereignText}>◆ LIVE CONTEXT</Text>
          </View>
        </View>

        {/* Action buttons */}
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={handleScan}>
            <Ionicons name="refresh-outline" size={12} color="#14B8A6" />
            <Text style={styles.actionBtnText}>REFRESH</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionIconBtn} onPress={handleNew}>
            <Ionicons name="close-outline" size={14} color="#FF6B6B" />
          </TouchableOpacity>
        </View>

        {/* Status card */}
        <View style={styles.statusCard}>
          <Text style={styles.statusCardTitle}>
            {projectLoaded ? 'PROJET ACTIF' : 'AUCUN PROJET'}
          </Text>
          <Text style={styles.statusCardSub} numberOfLines={1}>
            {projectLoaded ? projectPath : 'Veuillez scanner un dossier'}
          </Text>
        </View>

        {/* Nuclear Console (Progress) */}
        <View style={styles.nuclearConsole}>
          <View style={styles.nuclearHeader}>
            <View style={styles.nuclearLabel}>
              <Text style={styles.nuclearPrompt}>{Platform.OS === 'web' ? '> ' : '>_'}</Text>
              <Text style={styles.nuclearTitle}>STATUS ENGINE</Text>
            </View>
            <Text style={styles.nuclearPercent}>{nuclearProgress}%</Text>
          </View>
          <View style={styles.nuclearBar}>
            <View style={[styles.nuclearBarFill, { width: `${nuclearProgress}%` }]} />
          </View>
        </View>

        {/* Search */}
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={14} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Filtrer les fichiers..."
            placeholderTextColor={COLORS.textMuted}
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>

        {/* File tree OR init screen */}
        {projectLoaded ? (
          <ScrollView style={styles.fileTree} showsVerticalScrollIndicator={false}>
            {renderTree(tree)}
          </ScrollView>
        ) : (
          <View style={styles.initSection}>
            <Ionicons name="folder-open-outline" size={44} color="#2A2A45" style={{ marginBottom: 12 }} />
            <Text style={styles.initTitle}>EXPLORATEUR NUCLEAR</Text>
            <Text style={styles.initSub}>Entrez le chemin absolu du projet sur le disque E:</Text>
            <View style={styles.pathInputContainer}>
              <TextInput
                style={styles.pathInput}
                value={projectPath}
                onChangeText={setProjectPath}
                placeholder="E:\Qodstaks\staks-build\..."
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
            <TouchableOpacity
              style={[styles.scannerBtn, loading && styles.scannerBtnDisabled]}
              onPress={handleScan}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <Text style={styles.scannerBtnText}>DÉMARRER LE SCAN</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* ═══ RIGHT PANEL (Code Editor) ═══ */}
      <View style={styles.rightPanel}>
        {selectedFile ? (
          <>
            <View style={styles.editorTabBar}>
              <View style={styles.editorTab}>
                <Ionicons
                  name={getFileIcon(selectedFile.name, false)}
                  size={13}
                  color="#7A7A98"
                />
                <Text style={styles.editorTabName}>{selectedFile.name}</Text>
              </View>
            </View>
            <ScrollView style={styles.codeArea} showsVerticalScrollIndicator={true}>
              {renderCodeContent()}
            </ScrollView>
          </>
        ) : (
          <View style={styles.emptyEditor}>
            <View style={styles.emptyEditorCenter}>
              <Ionicons name="code-slash" size={60} color="#1C1C35" />
              <Text style={styles.emptyEditorMsg}>SÉLECTIONNEZ UN FICHIER</Text>
              <Text style={styles.emptyEditorSub}>Visualisation directe du code généré par Forge</Text>
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

// ─── STYLES ───────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#08080F',
  },
  leftPanel: {
    width: 320,
    backgroundColor: '#0A0A14',
    borderRightWidth: 1,
    borderRightColor: '#1A1A2E',
    padding: 16,
    gap: 14,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    color: '#14B8A6',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  sovereignBadge: {
    backgroundColor: 'rgba(20, 184, 166, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(20, 184, 166, 0.2)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  sovereignText: {
    color: '#14B8A6',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#0D0D18',
    borderWidth: 1,
    borderColor: '#1C1C35',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flex: 1,
  },
  actionBtnText: {
    color: '#7A7A98',
    fontSize: 11,
    fontWeight: '700',
  },
  actionIconBtn: {
    width: 34,
    height: 34,
    backgroundColor: '#0D0D18',
    borderWidth: 1,
    borderColor: '#1C1C35',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusCard: {
    backgroundColor: '#0D0D1A',
    borderWidth: 1,
    borderColor: '#1C1C35',
    borderRadius: 10,
    padding: 14,
  },
  statusCardTitle: {
    color: '#F59E0B',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 4,
  },
  statusCardSub: {
    color: '#6A6A85',
    fontSize: 11,
    fontFamily: 'monospace',
  },
  nuclearConsole: {
    backgroundColor: '#0D0D1A',
    borderWidth: 1,
    borderColor: '#1C1C35',
    borderRadius: 10,
    padding: 14,
    gap: 8,
  },
  nuclearHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nuclearLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  nuclearPrompt: {
    color: '#14B8A6',
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  nuclearTitle: {
    color: '#EEEEF0',
    fontSize: 11,
    fontWeight: '800',
  },
  nuclearPercent: {
    color: '#7A7A98',
    fontSize: 12,
    fontWeight: '700',
  },
  nuclearBar: {
    height: 3,
    backgroundColor: '#1A1A2E',
    borderRadius: 2,
    overflow: 'hidden',
  },
  nuclearBarFill: {
    height: '100%',
    backgroundColor: '#14B8A6',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#0D0D18',
    borderWidth: 1,
    borderColor: '#1C1C35',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: {
    color: '#EEEEF0',
    fontSize: 12,
    flex: 1,
  },
  fileTree: {
    flex: 1,
  },
  fileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingRight: 8,
    borderRadius: 6,
  },
  fileItemSelected: {
    backgroundColor: 'rgba(108, 92, 231, 0.15)',
  },
  fileName: {
    color: '#9999AA',
    fontSize: 12,
    flex: 1,
  },
  fileNameSelected: {
    color: '#EEEEF0',
    fontWeight: '600',
  },
  initSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    gap: 8,
  },
  initTitle: {
    color: '#EEEEF0',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
  },
  initSub: {
    color: '#6A6A85',
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 10,
    lineHeight: 16,
  },
  pathInputContainer: {
    width: '100%',
    backgroundColor: '#0D0D18',
    borderWidth: 1,
    borderColor: '#1C1C35',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 8,
  },
  pathInput: {
    color: '#7A7A98',
    fontSize: 13,
    fontFamily: 'monospace',
  },
  scannerBtn: {
    width: '100%',
    backgroundColor: '#6C5CE7',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scannerBtnDisabled: {
    opacity: 0.6,
  },
  scannerBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  rightPanel: {
    flex: 1,
    backgroundColor: '#08080F',
  },
  editorTabBar: {
    height: 40,
    backgroundColor: '#0A0A12',
    borderBottomWidth: 1,
    borderBottomColor: '#1A1A2E',
  },
  editorTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    backgroundColor: '#101020',
    borderBottomWidth: 2,
    borderBottomColor: '#6C5CE7',
    height: '100%',
    alignSelf: 'flex-start',
  },
  editorTabName: {
    color: '#CCCCDD',
    fontSize: 12,
    fontWeight: '600',
  },
  codeArea: {
    flex: 1,
    backgroundColor: '#0C0C16',
  },
  codeLine: {
    flexDirection: 'row',
    minHeight: 22,
  },
  lineNumber: {
    width: 50,
    textAlign: 'right',
    paddingRight: 14,
    color: '#3A3A55',
    fontSize: 11,
    fontFamily: 'monospace',
    lineHeight: 22,
    backgroundColor: '#0A0A12',
  },
  lineContent: {
    flex: 1,
    color: '#AEAECE',
    fontSize: 12,
    fontFamily: 'monospace',
    lineHeight: 22,
    paddingLeft: 14,
    whiteSpace: 'pre',
  },
  loadingFile: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    gap: 10,
  },
  loadingFileText: {
    color: '#4A4A65',
    fontSize: 12,
  },
  emptyEditor: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyEditorCenter: {
    alignItems: 'center',
    gap: 16,
  },
  emptyEditorMsg: {
    color: '#2A2A45',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 2,
  },
  emptyEditorSub: {
    color: '#1A1A2E',
    fontSize: 11,
  },
});

export default RetroFitView;
