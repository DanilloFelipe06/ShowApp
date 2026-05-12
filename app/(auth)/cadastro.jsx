import { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView
} from 'react-native';
import { Link, router } from 'expo-router';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '../../firebaseConfig';

export default function Cadastro() {
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [confirmar, setConfirmar] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleCadastro() {
        if (!nome || !email || !senha || !confirmar) return Alert.alert('Preencha todos os campos');
        if (senha !== confirmar) return Alert.alert('As senhas não coincidem');
        if (senha.length < 6) return Alert.alert('Senha deve ter ao menos 6 caracteres');

        setLoading(true);
        try {
            const cred = await createUserWithEmailAndPassword(auth, email, senha);
            await updateProfile(cred.user, { displayName: nome });
            router.replace('/(app)/home');
        } catch (e) {
            Alert.alert('Erro', e.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <KeyboardAvoidingView style={{ flex: 1, backgroundColor: '#0D0D0D' }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView contentContainerStyle={styles.container}>
                <Text style={styles.title}>Criar conta</Text>
                <Text style={styles.subtitle}>Preencha seus dados</Text>

                {[
                    { label: 'Nome completo', value: nome, set: setNome, placeholder: 'João Silva' },
                    { label: 'E-mail', value: email, set: setEmail, placeholder: 'joao@email.com', keyboard: 'email-address' },
                    { label: 'Senha', value: senha, set: setSenha, placeholder: '••••••••', secure: true },
                    { label: 'Confirmar senha', value: confirmar, set: setConfirmar, placeholder: '••••••••', secure: true },
                ].map(({ label, value, set, placeholder, keyboard, secure }) => (
                    <View key={label}>
                        <Text style={styles.label}>{label}</Text>
                        <TextInput
                            style={styles.input}
                            placeholder={placeholder}
                            placeholderTextColor="#555"
                            value={value}
                            onChangeText={set}
                            keyboardType={keyboard || 'default'}
                            autoCapitalize="none"
                            secureTextEntry={!!secure}
                        />
                    </View>
                ))}

                <TouchableOpacity style={styles.btn} onPress={handleCadastro} disabled={loading}>
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Criar conta</Text>}
                </TouchableOpacity>

                <Text style={styles.footer}>
                    Já tem conta?{' '}
                    <Link href="/(auth)/login" style={styles.link}>Entrar</Link>
                </Text>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { padding: 24, paddingTop: 80 },
    title: { color: '#fff', fontSize: 32, fontWeight: 'bold', marginBottom: 4 },
    subtitle: { color: '#888', fontSize: 14, marginBottom: 32 },
    label: { color: '#ccc', fontSize: 13, marginBottom: 6 },
    input: {
        backgroundColor: '#1A1A2E', color: '#fff', borderRadius: 10,
        paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, marginBottom: 16,
    },
    btn: {
        backgroundColor: '#7C3AED', borderRadius: 12,
        paddingVertical: 16, alignItems: 'center', marginTop: 8,
    },
    btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    footer: { color: '#888', textAlign: 'center', marginTop: 24 },
    link: { color: '#7C3AED', fontWeight: 'bold' },
});