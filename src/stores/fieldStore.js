import { defineStore } from 'pinia';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Network } from '@capacitor/network';
import { storageService } from '@/services/StorageService';
import { locationService } from '@/services/LocationService';
import { apiService } from '@/services/ApiService';
import { compressImageFromWebPath } from '@/utils/imageCompressor';
export const useFieldStore = defineStore('fieldStore', {
    state: () => ({
        records: [],
        pendingCount: 0,
        isBusy: false,
        isLoadingLocation: false,
        errorMessage: null
    }),
    actions: {
        async init() {
            await storageService.init();
            this.records = await storageService.getRecords();
            this.pendingCount = (await storageService.getPendingRecords()).length;
        },
        async captureField(payload) {
            this.errorMessage = null;
            this.isBusy = true;
            this.isLoadingLocation = true;
            try {
                const coordinates = await locationService.getCurrentLocationWithFallback();
                const zone = await locationService.resolveZone(coordinates);
                const photo = await Camera.getPhoto({
                    quality: 95,
                    source: CameraSource.Camera,
                    resultType: CameraResultType.Uri,
                    saveToGallery: true,
                    correctOrientation: true,
                    promptLabelHeader: 'Dokumentasi Lapangan',
                    promptLabelPhoto: 'Ambil dari Galeri',
                    promptLabelPicture: 'Ambil Foto'
                });
                this.isLoadingLocation = false;
                const compressed = photo.webPath
                    ? await compressImageFromWebPath(photo.webPath)
                    : { dataUrl: undefined, sizeKb: 0 };
                const address = await locationService.reverseGeocode(coordinates).catch(() => ({
                    fullAddress: 'Alamat belum tersedia (offline). Akan diperbarui saat sinkronisasi.',
                    street: '-',
                    district: '-',
                    regency: '-'
                }));
                const nowIso = new Date().toISOString();
                const record = {
                    id: crypto.randomUUID(),
                    userId: payload.userId,
                    zoneType: zone.zoneType,
                    distanceFromLastKm: zone.distanceFromLastKm,
                    coordinates,
                    lastCoordinates: zone.lastCoordinates || undefined,
                    address,
                    photoDataUrl: compressed.dataUrl,
                    photoWebPath: photo.webPath,
                    photoMetadata: {
                        fileName: `field-${Date.now()}.jpg`,
                        format: photo.format || 'jpeg',
                        compressedSizeKb: compressed.sizeKb,
                        capturedAtIso: nowIso
                    },
                    synced: false,
                    createdAtIso: nowIso
                };
                await storageService.appendRecord(record);
                await storageService.queuePending(record);
                await storageService.saveLastCoordinates(coordinates);
                this.records.unshift(record);
                this.pendingCount += 1;
                await this.syncPending();
            }
            catch (error) {
                this.errorMessage =
                    error instanceof Error
                        ? error.message
                        : 'Terjadi gangguan saat memproses dokumentasi lapangan.';
            }
            finally {
                this.isBusy = false;
                this.isLoadingLocation = false;
            }
        },
        async syncPending() {
            const network = await Network.getStatus();
            if (!network.connected) {
                return;
            }
            const pending = await storageService.getPendingRecords();
            if (!pending.length) {
                this.pendingCount = 0;
                return;
            }
            const syncedIds = [];
            for (const record of pending) {
                try {
                    await apiService.sendTelegramRecord(record);
                    await apiService.sendWhatsAppPlaceholder(record).catch(() => undefined);
                    syncedIds.push(record.id);
                }
                catch {
                    break;
                }
            }
            if (!syncedIds.length) {
                return;
            }
            await storageService.clearPendingByIds(syncedIds);
            this.pendingCount = (await storageService.getPendingRecords()).length;
            const updatedRecords = this.records.map((record) => syncedIds.includes(record.id) ? { ...record, synced: true } : record);
            this.records = updatedRecords;
            await storageService.saveRecords(updatedRecords);
        }
    }
});
