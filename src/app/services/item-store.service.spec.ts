import { TestBed } from '@angular/core/testing';
import { SEED_ITEMS } from '../data/seed-items';
import { MemoryStorageService } from '../testing/memory-storage';
import { ItemStoreService } from './item-store.service';
import { STORAGE_KEYS, StorageService } from './storage.service';

describe('ItemStoreService', () => {
  let store: ItemStoreService;
  let storage: MemoryStorageService;

  beforeEach(async () => {
    storage = new MemoryStorageService();
    TestBed.configureTestingModule({
      providers: [ItemStoreService, { provide: StorageService, useValue: storage }],
    });
    store = TestBed.inject(ItemStoreService);
    await store.load();
  });

  it('seeds the original midterm items when storage is empty', () => {
    const names = store.snapshot().map((item) => item.name);
    expect(names).toContain('Item One');
    expect(names).toContain('Item Two');
    expect(names).toContain('Item Three');
    expect(store.snapshot().length).toBe(SEED_ITEMS.length);
  });

  it('creates, updates, duplicates, and deletes items', async () => {
    const created = await store.create({
      name: 'Sketchbook',
      description: 'Loose ideas',
      category: 'Studio',
      tags: ['draft'],
    });
    expect(store.getById(created.id)?.name).toBe('Sketchbook');

    const updated = await store.update(created.id, {
      name: 'Sketchbook v2',
      description: 'Revised ideas',
      category: 'Studio',
      tags: ['draft', 'review'],
    });
    expect(updated?.name).toBe('Sketchbook v2');

    const copy = await store.duplicate(created.id);
    expect(copy?.name).toBe('Sketchbook v2 copy');
    expect(copy?.id).not.toBe(created.id);

    const removed = await store.remove(created.id);
    expect(removed?.id).toBe(created.id);
    expect(store.getById(created.id)).toBeUndefined();

    await store.restore(removed!);
    expect(store.getById(created.id)?.name).toBe('Sketchbook v2');
  });

  it('toggles favorites and manages notes', async () => {
    const item = store.snapshot()[0];
    const favorited = await store.toggleFavorite(item.id);
    expect(favorited?.favorite).toBe(!item.favorite);

    const note = await store.addNote(item.id, 'Follow up tomorrow');
    expect(note?.body).toBe('Follow up tomorrow');

    const edited = await store.updateNote(item.id, note!.id, 'Follow up Friday');
    expect(edited?.body).toBe('Follow up Friday');

    expect(await store.deleteNote(item.id, note!.id)).toBeTrue();
    expect(store.getById(item.id)?.notes.some((entry) => entry.id === note!.id)).toBeFalse();
  });

  it('round-trips persisted items through storage', async () => {
    await store.create({ name: 'Persisted', description: 'Keep me', tags: [] });
    const raw = await storage.get(STORAGE_KEYS.items);
    expect(raw).toContain('Persisted');

    const next = new ItemStoreService(storage);
    await next.load();
    expect(next.snapshot().some((item) => item.name === 'Persisted')).toBeTrue();
  });

  it('exports, imports, resets, and upserts legacy items', async () => {
    const exported = store.exportJson();
    await store.create({ name: 'Temp', description: '', tags: [] });
    await store.importJson(exported);
    expect(store.snapshot().some((item) => item.name === 'Temp')).toBeFalse();

    await store.resetToSeed();
    expect(store.snapshot().length).toBe(SEED_ITEMS.length);

    const legacy = await store.upsertLegacy(
      { id: 99, name: 'Legacy', description: 'From query params' },
      'Hello from tab1',
    );
    expect(legacy.id).toBe('99');
    expect(store.getById('99')?.notes[0].body).toBe('Hello from tab1');
  });
});
