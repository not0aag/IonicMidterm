import { StorageService } from './storage.service';

describe('StorageService', () => {
  let storage: StorageService;
  const key = 'item-studio.test-key';

  beforeEach(async () => {
    storage = new StorageService();
    await storage.remove(key);
  });

  afterEach(async () => {
    await storage.remove(key);
  });

  it('round-trips values through Preferences with a localStorage fallback', async () => {
    expect(await storage.get(key)).toBeNull();
    await storage.set(key, 'saved');
    expect(await storage.get(key)).toBe('saved');
    await storage.remove(key);
    expect(await storage.get(key)).toBeNull();
  });
});
