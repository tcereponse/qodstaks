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
import { STACKS, STACK_CATEGORIES } from '../constants/stacks';
import { FEATURE_CATALOG, detectFeaturesFromPrompt } from '../constants/features';

// ── URL du backend Forge (port 3001)
const FORGE_API = Platform.OS === 'web'
  ? 'http://localhost:3001'
  : 'http://192.168.1.148:3001';

const NuclearProtocol = ({ onInitiate }) => {
  // ── ÉTATS DU WORKFLOW
  const [step, setStep] = useState(1); // 1: Directives, 2: Features, 3: Stacks, 3.5: Mode, 4: Loading/Result

  // Données du projet
  const [projectName, setProjectName] = useState('MY_CORE_GEN');
  const [directives, setDirectives] = useState('');
  const [selectedFeatures, setSelectedFeatures] = useState([]);
  const [selectedStack, setSelectedStack] = useState(null);
  const [selectedMode, setSelectedMode] = useState('Simple'); // 'Simple' | 'Pentagon'

  // État de l'API
  const [phase, setPhase] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // ── EFFET : Auto-détection des features quand on passe à l'étape 2
  useEffect(() => {
    if (step === 2 && selectedFeatures.length === 0) {
      const detected = detectFeaturesFromPrompt(directives);
      setSelectedFeatures(detected);
    }
  }, [step]);

  // ── CALCULS
  const selectedStackObj = STACKS.find((s) => s.id === selectedStack);

  // Score de recommandation simplifié : match entre features et matrixIds (mocké ici comme une extension de STACKS)
  const getStackRecommendation = (stackId) => {
    // Si la stack supporte toutes les features sélectionnées, score élevé
    const stack = STACKS.find(s => s.id === stackId);
    if (!stack) return 0;

    // Pour l'instant on utilise une logique simple : si une feature est dans le catalogue, 
    // on vérifie si la stackId est dans ses matrixIds.
    let score = 0;
    selectedFeatures.forEach(featId => {
      const feat = FEATURE_CATALOG.find(f => f.id === featId);
      if (feat && feat.matrixIds.includes(stackId)) {
        score += 25;
      }
    });

    // Bonus par défaut pour que ça ne soit pas à 0
    return Math.min(100, score + 20);
  };

  // ── HANDLERS
  const toggleFeature = (id) => {
    setSelectedFeatures(prev =>
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };

  const handleInitiate = async () => {
    setPhase('loading');
    setStep(4);
    if (onInitiate) onInitiate();

    try {
      const response = await fetch(`${FORGE_API}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: directives,
          projectName: projectName.trim(),
          targetEngine: selectedStack || 'vanilla-web',
          requiredFeatures: selectedFeatures,
          architectureMode: selectedMode,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Erreur inconnue');

      setResult(data);
      setPhase('success');
    } catch (err) {
      setPhase('error');
      setErrorMsg(err.message);
    }
  };

  // ── RENDU DES ÉTAPES

  // ÉTAPE 1 : DIRECTIVES
  if (step === 1) {
    return (
      <ScrollView style={styles.container}>
        <View style={styles.inner}>
          <View style={styles.titleRow}>
            <View style={styles.atomIcon}><Ionicons name="nuclear-outline" size={20} color="#6C5CE7" /></View>
            <Text style={styles.titleText}>ETAPE 1 : DIRECTIVES</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>NOM DU PROJET</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.projectInput}
                value={projectName}
                onChangeText={setProjectName}
                placeholder="Ex: Mon SaaS révolutionnaire"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>NUCLEAR DIRECTIVES</Text>
            <View style={styles.directivesContainer}>
              <TextInput
                style={styles.directivesInput}
                placeholder="Décrivez ce que vous voulez construire...&#10;Ex: Un dashboard avec Stripe, Auth et une IA qui analyse des PDFs."
                placeholderTextColor={COLORS.textMuted}
                value={directives}
                onChangeText={setDirectives}
                multiline
                numberOfLines={6}
              />
            </View>
          </View>

          <TouchableOpacity
            style={[styles.nextBtn, !directives.trim() && styles.btnDisabled]}
            onPress={() => setStep(2)}
            disabled={!directives.trim()}
          >
            <Text style={styles.nextBtnText}>CONFIGURER LES FEATURES</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFF" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  // ÉTAPE 2 : FEATURE MANIFEST
  if (step === 2) {
    return (
      <ScrollView style={styles.container}>
        <View style={styles.inner}>
          <View style={styles.titleRow}>
            <TouchableOpacity onPress={() => setStep(1)} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={20} color="#7A7A98" />
            </TouchableOpacity>
            <Text style={styles.titleText}>ETAPE 2 : FEATURE MANIFEST</Text>
          </View>

          <Text style={styles.stepDesc}>Sélectionnez les briques technologiques de votre projet.</Text>

          <View style={styles.featureGrid}>
            {FEATURE_CATALOG.map(feat => (
              <TouchableOpacity
                key={feat.id}
                style={[styles.featureCard, selectedFeatures.includes(feat.id) && styles.featureCardSelected]}
                onPress={() => toggleFeature(feat.id)}
              >
                <Text style={styles.featureIcon}>{feat.icon}</Text>
                <View style={styles.featureInfo}>
                  <Text style={styles.featureLabel}>{feat.label}</Text>
                  <Text style={styles.featureSub}>{feat.description}</Text>
                </View>
                <View style={[styles.checkbox, selectedFeatures.includes(feat.id) && styles.checkboxActive]}>
                  {selectedFeatures.includes(feat.id) && <Ionicons name="checkmark" size={12} color="#FFF" />}
                </View>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.nextBtn} onPress={() => setStep(3)}>
            <Text style={styles.nextBtnText}>RECOMMANDATIONS DE STACKS</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFF" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  // ÉTAPE 3 : STACK SELECTION
  if (step === 3) {
    return (
      <ScrollView style={styles.container}>
        <View style={styles.inner}>
          <View style={styles.titleRow}>
            <TouchableOpacity onPress={() => setStep(2)} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={20} color="#7A7A98" />
            </TouchableOpacity>
            <Text style={styles.titleText}>ETAPE 3 : STACKS & ARCHITECTURE</Text>
          </View>

          <Text style={styles.stepDesc}>Stacks recommandées selon vos features ({selectedFeatures.length}).</Text>

          <View style={styles.stackList}>
            {STACKS.map(stack => {
              const score = getStackRecommendation(stack.id);
              return (
                <TouchableOpacity
                  key={stack.id}
                  style={[styles.stackRow, selectedStack === stack.id && styles.stackRowSelected]}
                  onPress={() => setSelectedStack(stack.id)}
                >
                  <Text style={styles.stackEmoji}>{stack.emoji}</Text>
                  <View style={styles.stackMainInfo}>
                    <Text style={styles.stackName}>{stack.name}</Text>
                    <Text style={styles.stackDescription}>{stack.description}</Text>
                  </View>
                  <View style={styles.scoreBadge}>
                    <Text style={[styles.scoreText, score > 70 && { color: '#10B981' }]}>{score}% MATCH</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={[styles.nextBtn, !selectedStack && styles.btnDisabled]}
            onPress={() => setStep(3.5)}
            disabled={!selectedStack}
          >
            <Text style={styles.nextBtnText}>CHOISIR LE MODE D'ARCHITECTURE</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFF" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  // ÉTAPE 3.5 : MODE SELECTION
  if (step === 3.5) {
    return (
      <ScrollView style={styles.container}>
        <View style={styles.inner}>
          <View style={styles.titleRow}>
            <TouchableOpacity onPress={() => setStep(3)} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={20} color="#7A7A98" />
            </TouchableOpacity>
            <Text style={styles.titleText}>ETAPE ARCHITECTURE : MODE</Text>
          </View>

          <Text style={styles.stepDesc}>Choisissez la complexité de l'architecture générée.</Text>

          <View style={styles.stackList}>
            <TouchableOpacity
              style={[styles.stackRow, selectedMode === 'Simple' && styles.stackRowSelected]}
              onPress={() => setSelectedMode('Simple')}
            >
              <Text style={styles.stackEmoji}>⚡</Text>
              <View style={styles.stackMainInfo}>
                <Text style={styles.stackName}>Simple Mode</Text>
                <Text style={styles.stackDescription}>Architecture standard, idéale pour les prototypes rapides et MVP.</Text>
              </View>
              {selectedMode === 'Simple' && <Ionicons name="checkmark-circle" size={20} color="#6C5CE7" />}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.stackRow, selectedMode === 'Pentagon' && styles.stackRowSelected]}
              onPress={() => setSelectedMode('Pentagon')}
            >
              <Text style={styles.stackEmoji}>🏛️</Text>
              <View style={styles.stackMainInfo}>
                <Text style={styles.stackName}>Pentagon Mode (Nuclear Protocol)</Text>
                <Text style={styles.stackDescription}>Architecture à 5 niveaux ultra-scalable pour projets critiques et complexes.</Text>
              </View>
              {selectedMode === 'Pentagon' && <Ionicons name="checkmark-circle" size={20} color="#6C5CE7" />}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.initiateBtn}
            onPress={handleInitiate}
          >
            <Ionicons name="flash" size={18} color="#FFF" />
            <Text style={styles.initiateBtnText}>INITIATE NUCLEAR PROTOCOL</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  // ÉTAPE 4 : LOADING / SUCCESS
  if (step === 4) {
    if (phase === 'loading') {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6C5CE7" />
          <Text style={styles.loadingText}>AMORÇAGE DU PROTOCOLE...</Text>
          <Text style={styles.loadingSub}>Génération des spécifications et du code en cours.</Text>
        </View>
      );
    }

    if (phase === 'success') {
      return (
        <ScrollView style={styles.container}>
          <View style={styles.inner}>
            <View style={styles.successCard}>
              <Ionicons name="checkmark-circle" size={60} color="#10B981" />
              <Text style={styles.successTitle}>PROTOCOL TERMINÉ</Text>
              <Text style={styles.successMsg}>Le projet "{projectName}" a été généré avec succès.</Text>

              <View style={styles.summaryBox}>
                <Text style={styles.summaryLabel}>CHEMIN :</Text>
                <Text style={styles.summaryPath}>{result?.projectPath}</Text>
              </View>

              <TouchableOpacity style={styles.resetBtn} onPress={() => setStep(1)}>
                <Text style={styles.resetBtnText}>NOUVELLE GÉNÉRATION</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      );
    }

    if (phase === 'error') {
      return (
        <View style={styles.loadingContainer}>
          <Ionicons name="alert-circle" size={60} color="#FF6B6B" />
          <Text style={styles.errorTitle}>ÉCHEC DU PROTOCOLE</Text>
          <Text style={styles.errorText}>{errorMsg}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => setStep(3)}>
            <Text style={styles.retryBtnText}>RÉESSAYER</Text>
          </TouchableOpacity>
        </View>
      );
    }
  }

  return null;
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#08080F' },
  inner: { padding: 24, maxWidth: 800, alignSelf: 'center', width: '100%' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
  atomIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(108, 92, 231, 0.15)', alignItems: 'center', justifyContent: 'center' },
  titleText: { color: '#EEEEF0', fontSize: 16, fontWeight: '900', letterSpacing: 1.5, textTransform: 'uppercase' },
  backBtn: { padding: 4 },

  section: { marginBottom: 24 },
  sectionLabel: { color: '#F59E0B', fontSize: 10, fontWeight: '900', letterSpacing: 1.5, marginBottom: 10 },
  inputContainer: { backgroundColor: '#0D0D18', borderWidth: 1, borderColor: '#1C1C35', borderRadius: 12, padding: 14 },
  projectInput: { color: '#EEEEF0', fontSize: 15, fontWeight: '700' },
  directivesContainer: { backgroundColor: '#0D0D18', borderWidth: 1, borderColor: '#1C1C35', borderRadius: 12, padding: 14, minHeight: 120 },
  directivesInput: { color: '#EEEEF0', fontSize: 14, lineHeight: 22, textAlignVertical: 'top' },

  stepDesc: { color: '#7A7A98', fontSize: 13, marginBottom: 20 },

  featureGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  featureCard: { width: '48.5%', backgroundColor: '#0D0D18', borderWidth: 1, borderColor: '#1C1C35', borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  featureCardSelected: { borderColor: '#6C5CE7', backgroundColor: '#110F25' },
  featureIcon: { fontSize: 24 },
  featureInfo: { flex: 1 },
  featureLabel: { color: '#EEEEF0', fontSize: 13, fontWeight: '700' },
  featureSub: { color: '#6A6A85', fontSize: 10, marginTop: 2 },
  checkbox: { width: 18, height: 18, borderRadius: 4, borderWidth: 1, borderColor: '#3A3A55', alignItems: 'center', justifyContent: 'center' },
  checkboxActive: { backgroundColor: '#6C5CE7', borderColor: '#6C5CE7' },

  stackList: { gap: 10, marginBottom: 24 },
  stackRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0D0D18', borderWidth: 1, borderColor: '#1C1C35', borderRadius: 12, padding: 16, gap: 16 },
  stackRowSelected: { borderColor: '#6C5CE7', backgroundColor: '#110F25' },
  stackEmoji: { fontSize: 32 },
  stackMainInfo: { flex: 1 },
  stackName: { color: '#EEEEF0', fontSize: 15, fontWeight: '800' },
  stackDescription: { color: '#7A7A98', fontSize: 11, marginTop: 2 },
  scoreBadge: { backgroundColor: '#1A1A2E', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  scoreText: { color: '#6C5CE7', fontSize: 10, fontWeight: '900' },

  nextBtn: { backgroundColor: '#6C5CE7', borderRadius: 12, paddingVertical: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  initiateBtn: { backgroundColor: '#F59E0B', borderRadius: 12, paddingVertical: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  nextBtnText: { color: '#FFF', fontSize: 14, fontWeight: '900', letterSpacing: 1 },
  initiateBtnText: { color: '#FFF', fontSize: 14, fontWeight: '900', letterSpacing: 1 },
  btnDisabled: { opacity: 0.5 },

  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, backgroundColor: '#08080F' },
  loadingText: { color: '#EEEEF0', fontSize: 18, fontWeight: '900', marginTop: 24, letterSpacing: 1.5 },
  loadingSub: { color: '#7A7A98', fontSize: 13, marginTop: 8 },

  successCard: { alignItems: 'center', gap: 16, marginTop: 40, backgroundColor: '#0D0D18', padding: 32, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(16, 185, 129, 0.1)' },
  successTitle: { color: '#10B981', fontSize: 20, fontWeight: '900', letterSpacing: 2 },
  successMsg: { color: '#7A7A98', textAlign: 'center', lineHeight: 20 },
  summaryBox: { width: '100%', backgroundColor: '#08080F', padding: 16, borderRadius: 10, marginTop: 10 },
  summaryLabel: { color: '#F59E0B', fontSize: 10, fontWeight: '900', marginBottom: 4 },
  summaryPath: { color: '#6C5CE7', fontSize: 12, fontFamily: 'monospace' },
  resetBtn: { marginTop: 20, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: '#3A3A55' },
  resetBtnText: { color: '#7A7A98', fontWeight: '800' },

  errorTitle: { color: '#FF6B6B', fontSize: 20, fontWeight: '900', marginTop: 20 },
  retryBtn: { marginTop: 24, backgroundColor: '#2A2A45', paddingHorizontal: 32, paddingVertical: 14, borderRadius: 12 },
  retryBtnText: { color: '#EEEEF0', fontWeight: '800' }
});

export default NuclearProtocol;
