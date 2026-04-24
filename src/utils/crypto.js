const encoder = new TextEncoder();
const decoder = new TextDecoder();
function getSecretBytes() {
    const secret = import.meta.env.VITE_LOCAL_SECRET || 'unsafe-default-secret';
    return encoder.encode(secret);
}
export function encryptText(raw) {
    const payload = encoder.encode(raw);
    const key = getSecretBytes();
    const encrypted = payload.map((byte, index) => byte ^ key[index % key.length]);
    return btoa(String.fromCharCode(...encrypted));
}
export function decryptText(encryptedBase64) {
    const encryptedChars = atob(encryptedBase64)
        .split('')
        .map((char) => char.charCodeAt(0));
    const key = getSecretBytes();
    const decrypted = encryptedChars.map((byte, index) => byte ^ key[index % key.length]);
    return decoder.decode(new Uint8Array(decrypted));
}
