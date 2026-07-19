import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

// ── URL du backend Forge (port 3001)
const FORGE_API = Platform.OS === 'web'
  ? 'http://localhost:3001'
  : 'http://192.168.1.148:3001';

// ─── PIPELINE STEPS ──────────────────────────────────────
const PIPELINE_STEPS = [
  { id: 1, label: 'Réception des directives Forge' },
  { id: 2, label: 'Initialisation du projet NUCLEAR' },
  { id: 3, label: 'Génération du Blueprint' },
  { id: 4, label: 'Blueprint validé' },
  { id: 5, label: 'Génération documentation & plan' },
  { id: 6, label: 'Documentation & planning validés' },
  { id: 7, label: 'Injection des skills physiques' },
  { id: 8, label: 'Génération Alpha-Skills (YAML)' },
  { id: 9, label: 'Construction du scaffold projet' },
  { id: 10, label: 'Phase documentation terminée' },
  { id: 11, label: 'Démarrage build final (staks-build)' },
  { id: 12, label: 'Projet final livré dans staks-build' },
  { id: 13, label: 'Autonomie: Audit specs vs build' },
  { id: 14, label: 'Autonomie: Création fichiers critiques' },
  { id: 15, label: 'Autonomie: Correction dépendances' },
  { id: 16, label: 'Autonomie: Génération .env.local' },
  { id: 17, label: 'Autonomie: Validation & rapport final' },
];

const NuclearPipelineConsole = ({ onClose }) => {
  const [progress, setProgress] = useState(0);
  const [activeStep, setActiveStep] = useState(1);
  const [logs, setLogs] = useState(['[SYSTEM] En attente d\'événements du pipeline...']);
  const [isConnected, setIsConnected] = useState(false);
  const logScrollRef = useRef(null);
  const esRef = useRef(null);

  // ── Connexion SSE au backend Forge
  useEffect(() => {
    console.log('[CONSOLE] Tentative de connexion SSE...');

    try {
      // Sur le Web, EventSource est natif. Sur Mobile, il faut parfois un polyfill, 
      // mais ici on cible surtout le localhost:19006 de l'utilisateur.
      const es = new EventSource(`${FORGE_API}/api/build/events`);
      esRef.current = es;

      es.onopen = () => {
        setIsConnected(true);
        setLogs((prev) => [...prev, '[SYSTEM] Connexion établie avec le backend Forge.']);
      };

      es.onerror = (e) => {
        setIsConnected(false);
        // On ne met pas d'erreur fatale car le backend peut ne pas envoyer d'event tant qu'un build n'est pas lancé
      };

      es.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.log) {
            const now = new Date();
            const ts = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
            setLogs((prev) => [...prev, `[${ts}] ${data.log}`]);
          }

          if (typeof data.progress === 'number') {
            setProgress(data.progress);
            // On fait avancer l'étape active proportionnellement
            const stepIndex = Math.floor((data.progress / 100) * PIPELINE_STEPS.length);
            setActiveStep(Math.max(1, Math.min(PIPELINE_STEPS.length, stepIndex + 1)));
          }

          if (data.status === 'done') {
            setProgress(100);
            setActiveStep(PIPELINE_STEPS.length);
            setLogs((prev) => [...prev, '[SUCCESS] Pipeline Nuclear terminé avec succès.']);
          }
        } catch (err) {
          console.error('[CONSOLE] Erreur parsing event:', err);
        }
      };
    } catch (err) {
      setLogs((prev) => [...prev, '[ERROR] Impossible d\'initialiser le flux d\'événements.']);
    }

    return () => {
      if (esRef.current) {
        esRef.current.close();
      }
    };
  }, []);

  // Auto-scroll logs
  useEffect(() => {
    if (logScrollRef.current) {
      logScrollRef.current.scrollToEnd({ animated: true });
    }
  }, [logs]);

  const handleClear = () => {
    setLogs(['[SYSTEM] Logs effacés.']);
    setProgress(0);
    setActiveStep(1);
  };

  // Progress dots visualization
  const dotsCount = 60;
  const filledDots = Math.floor((progress / 100) * dotsCount);
  const dotsString = '.'.repeat(dotsCount);

  return (
    <View style={styles.overlay}>
      <View style={styles.modal}>
        {/* ── HEADER ── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={[styles.headerPrompt, isConnected && { color: '#10B981' }]}>{isConnected ? '> ' : '>_'}</Text>
            <View>
              <Text style={styles.headerTitle}>NUCLEAR PIPELINE CONSOLE</Text>
              <Text style={styles.headerSub}>Documentation + Build live stream (Backend: {FORGE_API})</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.clearBtn} onPress={handleClear}>
              <Text style={styles.clearBtnText}>CLEAR</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Ionicons name="close" size={22} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView style={styles.scrollBody} showsVerticalScrollIndicator={true}>
          {/* ── PIPELINE PROGRESS ── */}
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressTitle}>PIPELINE PROGRESS</Text>
              <Text style={styles.progressPercent}>{progress}%</Text>
            </View>

            {/* Dots visualization */}
            <View style={styles.dotsRow}>
              <Text style={styles.dotsLabel}>0%</Text>
              <View style={styles.dotsWrapper}>
                <Text style={styles.dotsText} numberOfLines={1}>
                  <Text style={{ color: '#6C5CE7' }}>{dotsString.substring(0, filledDots)}</Text>
                  <Text style={{ color: '#2A2A45' }}>{dotsString.substring(filledDots)}</Text>
                </Text>
              </View>
              <Text style={styles.dotsLabel}>100%</Text>
            </View>

            {/* Progress bar */}
            <View style={styles.progressBar}>
              <View style={[styles.progressBarFill, { width: `${Math.max(progress, 1)}%` }]} />
            </View>

            {/* Active step */}
            <Text style={styles.activeStepText}>
              {progress === 100 ? '✓ Terminé' : `Étape active: ${PIPELINE_STEPS[activeStep - 1]?.label || '...'}`}
            </Text>
          </View>

          {/* ── STEPS GRID ── */}
          <View style={styles.stepsGrid}>
            {PIPELINE_STEPS.map((step) => {
              const isActive = step.id === activeStep && progress < 100;
              const isComplete = step.id < activeStep || progress === 100;
              return (
                <View
                  key={step.id}
                  style={[
                    styles.stepCard,
                    isActive && styles.stepCardActive,
                    isComplete && styles.stepCardComplete,
                  ]}
                >
                  <View style={styles.stepIndicator}>
                    {isActive ? (
                      <ActivityDot />
                    ) : isComplete ? (
                      <Ionicons name="checkmark-circle" size={14} color="#10B981" />
                    ) : (
                      <View style={styles.stepDot} />
                    )}
                  </View>
                  <Text
                    style={[
                      styles.stepLabel,
                      isActive && styles.stepLabelActive,
                      isComplete && styles.stepLabelComplete,
                    ]}
                    numberOfLines={1}
                  >
                    {step.label}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* ── LIVE LOG ── */}
          <View style={styles.logSection}>
            <View style={styles.logHeader}>
              <Ionicons name="terminal-outline" size={14} color="#6A6A85" />
              <Text style={styles.logHeaderText}>REALTIME OUTPUT</Text>
            </View>
            <ScrollView
              ref={logScrollRef}
              style={styles.logScroll}
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}
            >
              {logs.map((line, i) => (
                <Text key={i} style={styles.logLine}>{line}</Text>
              ))}
            </ScrollView>
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

// Small animated dot for active step
const ActivityDot = () => {
  return (
    <View style={styles.activeDotOuter}>
      <View style={styles.activeDotInner} />
    </View>
  );
};

// ─── STYLES ───────────────────────────────────────────────
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(4, 4, 8, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Platform.OS === 'web' ? 40 : 20,
  },
  modal: {
    width: '100%',
    maxWidth: 960,
    maxHeight: '100%',
    backgroundColor: '#0C0C18',
    borderWidth: 1,
    borderColor: '#1C1C35',
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },

  // ── Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1A2E',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerPrompt: {
    color: '#6C5CE7',
    fontSize: 20,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  headerTitle: {
    color: '#EEEEF0',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  headerSub: {
    color: '#6A6A85',
    fontSize: 12,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  clearBtnText: {
    color: '#7A7A98',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  closeBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Scroll body
  scrollBody: {
    flex: 1,
    padding: 24,
  },

  // ── Progress section
  progressSection: {
    marginBottom: 24,
    gap: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTitle: {
    color: '#EEEEF0',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  progressPercent: {
    color: '#6C5CE7',
    fontSize: 20,
    fontWeight: '800',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dotsWrapper: {
    flex: 1,
  },
  dotsLabel: {
    color: '#4A4A65',
    fontSize: 11,
    fontFamily: 'monospace',
  },
  dotsText: {
    color: '#2A2A45',
    fontSize: 11,
    fontFamily: 'monospace',
    letterSpacing: 3,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#1A1A2E',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#6C5CE7',
    borderRadius: 3,
  },
  activeStepText: {
    color: '#9999BB',
    fontSize: 13,
    fontStyle: 'italic',
  },

  // ── Steps grid
  stepsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  stepCard: {
    width: '32%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#0A0A14',
    borderWidth: 1,
    borderColor: '#1C1C35',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  stepCardActive: {
    borderColor: '#6C5CE7',
    backgroundColor: '#110F25',
    shadowColor: '#6C5CE7',
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  stepCardComplete: {
    borderColor: 'rgba(16, 185, 129, 0.25)',
    backgroundColor: '#0A1410',
  },
  stepIndicator: {
    width: 18,
    alignItems: 'center',
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#3A3A55',
  },
  stepLabel: {
    color: '#7A7A98',
    fontSize: 12,
    flex: 1,
  },
  stepLabelActive: {
    color: '#EEEEF0',
    fontWeight: '700',
  },
  stepLabelComplete: {
    color: '#10B981',
    fontWeight: '600',
  },

  // ── Log section
  logSection: {
    backgroundColor: '#05050A',
    borderWidth: 1,
    borderColor: '#1A1A2E',
    borderRadius: 12,
    height: 220,
    overflow: 'hidden',
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1A2E',
    backgroundColor: '#0A0A14',
  },
  logHeaderText: {
    color: '#6A6A85',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  logScroll: {
    padding: 14,
  },
  logLine: {
    color: '#8A8AB0',
    fontSize: 12,
    fontFamily: 'monospace',
    lineHeight: 20,
    marginBottom: 2,
  },

  // ── Active Dot
  activeDotOuter: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(108, 92, 231, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeDotInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#6C5CE7',
  },
});

export default NuclearPipelineConsole;
