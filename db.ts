
import { Task, Message, ChatGroup, User } from './types';

const DB_NAME = 'ArkanDB';
const DB_VERSION = 1;
const SYNC_CHANNEL = 'arkan_sync_stream';

export type SyncEvent = 
  | { type: 'NEW_MESSAGE'; payload: Message }
  | { type: 'NEW_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: { id: string, status: any } }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'NEW_GROUP'; payload: ChatGroup };

export class StorageService {
  private db: IDBDatabase | null = null;
  private channel: BroadcastChannel;
  private onSyncCallback: ((event: SyncEvent) => void) | null = null;

  constructor() {
    this.channel = new BroadcastChannel(SYNC_CHANNEL);
    this.channel.onmessage = (event) => {
      if (this.onSyncCallback) this.onSyncCallback(event.data);
    };
  }

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = (e) => {
        const db = (e.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains('messages')) db.createObjectStore('messages', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('tasks')) db.createObjectStore('tasks', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('groups')) db.createObjectStore('groups', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('users')) db.createObjectStore('users', { keyPath: 'id' });
      };
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };
      request.onerror = () => reject(request.error);
    });
  }

  setSyncListener(callback: (event: SyncEvent) => void) {
    this.onSyncCallback = callback;
  }

  async save<T>(storeName: string, data: T, broadcast = true): Promise<void> {
    if (!this.db) await this.init();
    const tx = this.db!.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(data);
    
    if (broadcast) {
      // إرسال الحدث للمستخدمين الآخرين
      let eventType: SyncEvent['type'] | null = null;
      if (storeName === 'messages') eventType = 'NEW_MESSAGE';
      if (storeName === 'tasks') eventType = 'NEW_TASK';
      if (storeName === 'groups') eventType = 'NEW_GROUP';
      
      if (eventType) {
        this.channel.postMessage({ type: eventType, payload: data });
      }
    }
    
    return new Promise((res) => (tx.oncomplete = () => res()));
  }

  async getAll<T>(storeName: string): Promise<T[]> {
    if (!this.db) await this.init();
    return new Promise((resolve) => {
      const tx = this.db!.transaction(storeName, 'readonly');
      const request = tx.objectStore(storeName).getAll();
      request.onsuccess = () => resolve(request.result);
    });
  }

  async delete(storeName: string, id: string, broadcast = true): Promise<void> {
    if (!this.db) await this.init();
    const tx = this.db!.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(id);
    
    if (broadcast && storeName === 'tasks') {
      this.channel.postMessage({ type: 'DELETE_TASK', payload: id });
    }
  }

  // ميثود مخصصة لتحديث الحالة وبثها
  async broadcastUpdate(event: SyncEvent) {
    this.channel.postMessage(event);
  }
}

export const dbService = new StorageService();
