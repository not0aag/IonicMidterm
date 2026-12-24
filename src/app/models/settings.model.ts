export type ThemePreference = 'light' | 'dark' | 'system';
export type SortOption = 'name-asc' | 'newest' | 'updated';
export type ViewMode = 'list' | 'grid';

export interface AppSettings {
  theme: ThemePreference;
  defaultSort: SortOption;
  viewMode: ViewMode;
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  defaultSort: 'updated',
  viewMode: 'list',
};

export const SORT_LABELS: Record<SortOption, string> = {
  'name-asc': 'Name A–Z',
  newest: 'Newest',
  updated: 'Recently updated',
};
