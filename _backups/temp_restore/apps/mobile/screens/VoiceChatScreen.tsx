
import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Animated, Easing, TextInput, Dimensions, Platform } from 'react-native';
import { Mic, MicOff, Volume2, VolumeX, Brain, Zap, Activity, Trash2, StopCircle } from 'lucide-react-native';
import * as Speech from 'expo-speech';
import { gatewayService } from '../services/gatewayService';
import { getLiveSession, createPcmBlob, decodeBase64, decodeAudioData } from '../geminiService';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';

const { width } = Dimensions.get('window');

/**
 * VoiceChatScreen: Système de couplage neuronal hybride.
 * - Web (Localhost) : Mode LIVE Multimodal via Gemini 2.0.
 * - Mobile (Expo Go) : Mode Enregistrement HD via Expo-AV.
 */
export default function VoiceChatScreen() {
    // UI States
    const [isLive, setIsLive] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [lastResponse, setLastResponse] = useState("");
    const [transcript, setTranscript] = useState("");
    const [input, setInput] = useState('');

    // Mobile Recording States
    const [recording, setRecording] = useState<Audio.Recording | null>(null);

    // Animation Refs
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const waveAnims = useRef([...Array(10)].map(() => new Animated.Value(1))).current;
    const scrollRef = useRef<ScrollView>(null);

    // Audio Refs (Web Only)
    const audioContextRef = useRef<AudioContext | null>(null);
    const liveSessionRef = useRef<any>(null);
    const streamRef = useRef<MediaStream | null>(null);

    useEffect(() => {
        // Animation de pulsation de l'orbe
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, { toValue: 1.25, duration: 2000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
                Animated.timing(pulseAnim, { toValue: 1.0, duration: 2000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
            ])
        ).start();

        // Animation des barres de fréquence
        waveAnims.forEach((anim, i) => {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(anim, { toValue: 1.5 + Math.random(), duration: 400 + i * 40, useNativeDriver: true }),
                    Animated.timing(anim, { toValue: 0.4, duration: 400 + i * 40, useNativeDriver: true }),
                ])
            ).start();
        });

        // Gestionnaire de réponses texte (Fallback)
        const unsubscribe = gatewayService.onChatResponse((data: any) => {
            if (data.role === 'user') return; // Ignorer les échos de l'utilisateur
            if (!isLive && !isListening) {
                setLastResponse(data.text);
                if (!isMuted) speak(data.text);
            }
        });

        return () => {
            unsubscribe();
            stopEverything();
        };
    }, [isLive, isListening, isMuted]);

    const speak = (text: string) => {
        setIsSpeaking(true);
        Speech.speak(text, {
            language: 'fr-FR',
            pitch: 0.9,
            rate: 1.0,
            onDone: () => setIsSpeaking(false),
            onError: () => setIsSpeaking(false),
        });
    };

    /**
     * ACTION : DEMARRAGE SESSION
     */
    const handleStart = async () => {
        console.log("🐯 [VOICE] Commande : Initialisation du lien...");
        setLastResponse("Authentification en cours...");

        if (Platform.OS === 'web') {
            await startWebLiveMode();
        } else {
            await startMobileRecording();
        }
    };

    /**
     * MODE WEB : Session Live Multimodale (Gemini 2.0)
     */
    const startWebLiveMode = async () => {
        try {
            // Wake Up AudioContext (Browser Policy)
            const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
            if (!audioContextRef.current) audioContextRef.current = new AudioContextClass();
            if (audioContextRef.current?.state === 'suspended') await audioContextRef.current.resume();

            setIsLive(true);
            setLastResponse("Synchronisation avec Gemini 2.0...");

            liveSessionRef.current = getLiveSession({
                onOutputAudio: async (base64: string) => {
                    if (!audioContextRef.current) return;
                    const audioData = decodeBase64(base64);
                    const buffer = await decodeAudioData(audioData, audioContextRef.current, 24000, 1);
                    const source = audioContextRef.current.createBufferSource();
                    source.buffer = buffer;
                    source.connect(audioContextRef.current.destination);
                    setIsSpeaking(true);
                    source.onended = () => setIsSpeaking(false);
                    source.start();
                },
                onOutputTranscription: (text: string) => setLastResponse(text),
                onInputTranscription: (text: string) => setTranscript(text),
                onConnectionUpdate: (status: any) => {
                    console.log("🐯 [LIVE] Connexion Status:", status);
                    if (status.connected) setLastResponse("Lien Neural Établi. Parlez maintenant.");
                }
            });

            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            const processor = audioContextRef.current.createScriptProcessor(4096, 1, 1);
            const source = audioContextRef.current.createMediaStreamSource(stream);
            source.connect(processor);
            processor.connect(audioContextRef.current.destination);

            processor.onaudioprocess = (e) => {
                const inputData = e.inputBuffer.getChannelData(0);
                const pcm = createPcmBlob(inputData);
                if (liveSessionRef.current && !isMuted) {
                    liveSessionRef.current.sendAudio(pcm.data);
                }
            };
        } catch (error: any) {
            console.error("Web Live Error:", error);
            setIsLive(false);
            setLastResponse(`Erreur Web : ${error.message || "Micro inaccessible"}`);
        }
    };

    /**
     * MODE MOBILE : Enregistrement Expo AV
     */
    const startMobileRecording = async () => {
        try {
            const permission = await Audio.requestPermissionsAsync();
            if (permission.status !== 'granted') {
                setLastResponse("Permission Micro refusée.");
                return;
            }
            await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
            const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
            setRecording(recording);
            setIsListening(true);
            setLastResponse("Tiger vous écoute (Mode Mobile)...");
        } catch (err: any) {
            console.error('Mobile Audio Error:', err);
            setLastResponse(`Erreur Mobile : ${err.message}`);
        }
    };

    /**
     * ACTION : ARRÊT SESSION
     */
    const stopEverything = async () => {
        if (recording) {
            setIsListening(false);
            try {
                await recording.stopAndUnloadAsync();
                const uri = recording.getURI();
                setRecording(null);

                if (uri) {
                    console.log("🎤 [VOICE] Audio capturé :", uri);
                    setLastResponse("Analyse du signal vocal...");

                    // Lecture du fichier en Base64
                    const base64Audio = await FileSystem.readAsStringAsync(uri, {
                        encoding: FileSystem.EncodingType.Base64,
                    });

                    // Envoi au Gateway pour transcription via Gemini
                    const result = await gatewayService.transcribeAudio(base64Audio, 'audio/m4a');

                    if (result.success && result.transcription) {
                        setTranscript(result.transcription);
                        setLastResponse("Traitement de la requête...");
                        gatewayService.sendChatRequest(result.transcription, 'DeepSeek-V3');
                    } else {
                        setLastResponse("Échec de la transcription. Réessayez.");
                    }
                }
            } catch (e: any) {
                console.error("Stop Recording Error:", e);
                setLastResponse(`Erreur : ${e.message}`);
            }
        }

        setIsLive(false);
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(t => t.stop());
            streamRef.current = null;
        }
        if (liveSessionRef.current) {
            liveSessionRef.current = null;
        }
        setLastResponse(recording ? "Requête mobile prête." : "Lien déconnecté.");
    };

    const handleSendText = () => {
        if (!input.trim()) return;
        setTranscript(`(Manuel) ${input}`);
        gatewayService.sendChatRequest(input, 'DeepSeek-V3');
        setInput('');
    };

    return (
        <View style={styles.container}>
            <View style={styles.glowBg} />

            <View style={styles.header}>
                <View style={styles.headerRow}>
                    <Activity color="#FF6B35" size={18} />
                    <Text style={styles.headerTitle}>TIGER NEURAL LINK</Text>
                </View>
                <TouchableOpacity onPress={() => (isLive || isListening) ? stopEverything() : handleStart()}>
                    <View style={[styles.liveBadge, (isLive || isListening) && styles.liveBadgeActive]}>
                        <View style={[styles.liveDot, (isLive || isListening) && styles.liveDotActive]} />
                        <Text style={styles.liveText}>{(isLive || isListening) ? 'DECOUPLER' : 'COUPLE LINK'}</Text>
                    </View>
                </TouchableOpacity>
            </View>

            <View style={styles.visualizerContainer}>
                <Animated.View style={[
                    styles.orbContainer,
                    { transform: [{ scale: pulseAnim }], borderColor: isSpeaking ? '#FF6B35' : (isLive || isListening) ? '#3FB950' : '#30363D' }
                ]}>
                    <View style={[styles.orbInner, { backgroundColor: isSpeaking ? '#FF6B35' : (isLive || isListening) ? '#3FB950' : '#161B22' }]}>
                        <Brain color="white" size={60} opacity={0.9} />
                    </View>
                    {isSpeaking && <View style={styles.speakingRing} />}
                </Animated.View>

                <Text style={styles.statusText}>
                    {isSpeaking ? "TRANSMISSION EN COURS..." : (isLive || isListening) ? "CAPTATION ACTIVE..." : "EN ATTENTE"}
                </Text>

                <View style={styles.waveContainer}>
                    {waveAnims.map((anim, i) => (
                        <Animated.View
                            key={i}
                            style={[
                                styles.waveBar,
                                { transform: [{ scaleY: (isLive || isListening || isSpeaking) ? anim : 0.2 }], backgroundColor: isSpeaking ? '#FF6B35' : '#3FB950' }
                            ]}
                        />
                    ))}
                </View>
            </View>

            <View style={styles.infoArea}>
                <ScrollView
                    ref={scrollRef}
                    style={styles.transcriptArea}
                    onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
                >
                    {transcript ? (
                        <View style={styles.userTranscript}>
                            <Text style={styles.label}>INPUT :</Text>
                            <Text style={styles.userText}>{transcript}</Text>
                        </View>
                    ) : null}
                    <View style={styles.aiTranscript}>
                        <Text style={styles.label}>TIGER OUTPUT :</Text>
                        <Text style={styles.aiText}>
                            {lastResponse || "Prêt pour le couplage. Cliquez sur COUPLE LINK."}
                        </Text>
                    </View>
                </ScrollView>
            </View>

            <View style={styles.interactionLayer}>
                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.textInput}
                        value={input}
                        onChangeText={setInput}
                        placeholder="Envoyer une commande manuelle..."
                        placeholderTextColor="#484F58"
                    />
                    <TouchableOpacity onPress={handleSendText} style={styles.sendIconBtn}>
                        <Zap color={input.trim() ? "#FF6B35" : "#30363D"} size={20} />
                    </TouchableOpacity>
                </View>

                <View style={styles.controls}>
                    <TouchableOpacity onPress={() => setIsMuted(!isMuted)} style={[styles.circleBtn, isMuted && styles.circleBtnDanger]}>
                        {isMuted ? <VolumeX color="#F85149" size={20} /> : <Volume2 color="#8B949E" size={20} />}
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => (isLive || isListening) ? stopEverything() : handleStart()}
                        style={[styles.mainVoiceBtn, (isLive || isListening) && styles.mainVoiceBtnActive]}
                    >
                        {(isLive || isListening) ? <StopCircle color="white" size={32} /> : <Mic color="white" size={32} />}
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.circleBtn} onPress={() => { setTranscript(""); setLastResponse(""); }}>
                        <Trash2 color="#8B949E" size={20} />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0D1117' },
    glowBg: { position: 'absolute', top: -100, left: -100, width: width * 2, height: width * 2, backgroundColor: 'rgba(255, 107, 53, 0.03)', borderRadius: width },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 25, paddingTop: 50 },
    headerRow: { flexDirection: 'row', alignItems: 'center' },
    headerTitle: { color: '#FF6B35', fontSize: 13, fontWeight: 'bold', marginLeft: 10, letterSpacing: 2 },
    liveBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#161B22', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#30363D' },
    liveBadgeActive: { borderColor: '#F85149', backgroundColor: 'rgba(248, 81, 73, 0.1)' },
    liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#8B949E', marginRight: 8 },
    liveDotActive: { backgroundColor: '#F85149' },
    liveText: { color: '#C9D1D9', fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
    visualizerContainer: { flex: 2, alignItems: 'center', justifyContent: 'center' },
    orbContainer: {
        width: 170,
        height: 170,
        borderRadius: 85,
        borderWidth: 3,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#FF6B35',
        shadowOpacity: 0.25,
        shadowRadius: 25,
    },
    orbInner: { width: 145, height: 145, borderRadius: 72, alignItems: 'center', justifyContent: 'center' },
    speakingRing: { position: 'absolute', width: 195, height: 195, borderRadius: 100, borderWidth: 1, borderColor: '#FF6B35', opacity: 0.35 },
    statusText: { color: '#8B949E', fontSize: 10, fontWeight: 'bold', marginTop: 35, letterSpacing: 2.5 },
    waveContainer: { flexDirection: 'row', gap: 7, marginTop: 45, height: 35, alignItems: 'center' },
    waveBar: { width: 3.5, height: 35, borderRadius: 2.5 },
    infoArea: { flex: 1, paddingHorizontal: 25 },
    transcriptArea: { backgroundColor: 'rgba(22, 27, 34, 0.85)', borderRadius: 28, padding: 22, borderWidth: 1, borderColor: '#30363D' },
    label: { color: '#484F58', fontSize: 9, fontWeight: 'bold', marginBottom: 6, letterSpacing: 1.2 },
    userTranscript: { marginBottom: 18, borderBottomWidth: 1, borderBottomColor: '#30363D', paddingBottom: 12 },
    userText: { color: '#8B949E', fontSize: 14.5, fontStyle: 'italic', lineHeight: 21 },
    aiTranscript: {},
    aiText: { color: '#C9D1D9', fontSize: 15.5, lineHeight: 24, fontWeight: '500' },
    interactionLayer: { padding: 25, paddingBottom: 45 },
    inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#161B22', borderRadius: 22, paddingHorizontal: 22, borderWidth: 1, borderColor: '#30363D', marginBottom: 22 },
    textInput: { flex: 1, color: '#FFFFFF', fontSize: 13.5, height: 55, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
    sendIconBtn: { padding: 12 },
    controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    circleBtn: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#161B22', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#30363D' },
    circleBtnDanger: { backgroundColor: 'rgba(248, 81, 73, 0.14)', borderColor: '#F85149' },
    mainVoiceBtn: { width: 85, height: 85, borderRadius: 42.5, backgroundColor: '#161B22', alignItems: 'center', justifyContent: 'center', borderWidth: 2.5, borderColor: '#FF6B35', shadowColor: '#FF6B35', shadowOpacity: 0.35, shadowRadius: 18 },
    mainVoiceBtnActive: { backgroundColor: '#F85149', borderColor: '#F85149' }
});
