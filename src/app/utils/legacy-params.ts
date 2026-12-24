import { Item, LegacyMidtermItem, Note } from '../models/item.model';
import { nowIso } from './id';

export function parseLegacyItemParam(raw: string | null): LegacyMidtermItem | null {
  if (!raw) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isLegacyItem(parsed)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function parseLegacyMessage(raw: string | null): string {
  return raw?.trim() ?? '';
}

export function isLegacyItem(value: unknown): value is LegacyMidtermItem {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  const idOk = typeof candidate['id'] === 'number' || typeof candidate['id'] === 'string';
  return idOk && typeof candidate['name'] === 'string' && typeof candidate['description'] === 'string';
}

export function legacyItemToItem(legacy: LegacyMidtermItem, message = ''): Item {
  const timestamp = nowIso();
  const notes: Note[] = message
    ? [
        {
          id: `legacy-note-${String(legacy.id)}`,
          body: message,
          createdAt: timestamp,
          updatedAt: timestamp,
        },
      ]
    : [];
  return {
    id: String(legacy.id),
    name: legacy.name,
    description: legacy.description,
    tags: [],
    favorite: false,
    createdAt: timestamp,
    updatedAt: timestamp,
    notes,
  };
}
