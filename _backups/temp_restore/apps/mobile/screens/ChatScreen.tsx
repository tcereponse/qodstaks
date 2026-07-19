
import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, SafeAreaView, KeyboardAvoidingView, Platform, Animated } from 'react-native';
import { Send, Bot, User, Trash2, Zap } from 'lucide-react-native';
import { gatewayService } from '../services/gatewayService';
import { Audio } from 'expo-av';

export default function ChatScreen() {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const soundRef = useRef<Audio.Sound | null>(null);

  // 🔊 Fonction pour jouer l'audio reçu en base64
  const playBase64Audio = async (base64: string) => {
    try {
      // Nettoyage de l'ancien son si présent
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }

      const { sound } = await Audio.Sound.createAsync(
        { uri: `data:audio/mp3;base64,${base64}` },
        { shouldPlay: true }
      );
      soundRef.current = sound;
    } catch (error) {
      console.error("🐯 [AUDIO] Erreur de lecture:", error);
    }
  };

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 1000, useNativeDriver: true }).start();

    // 🚀 Récupération de l'historique au démarrage
    const fetchHistory = async () => {
      try {
        const history = await gatewayService.getChatHistory();
        if (history && history.length > 0) {
          setMessages(history.map((m: any) => ({
            id: m.id || Date.now() + Math.random(),
            role: m.role,
            text: m.text
          })));
        }
      } catch (err) {
        console.log("🐯 [HISTORY] Erreur lors de la récupération:", err);
      }
    };

    fetchHistory();

    const unsubscribe = gatewayService.onChatResponse((data: any) => {
      console.log("🐯 [SYNC] Message reçu du Gateway:", data.role, data.text.substring(0, 20));

      // Si de l'audio est présent dans la réponse, on le joue
      if (data.audio) {
        console.log("🐯 [AUDIO] Lecture de la réponse vocale...");
        playBase64Audio(data.audio);
      }

      setMessages(prev => {
        // Pour les messages 'user', on évite les doublons si on est l'expéditeur
        if (data.role === 'user') {
          const alreadyExists = prev.some(m => m.text === data.text && m.role === 'user');
          if (alreadyExists) return prev;
        }

        return [...prev, {
          id: data.id || Date.now() + Math.random(),
          role: data.role || 'assistant',
          text: data.text
        }];
      });
      setIsTyping(false);
    });

    return () => {
      unsubscribe();
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg = { id: Date.now(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    gatewayService.sendChatRequest(input, 'DeepSeek-V3');
    setInput('');
    setIsTyping(true);
  };

  const clearChat = () => setMessages([]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.glowBg} />

      <View style={styles.header}>
        <View style={styles.headerInfo}>
          <Bot color="#FF6B35" size={20} />
          <Text style={styles.headerTitle}>TIGER CHAT CORE</Text>
        </View>
        <TouchableOpacity onPress={clearChat}>
          <Trash2 color="#8B949E" size={18} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
        keyboardVerticalOffset={100}
      >
        <ScrollView
          ref={scrollRef}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          style={styles.chatArea}
          contentContainerStyle={{ paddingBottom: 20 }}
        >
          {messages.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Bot color="#30363D" size={80} strokeWidth={1} />
              <Text style={styles.emptyText}>Le canal est prêt. Posez votre question au système Tiger.</Text>
            </View>
          ) : (
            messages.map(m => (
              <View key={m.id} style={[styles.msgContainer, m.role === 'user' ? styles.msgUserRow : styles.msgAiRow]}>
                {m.role === 'assistant' && <Bot color="#FF6B35" size={16} style={{ marginRight: 8, marginTop: 10 }} />}
                <View style={[styles.msgBox, m.role === 'user' ? styles.msgUser : styles.msgAi]}>
                  <Text style={styles.msgText}>{m.text}</Text>
                </View>
                {m.role === 'user' && <User color="#8B949E" size={16} style={{ marginLeft: 8, marginTop: 10 }} />}
              </View>
            ))
          )}
          {isTyping && (
            <View style={styles.msgAiRow}>
              <Bot color="#FF6B35" size={16} style={{ marginRight: 8, marginTop: 10 }} />
              <View style={[styles.msgBox, styles.msgAi]}>
                <Text style={styles.typingText}>Tiger turbine...</Text>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.inputWrapper}>
          <View style={styles.inputArea}>
            <Zap color="#FF6B35" size={16} style={{ marginLeft: 10 }} />
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Commande système ou message..."
              placeholderTextColor="#484F58"
              style={styles.input}
              multiline
            />
            <TouchableOpacity onPress={handleSend} style={[styles.sendBtn, !input.trim() && styles.sendBtnDisabled]}>
              <Send color="white" size={18} />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D1117' },
  glowBg: { position: 'absolute', left: 0, width: '100%', height: 300, backgroundColor: 'rgba(255, 107, 53, 0.05)', borderRadius: 150, transform: [{ scale: 2 }], top: -150 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderBottomColor: '#30363D' },
  headerInfo: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { color: '#FFFFFF', fontSize: 13, fontWeight: 'bold', marginLeft: 10, letterSpacing: 2 },
  chatArea: { flex: 1, padding: 15 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 100, opacity: 0.5 },
  emptyText: { color: '#8B949E', fontSize: 12, textAlign: 'center', marginTop: 20, paddingHorizontal: 40, lineHeight: 18 },
  msgContainer: { flexDirection: 'row', marginBottom: 15, alignItems: 'flex-start' },
  msgUserRow: { justifyContent: 'flex-end' },
  msgAiRow: { justifyContent: 'flex-start' },
  msgBox: { padding: 15, borderRadius: 20, maxWidth: '75%' },
  msgUser: { backgroundColor: '#30363D', borderBottomRightRadius: 4 },
  msgAi: { backgroundColor: '#161B22', borderBottomLeftRadius: 4, borderWidth: 1, borderColor: '#30363D' },
  msgText: { color: '#C9D1D9', fontSize: 14, lineHeight: 20 },
  typingText: { color: '#8B949E', fontSize: 12, fontStyle: 'italic' },
  inputWrapper: { padding: 15, paddingBottom: Platform.OS === 'ios' ? 0 : 20 },
  inputArea: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#161B22', borderRadius: 25, borderWidth: 1, borderColor: '#30363D', minHeight: 50 },
  input: { flex: 1, color: '#FFFFFF', paddingHorizontal: 15, paddingVertical: 10, fontSize: 14 },
  sendBtn: { width: 40, height: 40, backgroundColor: '#FF6B35', borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 5 },
  sendBtnDisabled: { backgroundColor: '#30363D' }
});
