import { Injectable } from '@angular/core';
import { StorageService } from '../services/storage.service';

@Injectable()
export class MemoryStorageService extends StorageService {
  private readonly data = new Map<string, string>();

  override async get(key: string): Promise<string | null> {
    return this.data.get(key) ?? null;
  }

  override async set(key: string, value: string): Promise<void> {
    this.data.set(key, value);
  }

  override async remove(key: string): Promise<void> {
    this.data.delete(key);
  }
}
