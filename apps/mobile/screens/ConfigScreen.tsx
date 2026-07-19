
import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';

export default function ConfigScreen() {
    const [apiKey, setApiKey] = useState('');

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView style={styles.content}>
                <Text style={styles.title}>GATEWAY CONFIGURATION</Text>

                <View style={styles.section}>
                    <Text style={styles.label}>GATEWAY ENDPOINT</Text>
                    <TextInput
                        value="http://localhost:3100"
                        editable={false}
                        style={styles.input}
                    />
                </View>

                <View style={styles.section}>
                    <Text style={styles.label}>DEEPSEEK API KEY</Text>
                    <TextInput
                        value={apiKey}
                        onChangeText={setApiKey}
                        placeholder="sk-..."
                        secureTextEntry
                        style={styles.input}
                    />
                </View>

                <TouchableOpacity style={styles.saveBtn}>
                    <Text style={styles.saveText}>SYNC VAULT</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0D1117' },
    content: { padding: 20 },
    title: { color: '#8B949E', fontSize: 10, fontWeight: 'bold', marginBottom: 30, letterSpacing: 2 },
    section: { marginBottom: 20 },
    label: { color: '#FF6B35', fontSize: 9, fontWeight: 'bold', marginBottom: 8, letterSpacing: 1 },
    input: { backgroundColor: '#161B22', color: '#FFFFFF', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#30363D', fontSize: 12, fontFamily: 'monospace' },
    saveBtn: { backgroundColor: '#FF6B35', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 20 },
    saveText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 12, letterSpacing: 2 }
});
