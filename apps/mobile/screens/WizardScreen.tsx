
import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { Bot, ChevronRight, Zap, Layers, Cpu, Globe, Rocket, Terminal } from 'lucide-react-native';
import { Theme } from '../src/constants/theme';
import { gatewayService } from '../services/gatewayService';
import { TextInput, ActivityIndicator } from 'react-native';

const STACKS = [
    { id: 'mobile', name: 'Nuclear Mobile', icon: Cpu, desc: 'Expo, React Native, TypeScript' },
    { id: 'web', name: 'Cyber Web', icon: Globe, desc: 'Next.js, Tailwind, tRPC' },
    { id: 'backend', name: 'Titan Gateway', icon: Layers, desc: 'Node.js, Express, Socket.io' },
    { id: 'ai', name: 'Tiger Intelligence', icon: Zap, desc: 'DeepSeek, Gemini, LangChain' }
];

export default function WizardScreen() {
    const [step, setStep] = useState(1);
    const [selectedStack, setSelectedStack] = useState<string | null>(null);
    const [projectName, setProjectName] = useState('');
    const [projectIdea, setProjectIdea] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<string | null>(null);

    const nextStep = () => setStep(prev => prev + 1);

    const handleCreateProject = async () => {
        setLoading(true);
        try {
            const prompt = `Projet: ${projectName}. Description: ${projectIdea}. Stack: ${selectedStack}`;
            const res = await gatewayService.createNuclearProject(prompt);
            setResult(res.message);
            nextStep();
        } catch (err) {
            setResult("Échec de la génération Nuclear.");
            nextStep();
        } finally {
            setLoading(false);
        }
    };

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                    <View style={styles.stepContainer}>
                        <Bot color={Theme.colors.primary} size={48} style={{ marginBottom: 20 }} />
                        <Text style={styles.title}>BIENVENUE DANS LE WIZARD NUCLEAR</Text>
                        <Text style={styles.subtitle}>Prêt à forger un nouveau système d'ingénierie autonome ?</Text>
                        <TouchableOpacity style={styles.primaryBtn} onPress={nextStep}>
                            <Text style={styles.btnText}>ACTIVER LA SÉQUENCE</Text>
                            <Rocket color="white" size={18} />
                        </TouchableOpacity>
                    </View>
                );
            case 2:
                return (
                    <ScrollView style={{ flex: 1 }}>
                        <Text style={styles.sectionTitle}>NOM DU PROJET & VISION</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Nom du projet (ex: Alpha-Z)"
                            placeholderTextColor={Theme.colors.text.muted}
                            value={projectName}
                            onChangeText={setProjectName}
                        />
                        <TextInput
                            style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
                            placeholder="Décrivez votre vision... l'IA s'occupe du reste."
                            placeholderTextColor={Theme.colors.text.muted}
                            multiline
                            value={projectIdea}
                            onChangeText={setProjectIdea}
                        />

                        <Text style={styles.sectionTitle}>CHOISISSEZ VOTRE STACK CORE</Text>
                        {STACKS.map(s => (
                            <TouchableOpacity
                                key={s.id}
                                style={[styles.stackCard, selectedStack === s.id && styles.stackCardSelected]}
                                onPress={() => setSelectedStack(s.id)}
                            >
                                <s.icon color={selectedStack === s.id ? Theme.colors.primary : Theme.colors.text.secondary} size={24} />
                                <View style={{ marginLeft: 15, flex: 1 }}>
                                    <Text style={styles.stackName}>{s.name}</Text>
                                    <Text style={styles.stackDesc}>{s.desc}</Text>
                                </View>
                                {selectedStack === s.id && <ChevronRight color={Theme.colors.primary} size={20} />}
                            </TouchableOpacity>
                        ))}
                        {(selectedStack && projectName) && (
                            <TouchableOpacity
                                style={[styles.primaryBtn, { marginTop: 20, backgroundColor: Theme.colors.success }]}
                                onPress={handleCreateProject}
                                disabled={loading}
                            >
                                {loading ? <ActivityIndicator color="white" /> : (
                                    <>
                                        <Text style={styles.btnText}>FORGER LE PROJET</Text>
                                        <Terminal color="white" size={18} />
                                    </>
                                )}
                            </TouchableOpacity>
                        )}
                    </ScrollView>
                );
            case 3:
                return (
                    <View style={styles.stepContainer}>
                        <Zap color={Theme.colors.success} size={48} style={{ marginBottom: 20 }} />
                        <Text style={styles.title}>INITIALISATION TERMINÉE</Text>
                        <Text style={styles.subtitle}>{result || "Le projet a été configuré selon les standards Nuclear."}</Text>
                        <TouchableOpacity style={styles.primaryBtn} onPress={() => setStep(1)}>
                            <Text style={styles.btnText}>RETOUR AU DASHBOARD</Text>
                        </TouchableOpacity>
                    </View>
                );
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.progressHeader}>
                <View style={[styles.progressBar, { width: `${(step / 3) * 100}%` }]} />
            </View>
            <View style={styles.content}>
                {renderStep()}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Theme.colors.background },
    progressHeader: { height: 4, backgroundColor: Theme.colors.border, width: '100%' },
    progressBar: { height: '100%', backgroundColor: Theme.colors.primary },
    content: { flex: 1, padding: 25, justifyContent: 'center' },
    stepContainer: { alignItems: 'center' },
    title: { color: Theme.colors.text.primary, fontSize: 18, fontWeight: 'bold', textAlign: 'center', letterSpacing: 1 },
    subtitle: { color: Theme.colors.text.secondary, fontSize: 13, textAlign: 'center', marginTop: 10, lineHeight: 20, marginBottom: 30 },
    sectionTitle: { color: Theme.colors.text.secondary, fontSize: 10, fontWeight: 'bold', letterSpacing: 2, marginBottom: 20 },
    primaryBtn: {
        backgroundColor: Theme.colors.primary,
        paddingVertical: 15,
        paddingHorizontal: 25,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10
    },
    btnText: { color: 'white', fontWeight: 'bold', fontSize: 14 },
    stackCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Theme.colors.surface,
        padding: 15,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Theme.colors.border,
        marginBottom: 12
    },
    stackCardSelected: { borderColor: Theme.colors.primary, backgroundColor: 'rgba(255, 107, 53, 0.05)' },
    stackName: { color: Theme.colors.text.primary, fontSize: 14, fontWeight: 'bold' },
    stackDesc: { color: Theme.colors.text.muted, fontSize: 12, marginTop: 4 },
    input: {
        backgroundColor: Theme.colors.surface,
        color: Theme.colors.text.primary,
        borderRadius: 12,
        padding: 15,
        borderWidth: 1,
        borderColor: Theme.colors.border,
        marginBottom: 20,
        fontSize: 14
    }
});
