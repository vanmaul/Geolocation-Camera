import { Storage } from '@ionic/storage';
import type { FieldRecord, Coordinates } from '@/types/field';
import { decryptText, encryptText } from '@/utils/crypto';

const KEYS = {
  records: 'field_records',
  pending: 'pending_sync_records',
  lastCoordinates: 'last_coordinates'
};

class StorageService {
  private storage: Storage | null = null;

  async init(): Promise<void> {
    if (this.storage) {
      return;
    }

    const storage = new Storage({
      name: '__enterprise_spatial_docs',
      storeName: 'field_ops'
    });

    this.storage = await storage.create();
  }

  private assertReady(): Storage {
    if (!this.storage) {
      throw new Error('Storage belum diinisialisasi. Panggil init() terlebih dahulu.');
    }

    return this.storage;
  }

  async getRecords(): Promise<FieldRecord[]> {
    const storage = this.assertReady();
    const encrypted = await storage.get(KEYS.records);
    if (!encrypted) {
      return [];
    }
    return JSON.parse(decryptText(encrypted)) as FieldRecord[];
  }

  async saveRecords(records: FieldRecord[]): Promise<void> {
    const storage = this.assertReady();
    const encrypted = encryptText(JSON.stringify(records));
    await storage.set(KEYS.records, encrypted);
  }

  async appendRecord(record: FieldRecord): Promise<void> {
    const records = await this.getRecords();
    records.unshift(record);
    await this.saveRecords(records);
  }

  async getPendingRecords(): Promise<FieldRecord[]> {
    const storage = this.assertReady();
    const encrypted = await storage.get(KEYS.pending);
    if (!encrypted) {
      return [];
    }
    return JSON.parse(decryptText(encrypted)) as FieldRecord[];
  }

  async savePendingRecords(records: FieldRecord[]): Promise<void> {
    const storage = this.assertReady();
    const encrypted = encryptText(JSON.stringify(records));
    await storage.set(KEYS.pending, encrypted);
  }

  async queuePending(record: FieldRecord): Promise<void> {
    const pending = await this.getPendingRecords();
    pending.push(record);
    await this.savePendingRecords(pending);
  }

  async clearPendingByIds(recordIds: string[]): Promise<void> {
    const pending = await this.getPendingRecords();
    const filtered = pending.filter((record) => !recordIds.includes(record.id));
    await this.savePendingRecords(filtered);
  }

  async getLastCoordinates(): Promise<Coordinates | null> {
    const storage = this.assertReady();
    const encrypted = await storage.get(KEYS.lastCoordinates);
    if (!encrypted) {
      return null;
    }
    return JSON.parse(decryptText(encrypted)) as Coordinates;
  }

  async saveLastCoordinates(coords: Coordinates): Promise<void> {
    const storage = this.assertReady();
    const encrypted = encryptText(JSON.stringify(coords));
    await storage.set(KEYS.lastCoordinates, encrypted);
  }
}

export const storageService = new StorageService();
