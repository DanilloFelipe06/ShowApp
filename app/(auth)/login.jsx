import { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform
} from 'react-native';
import { Link, router } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../firebaseConfig';

export default function Login() {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [loading, setLoading] = useState(false);

    async function handleLogin() {
        if (!email || !senha) return Alert.alert('Preencha todos os campos');
        setLoading(true);
        try {
            await signInWithEmailAndPassword(auth, email, senha);
            router.replace('/(app)/home');
        } catch (e) {
            Alert.alert('Erro', e.code + ': ' + e.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <Text style={styles.title}>Bem-vindo de volta</Text>
            <Text style={styles.subtitle}>Faça login para continuar</Text>

            <Text style={styles.label}>E-mail</Text>
            <TextInput
                style={styles.input}
                placeholder="seu@email.com"
                placeholderTextColor="#555"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
            />

            <Text style={styles.label}>Senha</Text>
            <View style={styles.inputRow}>
                <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="••••••••"
                    placeholderTextColor="#555"
                    secureTextEntry={!mostrarSenha}
                    value={senha}
                    onChangeText={setSenha}
                />
                <TouchableOpacity onPress={() => setMostrarSenha(!mostrarSenha)} style={styles.eyeBtn}>
                    <Text style={styles.eyeText}>{mostrarSenha ? '🙈' : '👁️'}</Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.btn} onPress={handleLogin} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Entrar</Text>}
            </TouchableOpacity>

            <Text style={styles.footer}>
                Não tem conta?{' '}
                <Link href="/(auth)/cadastro" style={styles.link}>Cadastre-se</Link>
            </Text>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0D0D0D', padding: 24, justifyContent: 'center' },
    title: { color: '#fff', fontSize: 32, fontWeight: 'bold', marginBottom: 4 },
    subtitle: { color: '#888', fontSize: 14, marginBottom: 32 },
    label: { color: '#ccc', fontSize: 13, marginBottom: 6 },
    input: {
        backgroundColor: '#1A1A2E', color: '#fff', borderRadius: 10,
        paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, marginBottom: 16,
    },
    inputRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
    eyeBtn: { position: 'absolute', right: 12, top: 14 },
    eyeText: { fontSize: 18 },
    btn: {
        backgroundColor: '#7C3AED', borderRadius: 12,
        paddingVertical: 16, alignItems: 'center', marginTop: 8,
    },
    btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    footer: { color: '#888', textAlign: 'center', marginTop: 24 },
    link: { color: '#7C3AED', fontWeight: 'bold' },
});