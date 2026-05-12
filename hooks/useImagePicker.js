// hooks/useImagePicker.js
import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { uploadImage } from '../services/cloudinary';

export function useImagePicker() {
    const [localUri, setLocalUri] = useState(null);   // preview local
    const [remoteUrl, setRemoteUrl] = useState(null); // URL final do Cloudinary
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState(null);

    async function pick() {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            setError('Permissão de galeria negada');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [16, 9],
            quality: 0.8,
        });

        if (result.canceled) return;

        const asset = result.assets[0];
        setLocalUri(asset.uri);   // mostra preview imediatamente
        setRemoteUrl(null);
        setError(null);

        // faz upload em background
        setUploading(true);
        try {
            const url = await uploadImage(asset.uri);
            setRemoteUrl(url);
        } catch (err) {
            setError(err.message);
        } finally {
            setUploading(false);
        }
    }

    function reset() {
        setLocalUri(null);
        setRemoteUrl(null);
        setError(null);
    }

    return { localUri, remoteUrl, uploading, error, pick, reset };
}