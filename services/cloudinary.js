// services/cloudinary.js
import { CLOUD_NAME, UPLOAD_PRESET } from '../constants';

export async function uploadImage(photoUri) {
    const fileName = photoUri.split('/').pop();
    const fileType = fileName.split('.').pop();

    const formData = new FormData();
    formData.append('file', {
        uri: photoUri,
        type: `image/${fileType}`,
        name: fileName,
    });
    formData.append('upload_preset', UPLOAD_PRESET);
    formData.append('tags', UPLOAD_PRESET);

    const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        {
            method: 'POST',
            body: formData,
        }
    );

    const data = await res.json();

    if (!data.secure_url) {
        throw new Error(data.error?.message || 'Falha no upload');
    }

    return data.secure_url; // ← esse é o link que você associa ao show
}