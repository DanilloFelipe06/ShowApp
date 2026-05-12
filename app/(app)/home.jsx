// app/(app)/home.jsx
import { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity, FlatList,
    TextInput, ActivityIndicator
} from 'react-native';
import { router } from 'expo-router';
import { signOut } from 'firebase/auth';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db } from '../../firebaseConfig';

export default function Home() {
    const [shows, setShows] = useState([]);
    const [busca, setBusca] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const user = auth.currentUser;
        if (!user) return;

        const q = query(collection(db, 'shows'), where('userId', '==', user.uid));
        const unsub = onSnapshot(q, (snap) => {
            setShows(snap.docs.map(d => ({ id: d.id, ...d.data() })));
            setLoading(false);
        });

        return unsub;
    }, []);

    async function handleLogout() {
        await signOut(auth);
        router.replace('/(auth)/login');
    }

    const generoIcone = {
        'Rock': '🎸', 'Pop': '🎤', 'Jazz': '🎷',
        'Eletrônico': '🎧', 'Sertanejo': '🤠', 'Funk': '🎵',
    };

    const showsFiltrados = shows.filter(s =>
        s.nome.toLowerCase().includes(busca.toLowerCase())
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Meus Shows</Text>
                <TouchableOpacity onPress={() => router.push('/(app)/novo-show')} style={styles.addBtn}>
                    <Text style={styles.addText}>＋</Text>
                </TouchableOpacity>
            </View>

            {/* Busca */}
            <TextInput
                style={styles.search}
                placeholder="Buscar show..."
                placeholderTextColor="#555"
                value={busca}
                onChangeText={setBusca}
            />

            {/* Lista */}
            {loading ? (
                <ActivityIndicator size="large" color="#7C3AED" style={{ marginTop: 40 }} />
            ) : showsFiltrados.length === 0 ? (
                <Text style={styles.empty}>Nenhum show cadastrado ainda</Text>
            ) : (
                <FlatList
                    data={showsFiltrados}
                    keyExtractor={item => item.id}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.card}
                            onPress={() => router.push({ pathname: '/(app)/show/[id]', params: { id: item.id } })}
                        >
                            <View style={styles.cardIcone}>
                                <Text style={{ fontSize: 22 }}>{generoIcone[item.genero] || '🎵'}</Text>
                            </View>
                            <View style={styles.cardInfo}>
                                <Text style={styles.cardNome}>{item.nome}</Text>
                                <Text style={styles.cardSub}>{item.genero} • {item.data} • {item.local}</Text>
                            </View>
                            <Text style={styles.cardArrow}>›</Text>
                        </TouchableOpacity>
                    )}
                    contentContainerStyle={{ paddingBottom: 20 }}
                />
            )}

            {/* Logout */}
            <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
                <Text style={styles.logoutText}>Sair</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0D0D0D', padding: 24, paddingTop: 60 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    title: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
    addBtn: { backgroundColor: '#7C3AED', width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
    addText: { color: '#fff', fontSize: 22, lineHeight: 28 },
    search: {
        backgroundColor: '#1A1A2E', color: '#fff', borderRadius: 10,
        paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, marginBottom: 20,
    },
    empty: { color: '#555', textAlign: 'center', marginTop: 60, fontSize: 15 },
    card: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A2E',
        borderRadius: 12, padding: 14, marginBottom: 12,
    },
    cardIcone: {
        width: 46, height: 46, borderRadius: 10, backgroundColor: '#2D1B69',
        alignItems: 'center', justifyContent: 'center', marginRight: 12,
    },
    cardNome: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
    cardSub: { color: '#888', fontSize: 12, marginTop: 2 },
    cardArrow: { color: '#555', fontSize: 22, marginLeft: 'auto' },
    logoutBtn: { alignItems: 'center', paddingVertical: 12, marginTop: 8 },
    logoutText: { color: '#555', fontSize: 14 },
});