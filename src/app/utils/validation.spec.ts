import { isDraftValid, parseTags, validateDraft, validateNoteBody } from './validation';

describe('validation', () => {
  it('requires a name and enforces max lengths', () => {
    expect(validateDraft({ name: '', description: '', tags: [] }).name).toContain('required');
    expect(validateDraft({ name: 'A'.repeat(81), description: '', tags: [] }).name).toContain('80');
    expect(isDraftValid({ name: 'Notebook', description: 'Daily notes', tags: ['a'] })).toBeTrue();
  });

  it('parses unique tags and validates notes', () => {
    expect(parseTags(' alpha, beta, alpha, , gamma ')).toEqual(['alpha', 'beta', 'gamma']);
    expect(validateNoteBody('')).toContain('empty');
    expect(validateNoteBody('Hello')).toBeNull();
  });

  it('rejects invalid image URLs', () => {
    expect(validateDraft({ name: 'Pic', description: '', tags: [], imageUrl: 'notaurl' }).imageUrl).toBeTruthy();
    expect(
      validateDraft({ name: 'Pic', description: '', tags: [], imageUrl: 'https://example.com/a.png' }).imageUrl,
    ).toBeUndefined();
  });
});
