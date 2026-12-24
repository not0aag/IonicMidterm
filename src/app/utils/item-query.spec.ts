import { SEED_ITEMS } from '../data/seed-items';
import { filterItems, matchesSearch, queryItems, sortItems, uniqueCategories, uniqueTags } from './item-query';

describe('item-query', () => {
  it('matches name, tag, and note text', () => {
    expect(matchesSearch(SEED_ITEMS[0], 'item one')).toBeTrue();
    expect(matchesSearch(SEED_ITEMS[0], 'planning')).toBeTrue();
    expect(matchesSearch(SEED_ITEMS[0], 'original midterm')).toBeTrue();
    expect(matchesSearch(SEED_ITEMS[0], 'zzzz')).toBeFalse();
  });

  it('filters by favorite, category, and tag', () => {
    const favorites = filterItems(SEED_ITEMS, {
      search: '',
      category: null,
      tag: null,
      favoritesOnly: true,
      sort: 'updated',
    });
    expect(favorites.every((item) => item.favorite)).toBeTrue();

    const studio = filterItems(SEED_ITEMS, {
      search: '',
      category: 'Studio',
      tag: null,
      favoritesOnly: false,
      sort: 'updated',
    });
    expect(studio.every((item) => item.category === 'Studio')).toBeTrue();

    const tagged = filterItems(SEED_ITEMS, {
      search: '',
      category: null,
      tag: 'midterm',
      favoritesOnly: false,
      sort: 'updated',
    });
    expect(tagged.map((item) => item.id)).toEqual(['3']);
  });

  it('sorts by name, newest, and recently updated', () => {
    const byName = sortItems(SEED_ITEMS, 'name-asc').map((item) => item.name);
    expect(byName[0]).toBe('Field Notes');

    const newest = sortItems(SEED_ITEMS, 'newest');
    expect(newest[0].id).toBe('5');

    const updated = sortItems(SEED_ITEMS, 'updated');
    expect(updated[0].id).toBe('5');
  });

  it('queries and lists unique categories and tags', () => {
    const result = queryItems(SEED_ITEMS, {
      search: 'item',
      category: null,
      tag: null,
      favoritesOnly: false,
      sort: 'name-asc',
    });
    expect(result.map((item) => item.name)).toEqual(['Item One', 'Item Three', 'Item Two']);
    expect(uniqueCategories(SEED_ITEMS)).toContain('Study');
    expect(uniqueTags(SEED_ITEMS)).toContain('ideas');
  });
});
