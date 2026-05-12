// app/(app)/show/[id].jsx
import { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity,
    Image, ActivityIndicator, Alert, ScrollView
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { doc, getDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../../../firebaseConfig';

export default function DetalheShow() {
    const { id } = useLocalSearchParams();
    const [show, setShow] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function carregar() {
            const snap = await getDoc(doc(db, 'shows', id));
            if (snap.exists()) setShow({ id: snap.id, ...snap.data() });
            setLoading(false);
        }
        carregar();
    }, [id]);

    async function handleDeletar() {
        Alert.alert('Excluir show', 'Tem certeza que deseja excluir este show?', [
            { text: 'Cancelar', style: 'cancel' },
            {
                text: 'Excluir', style: 'destructive',
                onPress: async () => {
                    await deleteDoc(doc(db, 'shows', id));
                    router.back();
                }
            }
        ]);
    }

    if (loading) return (
        <View style={styles.center}>
            <ActivityIndicator size="large" color="#7C3AED" />
        </View>
    );

    if (!show) return (
        <View style={styles.center}>
            <Text style={{ color: '#fff' }}>Show não encontrado</Text>
        </View>
    );

    return (
        <ScrollView style={styles.container}>
            {/* Banner */}
            <View style={styles.banner}>
                {show.imagemUrl ? (
                    <Image source={{ uri: show.imagemUrl }} style={styles.bannerImage} />
                ) : (
                    <View style={styles.bannerPlaceholder}>
                        <Text style={{ fontSize: 48 }}>🎵</Text>
                    </View>
                )}
                <View style={styles.generoTag}>
                    <Text style={styles.generoText}>{show.genero}</Text>
                </View>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Text style={styles.backText}>← Voltar</Text>
                </TouchableOpacity>
            </View>

            {/* Infos */}
            <View style={styles.content}>
                <Text style={styles.nome}>{show.nome}</Text>

                <View style={styles.infoRow}>
                    <View style={styles.infoItem}>
                        <Text style={styles.infoIcon}>📅</Text>
                        <Text style={styles.infoLabel}>Data</Text>
                        <Text style={styles.infoValue}>{show.data}</Text>
                    </View>
                    <View style={styles.infoItem}>
                        <Text style={styles.infoIcon}>🕐</Text>
                        <Text style={styles.infoLabel}>Horário</Text>
                        <Text style={styles.infoValue}>{show.horario}</Text>
                    </View>
                    <View style={styles.infoItem}>
                        <Text style={styles.infoIcon}>📍</Text>
                        <Text style={styles.infoLabel}>Local</Text>
                        <Text style={styles.infoValue}>{show.local}</Text>
                    </View>
                </View>

                {/* Ações */}
                <View style={styles.acoes}>
                    <TouchableOpacity style={styles.acaoBtn}>
                        <Text style={styles.acaoIcon}>✏️</Text>
                        <Text style={styles.acaoText}>Editar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.acaoBtn}>
                        <Text style={styles.acaoIcon}>🔗</Text>
                        <Text style={styles.acaoText}>Compartilhar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.acaoBtn]} onPress={handleDeletar}>
                        <Text style={styles.acaoIcon}>🗑️</Text>
                        <Text style={[styles.acaoText, { color: '#ff4d4d' }]}>Excluir</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0D0D0D' },
    center: { flex: 1, backgroundColor: '#0D0D0D', alignItems: 'center', justifyContent: 'center' },
    banner: { height: 220, position: 'relative' },
    bannerImage: { width: '100%', height: '100%' },
    bannerPlaceholder: {
        width: '100%', height: '100%', backgroundColor: '#2D1B69',
        alignItems: 'center', justifyContent: 'center',
    },
    backBtn: {
        position: 'absolute', top: 50, left: 20,
        backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 20,
        paddingHorizontal: 14, paddingVertical: 6,
    },
    backText: { color: '#fff', fontSize: 14 },
    generoTag: {
        position: 'absolute', top: 50, right: 20,
        backgroundColor: '#7C3AED', borderRadius: 20,
        paddingHorizontal: 14, paddingVertical: 6,
    },
    generoText: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
    content: { padding: 24 },
    nome: { color: '#fff', fontSize: 26, fontWeight: 'bold', marginBottom: 20 },
    infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 28 },
    infoItem: { alignItems: 'center' },
    infoIcon: { fontSize: 18, marginBottom: 4 },
    infoLabel: { color: '#888', fontSize: 11, marginBottom: 2 },
    infoValue: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
    acoes: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 32 },
    acaoBtn: { alignItems: 'center', gap: 4 },
    acaoIcon: { fontSize: 22 },
    acaoText: { color: '#ccc', fontSize: 13 },
});