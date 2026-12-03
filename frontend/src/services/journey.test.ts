import { describe, expect, it } from 'vitest';
import { readDraft, writeDraft } from './journey';

describe('journey drafts', () => {
  it('restores inputs independently for each history entry and field', () => {
    writeDraft('search-a', 'query', '유리병');
    writeDraft('search-b', 'query', '종이컵');
    writeDraft('search-a', 'photo', 'data:image/jpeg;base64,photo');
    expect(readDraft('search-a', 'query', '')).toBe('유리병');
    expect(readDraft('search-b', 'query', '')).toBe('종이컵');
    expect(readDraft('search-a', 'photo', null)).toContain('data:image');
    expect(readDraft('fresh', 'query', '')).toBe('');
  });
  it('bounds memory retained for old navigation entries', () => {
    writeDraft('old-photo', 'photo', 'image-data');
    for (let i = 0; i < 24; i++) writeDraft(`new-entry-${i}`, 'query', String(i));
    expect(readDraft('old-photo', 'photo', null)).toBeNull();
    expect(readDraft('new-entry-23', 'query', '')).toBe('23');
  });
});
