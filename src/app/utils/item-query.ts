import { Item } from '../models/item.model';
import { SortOption } from '../models/settings.model';

export interface ItemQuery {
  search: string;
  category: string | null;
  tag: string | null;
  favoritesOnly: boolean;
  sort: SortOption;
}

export function matchesSearch(item: Item, search: string): boolean {
  const needle = search.trim().toLowerCase();
  if (!needle) {
    return true;
  }
  const haystack = [
    item.name,
    item.description,
    item.category ?? '',
    item.tags.join(' '),
    item.notes.map((note) => note.body).join(' '),
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(needle);
}

export function filterItems(items: Item[], query: ItemQuery): Item[] {
  return items.filter((item) => {
    if (query.favoritesOnly && !item.favorite) {
      return false;
    }
    if (query.category && item.category !== query.category) {
      return false;
    }
    if (query.tag && !item.tags.includes(query.tag)) {
      return false;
    }
    return matchesSearch(item, query.search);
  });
}

export function sortItems(items: Item[], sort: SortOption): Item[] {
  const copy = [...items];
  copy.sort((a, b) => {
    if (sort === 'name-asc') {
      return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
    }
    if (sort === 'newest') {
      return b.createdAt.localeCompare(a.createdAt);
    }
    return b.updatedAt.localeCompare(a.updatedAt);
  });
  return copy;
}

export function queryItems(items: Item[], query: ItemQuery): Item[] {
  return sortItems(filterItems(items, query), query.sort);
}

export function uniqueCategories(items: Item[]): string[] {
  const values = new Set<string>();
  for (const item of items) {
    if (item.category?.trim()) {
      values.add(item.category.trim());
    }
  }
  return [...values].sort((a, b) => a.localeCompare(b));
}

export function uniqueTags(items: Item[]): string[] {
  const values = new Set<string>();
  for (const item of items) {
    for (const tag of item.tags) {
      values.add(tag);
    }
  }
  return [...values].sort((a, b) => a.localeCompare(b));
}
