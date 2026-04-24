import { Storage } from '@ionic/storage';
import { decryptText, encryptText } from '@/utils/crypto';
const KEYS = {
    records: 'field_records',
    pending: 'pending_sync_records',
    lastCoordinates: 'last_coordinates'
};
class StorageService {
    storage = null;
    async init() {
        if (this.storage) {
            return;
        }
        const storage = new Storage({
            name: '__enterprise_spatial_docs',
            storeName: 'field_ops'
        });
        this.storage = await storage.create();
    }
    assertReady() {
        if (!this.storage) {
            throw new Error('Storage belum diinisialisasi. Panggil init() terlebih dahulu.');
        }
        return this.storage;
    }
    async getRecords() {
        const storage = this.assertReady();
        const encrypted = await storage.get(KEYS.records);
        if (!encrypted) {
            return [];
        }
        return JSON.parse(decryptText(encrypted));
    }
    async saveRecords(records) {
        const storage = this.assertReady();
        const encrypted = encryptText(JSON.stringify(records));
        await storage.set(KEYS.records, encrypted);
    }
    async appendRecord(record) {
        const records = await this.getRecords();
        records.unshift(record);
        await this.saveRecords(records);
    }
    async getPendingRecords() {
        const storage = this.assertReady();
        const encrypted = await storage.get(KEYS.pending);
        if (!encrypted) {
            return [];
        }
        return JSON.parse(decryptText(encrypted));
    }
    async savePendingRecords(records) {
        const storage = this.assertReady();
        const encrypted = encryptText(JSON.stringify(records));
        await storage.set(KEYS.pending, encrypted);
    }
    async queuePending(record) {
        const pending = await this.getPendingRecords();
        pending.push(record);
        await this.savePendingRecords(pending);
    }
    async clearPendingByIds(recordIds) {
        const pending = await this.getPendingRecords();
        const filtered = pending.filter((record) => !recordIds.includes(record.id));
        await this.savePendingRecords(filtered);
    }
    async getLastCoordinates() {
        const storage = this.assertReady();
        const encrypted = await storage.get(KEYS.lastCoordinates);
        if (!encrypted) {
            return null;
        }
        return JSON.parse(decryptText(encrypted));
    }
    async saveLastCoordinates(coords) {
        const storage = this.assertReady();
        const encrypted = encryptText(JSON.stringify(coords));
        await storage.set(KEYS.lastCoordinates, encrypted);
    }
}
export const storageService = new StorageService();
