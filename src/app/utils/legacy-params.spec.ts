import { isLegacyItem, legacyItemToItem, parseLegacyItemParam, parseLegacyMessage } from './legacy-params';

describe('legacy-params', () => {
  it('parses the original query-param JSON payload', () => {
    const raw = JSON.stringify({ id: 1, name: 'Item One', description: 'Description of Item One' });
    expect(parseLegacyItemParam(raw)).toEqual({
      id: 1,
      name: 'Item One',
      description: 'Description of Item One',
    });
  });

  it('returns null for missing or invalid payloads', () => {
    expect(parseLegacyItemParam(null)).toBeNull();
    expect(parseLegacyItemParam('not-json')).toBeNull();
    expect(parseLegacyItemParam(JSON.stringify({ id: 1 }))).toBeNull();
    expect(isLegacyItem({ id: 1, name: 'A', description: 'B' })).toBeTrue();
  });

  it('trims the legacy message and converts items', () => {
    expect(parseLegacyMessage('  hello  ')).toBe('hello');
    const item = legacyItemToItem({ id: 2, name: 'Item Two', description: 'Desc' }, 'Saved note');
    expect(item.id).toBe('2');
    expect(item.notes[0].body).toBe('Saved note');
  });
});
