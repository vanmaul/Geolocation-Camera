import axios from 'axios';
class ApiService {
    async sendTelegramRecord(record) {
        const token = import.meta.env.VITE_TELEGRAM_BOT_TOKEN;
        const chatId = import.meta.env.VITE_TELEGRAM_CHAT_ID;
        const caption = [
            '<b>Enterprise Spatial Alert</b> 📍',
            `🧭 <b>Zone</b>: ${record.zoneType}`,
            `📏 <b>Distance</b>: ${record.distanceFromLastKm} km`,
            `🕒 <b>Waktu</b>: ${record.createdAtIso}`,
            `👤 <b>User</b>: ${record.userId}`,
            `🛣️ <b>Jalan</b>: ${record.address.street}`,
            `🏙️ <b>Kecamatan</b>: ${record.address.district}`,
            `🏛️ <b>Kabupaten</b>: ${record.address.regency}`,
            `🗺️ <b>Alamat</b>: ${record.address.fullAddress}`,
            `🌐 <b>Koordinat</b>: ${record.coordinates.latitude}, ${record.coordinates.longitude}`
        ].join('\n');
        if (record.photoDataUrl) {
            const blob = this.dataUrlToBlob(record.photoDataUrl);
            const formData = new FormData();
            formData.append('chat_id', chatId);
            formData.append('parse_mode', 'HTML');
            formData.append('caption', caption);
            formData.append('photo', blob, record.photoMetadata.fileName);
            await axios.post(`https://api.telegram.org/bot${token}/sendPhoto`, formData, {
                timeout: 15000,
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            return;
        }
        await axios.post(`https://api.telegram.org/bot${token}/sendMessage`, {
            chat_id: chatId,
            parse_mode: 'HTML',
            text: caption
        }, { timeout: 15000 });
    }
    async sendWhatsAppPlaceholder(record) {
        const endpoint = import.meta.env.VITE_WHATSAPP_ENDPOINT;
        const token = import.meta.env.VITE_WHATSAPP_TOKEN;
        await axios.post(endpoint, {
            message: `Placeholder WA: ${record.zoneType} - ${record.address.fullAddress}`,
            metadata: record
        }, {
            headers: {
                Authorization: `Bearer ${token}`
            },
            timeout: 12000
        });
    }
    dataUrlToBlob(dataUrl) {
        const [header, data] = dataUrl.split(',');
        const mime = header.match(/:(.*?);/)?.[1] || 'image/jpeg';
        const binary = atob(data);
        const array = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) {
            array[i] = binary.charCodeAt(i);
        }
        return new Blob([array], { type: mime });
    }
}
export const apiService = new ApiService();
