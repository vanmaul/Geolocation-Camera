import imageCompression from 'browser-image-compression';

export interface CompressedPhoto {
  dataUrl: string;
  sizeKb: number;
}

export async function compressImageFromWebPath(webPath: string): Promise<CompressedPhoto> {
  const response = await fetch(webPath);
  const blob = await response.blob();
  const compressed = await imageCompression(blob as File, {
    maxSizeMB: 0.5,
    maxWidthOrHeight: 1600,
    useWebWorker: true,
    initialQuality: 0.75
  });

  const dataUrl = await imageCompression.getDataUrlFromFile(compressed as File);
  return {
    dataUrl,
    sizeKb: Number((compressed.size / 1024).toFixed(2))
  };
}
