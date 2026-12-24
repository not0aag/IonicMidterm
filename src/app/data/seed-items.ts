import { Item } from '../models/item.model';

const SEED_TIME = '2025-03-05T17:57:00.000Z';

export const SEED_ITEMS: Item[] = [
  {
    id: '1',
    name: 'Item One',
    description: 'Description of Item One',
    category: 'Studio',
    tags: ['starter', 'planning'],
    favorite: false,
    createdAt: SEED_TIME,
    updatedAt: SEED_TIME,
    notes: [
      {
        id: 'note-1-1',
        body: 'Original midterm sample. Use this card to try notes, tags, and favorites.',
        createdAt: SEED_TIME,
        updatedAt: SEED_TIME,
      },
    ],
  },
  {
    id: '2',
    name: 'Item Two',
    description: 'Description of Item Two',
    category: 'Personal',
    tags: ['ideas'],
    favorite: true,
    createdAt: '2025-03-05T18:10:00.000Z',
    updatedAt: '2025-03-05T18:10:00.000Z',
    notes: [],
  },
  {
    id: '3',
    name: 'Item Three',
    description: 'Description of Item Three',
    category: 'Study',
    tags: ['midterm', 'notes'],
    favorite: false,
    createdAt: '2025-03-05T18:22:00.000Z',
    updatedAt: '2025-03-05T18:22:00.000Z',
    notes: [
      {
        id: 'note-3-1',
        body: 'Attach a message from the Items tab to keep the original midterm flow.',
        createdAt: '2025-03-05T18:22:00.000Z',
        updatedAt: '2025-03-05T18:22:00.000Z',
      },
    ],
  },
  {
    id: '4',
    name: 'Field Notes',
    description: 'Capture observations, follow-ups, and references in one place.',
    category: 'Studio',
    tags: ['research', 'draft'],
    favorite: true,
    createdAt: '2025-03-06T09:00:00.000Z',
    updatedAt: '2025-03-08T14:30:00.000Z',
    notes: [],
  },
  {
    id: '5',
    name: 'Launch Checklist',
    description: 'Track the remaining polish work before sharing the collection.',
    category: 'Work',
    tags: ['todo', 'review'],
    favorite: false,
    createdAt: '2025-03-07T11:15:00.000Z',
    updatedAt: '2025-03-09T16:45:00.000Z',
    notes: [],
  },
];
