// app/(app)/novo-show.jsx
import { useState } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity, TextInput,
    ScrollView, Image, ActivityIndicator, Alert
} from 'react-native';
import { router } from 'expo-router';
import { collection, addDoc } from 'firebase/firestore';
import { auth, db } from '../../firebaseConfig';
import { useImagePicker } from '../../hooks/useImagePicker';

const GENEROS = ['Rock', 'Pop', 'Jazz', 'Eletrônico', 'Sertanejo', 'Funk'];

export default function NovoShow() {
    const [nome, setNome] = useState('');
    const [data, setData] = useState('');
    const [horario, setHorario] = useState('');
    const [local, setLocal] = useState('');
    const [genero, setGenero] = useState(null);
    const [salvando, setSalvando] = useState(false);

    const { localUri, remoteUrl, uploading, pick } = useImagePicker();

    async function handleSalvar() {
        if (!nome || !data || !horario || !local || !genero) {
            return Alert.alert('Preencha todos os campos');
        }
        if (uploading) {
            return Alert.alert('Aguarde', 'A imagem ainda está sendo enviada');
        }

        setSalvando(true);
        try {
            await addDoc(collection(db, 'shows'), {
                nome,
                data,
                horario,
                local,
                genero,
                imagemUrl: remoteUrl || null,
                userId: auth.currentUser.uid,
                criadoEm: new Date(),
            });
            router.back();
        } catch (e) {
            Alert.alert('Erro', e.message);
        } finally {
            setSalvando(false);
        }
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
            {/* Header */}
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                <Text style={styles.backText}>← Voltar</Text>
            </TouchableOpacity>
            <Text style={styles.title}>Novo show</Text>

            {/* Upload de imagem */}
            <TouchableOpacity style={styles.imagePicker} onPress={pick}>
                {localUri ? (
                    <Image source={{ uri: localUri }} style={styles.imagePreview} />
                ) : (
                    <View style={styles.imagePlaceholder}>
                        <Text style={styles.imagePlaceholderIcon}>🖼️</Text>
                        <Text style={styles.imagePlaceholderText}>Foto / banner do show</Text>
                        <Text style={styles.imagePlaceholderSub}>Toque para selecionar da galeria</Text>
                    </View>
                )}
                {uploading && (
                    <View style={styles.uploadingOverlay}>
                        <ActivityIndicator color="#fff" />
                    </View>
                )}
            </TouchableOpacity>

            {/* Nome */}
            <Text style={styles.label}>Nome do show</Text>
            <TextInput
                style={styles.input}
                placeholder="Ex: Rock In Rio"
                placeholderTextColor="#555"
                value={nome}
                onChangeText={setNome}
            />

            {/* Data e Horário */}
            <View style={styles.row}>
                <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={styles.label}>Data</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="DD/MM"
                        placeholderTextColor="#555"
                        value={data}
                        onChangeText={setData}
                    />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Horário</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="HH:MM"
                        placeholderTextColor="#555"
                        value={horario}
                        onChangeText={setHorario}
                    />
                </View>
            </View>

            {/* Local */}
            <Text style={styles.label}>Local / cidade</Text>
            <TextInput
                style={styles.input}
                placeholder="Ex: Rio de Janeiro"
                placeholderTextColor="#555"
                value={local}
                onChangeText={setLocal}
            />

            {/* Gênero */}
            <Text style={styles.label}>Gênero</Text>
            <View style={styles.generos}>
                {GENEROS.map(g => (
                    <TouchableOpacity
                        key={g}
                        style={[styles.generoBtn, genero === g && styles.generoBtnAtivo]}
                        onPress={() => setGenero(g)}
                    >
                        <Text style={[styles.generoText, genero === g && styles.generoTextAtivo]}>{g}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Salvar */}
            <TouchableOpacity style={styles.salvarBtn} onPress={handleSalvar} disabled={salvando || uploading}>
                {salvando ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.salvarText}>Salvar show</Text>
                )}
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0D0D0D', padding: 24, paddingTop: 60 },
    backBtn: { marginBottom: 16 },
    backText: { color: '#7C3AED', fontSize: 16 },
    title: { color: '#fff', fontSize: 28, fontWeight: 'bold', marginBottom: 24 },
    imagePicker: { borderRadius: 12, overflow: 'hidden', marginBottom: 24, height: 180 },
    imagePreview: { width: '100%', height: '100%' },
    imagePlaceholder: {
        flex: 1, backgroundColor: '#1A1A2E', borderRadius: 12,
        alignItems: 'center', justifyContent: 'center', borderWidth: 1,
        borderColor: '#2D2D4E', borderStyle: 'dashed',
    },
    imagePlaceholderIcon: { fontSize: 32, marginBottom: 8 },
    imagePlaceholderText: { color: '#888', fontSize: 15 },
    imagePlaceholderSub: { color: '#555', fontSize: 12, marginTop: 4 },
    uploadingOverlay: {
        ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.6)',
        alignItems: 'center', justifyContent: 'center',
    },
    label: { color: '#ccc', fontSize: 13, marginBottom: 6 },
    input: {
        backgroundColor: '#1A1A2E', color: '#fff', borderRadius: 10,
        paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, marginBottom: 16,
    },
    row: { flexDirection: 'row' },
    generos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 32 },
    generoBtn: {
        borderWidth: 1, borderColor: '#333', borderRadius: 20,
        paddingHorizontal: 16, paddingVertical: 8,
    },
    generoBtnAtivo: { backgroundColor: '#7C3AED', borderColor: '#7C3AED' },
    generoText: { color: '#888', fontSize: 14 },
    generoTextAtivo: { color: '#fff' },
    salvarBtn: {
        backgroundColor: '#7C3AED', borderRadius: 12,
        paddingVertical: 16, alignItems: 'center',
    },
    salvarText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});