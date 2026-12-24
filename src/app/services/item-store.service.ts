import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { SEED_ITEMS } from '../data/seed-items';
import {
  Item,
  ItemDraft,
  LegacyMidtermItem,
  Note,
  SCHEMA_VERSION,
} from '../models/item.model';
import { createId, nowIso } from '../utils/id';
import { legacyItemToItem } from '../utils/legacy-params';
import { STORAGE_KEYS, StorageService } from './storage.service';

interface PersistedState {
  version: number;
  items: Item[];
}

@Injectable({
  providedIn: 'root',
})
export class ItemStoreService {
  private readonly itemsSubject = new BehaviorSubject<Item[]>([]);
  private readonly readySubject = new BehaviorSubject<boolean>(false);

  readonly items$: Observable<Item[]> = this.itemsSubject.asObservable();
  readonly ready$: Observable<boolean> = this.readySubject.asObservable();

  constructor(private readonly storage: StorageService) {}

  snapshot(): Item[] {
    return this.itemsSubject.value.map((item) => cloneItem(item));
  }

  isReady(): boolean {
    return this.readySubject.value;
  }

  getById(id: string): Item | undefined {
    const found = this.itemsSubject.value.find((item) => item.id === id);
    return found ? cloneItem(found) : undefined;
  }

  async load(): Promise<void> {
    const versionRaw = await this.storage.get(STORAGE_KEYS.schemaVersion);
    const itemsRaw = await this.storage.get(STORAGE_KEYS.items);
    const version = versionRaw ? Number(versionRaw) : 0;

    if (!itemsRaw) {
      await this.replaceAll(cloneItems(SEED_ITEMS));
      this.readySubject.next(true);
      return;
    }

    try {
      const parsed: unknown = JSON.parse(itemsRaw);
      const items = migrateItems(parsed, version);
      this.itemsSubject.next(items);
      if (version !== SCHEMA_VERSION) {
        await this.persist();
      }
    } catch {
      await this.replaceAll(cloneItems(SEED_ITEMS));
    }
    this.readySubject.next(true);
  }

  async reload(): Promise<void> {
    this.readySubject.next(false);
    await this.load();
  }

  async create(draft: ItemDraft): Promise<Item> {
    const timestamp = nowIso();
    const item: Item = {
      id: createId('item'),
      name: draft.name.trim(),
      description: draft.description.trim(),
      category: emptyToUndefined(draft.category),
      tags: [...draft.tags],
      favorite: false,
      createdAt: timestamp,
      updatedAt: timestamp,
      notes: [],
      imageUrl: emptyToUndefined(draft.imageUrl),
    };
    this.itemsSubject.next([item, ...this.itemsSubject.value]);
    await this.persist();
    return cloneItem(item);
  }

  async update(id: string, draft: ItemDraft): Promise<Item | undefined> {
    const current = this.itemsSubject.value.find((item) => item.id === id);
    if (!current) {
      return undefined;
    }
    const updated: Item = {
      ...current,
      name: draft.name.trim(),
      description: draft.description.trim(),
      category: emptyToUndefined(draft.category),
      tags: [...draft.tags],
      imageUrl: emptyToUndefined(draft.imageUrl),
      updatedAt: nowIso(),
    };
    this.replaceItem(updated);
    await this.persist();
    return cloneItem(updated);
  }

  async remove(id: string): Promise<Item | undefined> {
    const current = this.itemsSubject.value.find((item) => item.id === id);
    if (!current) {
      return undefined;
    }
    this.itemsSubject.next(this.itemsSubject.value.filter((item) => item.id !== id));
    await this.persist();
    return cloneItem(current);
  }

  async restore(item: Item): Promise<void> {
    if (this.itemsSubject.value.some((existing) => existing.id === item.id)) {
      return;
    }
    this.itemsSubject.next([cloneItem(item), ...this.itemsSubject.value]);
    await this.persist();
  }

  async duplicate(id: string): Promise<Item | undefined> {
    const current = this.itemsSubject.value.find((item) => item.id === id);
    if (!current) {
      return undefined;
    }
    const timestamp = nowIso();
    const copy: Item = {
      ...cloneItem(current),
      id: createId('item'),
      name: `${current.name} copy`,
      favorite: false,
      createdAt: timestamp,
      updatedAt: timestamp,
      notes: current.notes.map((note) => ({
        ...note,
        id: createId('note'),
        createdAt: timestamp,
        updatedAt: timestamp,
      })),
    };
    this.itemsSubject.next([copy, ...this.itemsSubject.value]);
    await this.persist();
    return cloneItem(copy);
  }

  async toggleFavorite(id: string): Promise<Item | undefined> {
    const current = this.itemsSubject.value.find((item) => item.id === id);
    if (!current) {
      return undefined;
    }
    const updated: Item = {
      ...current,
      favorite: !current.favorite,
      updatedAt: nowIso(),
    };
    this.replaceItem(updated);
    await this.persist();
    return cloneItem(updated);
  }

  async addNote(itemId: string, body: string): Promise<Note | undefined> {
    const current = this.itemsSubject.value.find((item) => item.id === itemId);
    if (!current) {
      return undefined;
    }
    const timestamp = nowIso();
    const note: Note = {
      id: createId('note'),
      body: body.trim(),
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    const updated: Item = {
      ...current,
      notes: [...current.notes, note],
      updatedAt: timestamp,
    };
    this.replaceItem(updated);
    await this.persist();
    return { ...note };
  }

  async updateNote(itemId: string, noteId: string, body: string): Promise<Note | undefined> {
    const current = this.itemsSubject.value.find((item) => item.id === itemId);
    if (!current) {
      return undefined;
    }
    const timestamp = nowIso();
    let found: Note | undefined;
    const notes = current.notes.map((note) => {
      if (note.id !== noteId) {
        return note;
      }
      found = { ...note, body: body.trim(), updatedAt: timestamp };
      return found;
    });
    if (!found) {
      return undefined;
    }
    this.replaceItem({ ...current, notes, updatedAt: timestamp });
    await this.persist();
    return { ...found };
  }

  async deleteNote(itemId: string, noteId: string): Promise<boolean> {
    const current = this.itemsSubject.value.find((item) => item.id === itemId);
    if (!current) {
      return false;
    }
    const notes = current.notes.filter((note) => note.id !== noteId);
    if (notes.length === current.notes.length) {
      return false;
    }
    this.replaceItem({ ...current, notes, updatedAt: nowIso() });
    await this.persist();
    return true;
  }

  async upsertLegacy(legacy: LegacyMidtermItem, message = ''): Promise<Item> {
    const id = String(legacy.id);
    const existing = this.itemsSubject.value.find((item) => item.id === id);
    if (existing) {
      if (message.trim()) {
        await this.addNote(id, message);
      }
      return this.getById(id) as Item;
    }
    const created = legacyItemToItem(legacy, message);
    this.itemsSubject.next([created, ...this.itemsSubject.value]);
    await this.persist();
    return cloneItem(created);
  }

  async replaceAll(items: Item[]): Promise<void> {
    this.itemsSubject.next(cloneItems(items));
    await this.persist();
  }

  async resetToSeed(): Promise<void> {
    await this.replaceAll(cloneItems(SEED_ITEMS));
  }

  exportJson(): string {
    const state: PersistedState = {
      version: SCHEMA_VERSION,
      items: this.snapshot(),
    };
    return JSON.stringify(state, null, 2);
  }

  async importJson(raw: string): Promise<void> {
    const parsed: unknown = JSON.parse(raw);
    const items = migrateItems(parsed, SCHEMA_VERSION);
    await this.replaceAll(items);
  }

  private replaceItem(updated: Item): void {
    this.itemsSubject.next(
      this.itemsSubject.value.map((item) => (item.id === updated.id ? updated : item)),
    );
  }

  private async persist(): Promise<void> {
    const state: PersistedState = {
      version: SCHEMA_VERSION,
      items: this.itemsSubject.value,
    };
    await this.storage.set(STORAGE_KEYS.schemaVersion, String(SCHEMA_VERSION));
    await this.storage.set(STORAGE_KEYS.items, JSON.stringify(state));
  }
}

export function migrateItems(parsed: unknown, version: number): Item[] {
  const rawItems = extractRawItems(parsed);
  return rawItems
    .map((entry) => normalizeItem(entry, version))
    .filter((item): item is Item => item !== null);
}

function extractRawItems(parsed: unknown): unknown[] {
  if (Array.isArray(parsed)) {
    return parsed;
  }
  if (typeof parsed === 'object' && parsed !== null && 'items' in parsed) {
    const items = (parsed as { items: unknown }).items;
    return Array.isArray(items) ? items : [];
  }
  return [];
}

function normalizeItem(value: unknown, _version: number): Item | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const candidate = value as Record<string, unknown>;
  if (typeof candidate['name'] !== 'string' || typeof candidate['description'] !== 'string') {
    return null;
  }
  const idValue = candidate['id'];
  if (typeof idValue !== 'string' && typeof idValue !== 'number') {
    return null;
  }
  const timestamp = typeof candidate['createdAt'] === 'string' ? candidate['createdAt'] : nowIso();
  const notes = Array.isArray(candidate['notes'])
    ? candidate['notes'].map((note) => normalizeNote(note)).filter((note): note is Note => note !== null)
    : [];
  const tags = Array.isArray(candidate['tags'])
    ? candidate['tags'].filter((tag): tag is string => typeof tag === 'string')
    : [];

  return {
    id: String(idValue),
    name: candidate['name'],
    description: candidate['description'],
    category: typeof candidate['category'] === 'string' ? candidate['category'] : undefined,
    tags,
    favorite: candidate['favorite'] === true,
    createdAt: timestamp,
    updatedAt: typeof candidate['updatedAt'] === 'string' ? candidate['updatedAt'] : timestamp,
    notes,
    imageUrl: typeof candidate['imageUrl'] === 'string' ? candidate['imageUrl'] : undefined,
  };
}

function normalizeNote(value: unknown): Note | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const candidate = value as Record<string, unknown>;
  if (typeof candidate['id'] !== 'string' || typeof candidate['body'] !== 'string') {
    return null;
  }
  const timestamp = typeof candidate['createdAt'] === 'string' ? candidate['createdAt'] : nowIso();
  return {
    id: candidate['id'],
    body: candidate['body'],
    createdAt: timestamp,
    updatedAt: typeof candidate['updatedAt'] === 'string' ? candidate['updatedAt'] : timestamp,
  };
}

function cloneItem(item: Item): Item {
  return {
    ...item,
    tags: [...item.tags],
    notes: item.notes.map((note) => ({ ...note })),
  };
}

function cloneItems(items: Item[]): Item[] {
  return items.map((item) => cloneItem(item));
}

function emptyToUndefined(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}
