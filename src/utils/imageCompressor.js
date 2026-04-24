import imageCompression from 'browser-image-compression';
export async function compressImageFromWebPath(webPath) {
    const response = await fetch(webPath);
    const blob = await response.blob();
    const compressed = await imageCompression(blob, {
        maxSizeMB: 0.5,
        maxWidthOrHeight: 1600,
        useWebWorker: true,
        initialQuality: 0.75
    });
    const dataUrl = await imageCompression.getDataUrlFromFile(compressed);
    return {
        dataUrl,
        sizeKb: Number((compressed.size / 1024).toFixed(2))
    };
}
