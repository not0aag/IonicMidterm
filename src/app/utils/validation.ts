import {
  ITEM_CATEGORY_MAX,
  ITEM_DESCRIPTION_MAX,
  ITEM_NAME_MAX,
  ITEM_TAG_MAX,
  ITEM_TAGS_MAX,
  ItemDraft,
  NOTE_BODY_MAX,
} from '../models/item.model';

export interface DraftErrors {
  name?: string;
  description?: string;
  category?: string;
  tags?: string;
  imageUrl?: string;
}

export function parseTags(raw: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const part of raw.split(',')) {
    const tag = part.trim();
    if (!tag) {
      continue;
    }
    const key = tag.toLowerCase();
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    tags.push(tag);
  }
  return tags;
}

export function validateDraft(draft: ItemDraft): DraftErrors {
  const errors: DraftErrors = {};
  const name = draft.name.trim();
  if (!name) {
    errors.name = 'Name is required.';
  } else if (name.length > ITEM_NAME_MAX) {
    errors.name = `Name must be ${ITEM_NAME_MAX} characters or fewer.`;
  }

  if (draft.description.length > ITEM_DESCRIPTION_MAX) {
    errors.description = `Description must be ${ITEM_DESCRIPTION_MAX} characters or fewer.`;
  }

  if (draft.category && draft.category.trim().length > ITEM_CATEGORY_MAX) {
    errors.category = `Category must be ${ITEM_CATEGORY_MAX} characters or fewer.`;
  }

  if (draft.tags.length > ITEM_TAGS_MAX) {
    errors.tags = `Use at most ${ITEM_TAGS_MAX} tags.`;
  } else if (draft.tags.some((tag) => tag.length > ITEM_TAG_MAX)) {
    errors.tags = `Each tag must be ${ITEM_TAG_MAX} characters or fewer.`;
  }

  if (draft.imageUrl && draft.imageUrl.trim()) {
    try {
      const url = new URL(draft.imageUrl.trim());
      if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        errors.imageUrl = 'Image URL must start with http or https.';
      }
    } catch {
      errors.imageUrl = 'Enter a valid image URL.';
    }
  }

  return errors;
}

export function isDraftValid(draft: ItemDraft): boolean {
  return Object.keys(validateDraft(draft)).length === 0;
}

export function validateNoteBody(body: string): string | null {
  const trimmed = body.trim();
  if (!trimmed) {
    return 'Note cannot be empty.';
  }
  if (trimmed.length > NOTE_BODY_MAX) {
    return `Note must be ${NOTE_BODY_MAX} characters or fewer.`;
  }
  return null;
}
