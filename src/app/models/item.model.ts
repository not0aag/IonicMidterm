export interface Note {
  id: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface Item {
  id: string;
  name: string;
  description: string;
  category?: string;
  tags: string[];
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
  notes: Note[];
  imageUrl?: string;
}

export interface ItemDraft {
  name: string;
  description: string;
  category?: string;
  tags: string[];
  imageUrl?: string;
}

export interface LegacyMidtermItem {
  id: number | string;
  name: string;
  description: string;
}

export const ITEM_NAME_MAX = 80;
export const ITEM_DESCRIPTION_MAX = 400;
export const ITEM_CATEGORY_MAX = 40;
export const ITEM_TAG_MAX = 24;
export const ITEM_TAGS_MAX = 8;
export const NOTE_BODY_MAX = 1000;
export const SCHEMA_VERSION = 1;
