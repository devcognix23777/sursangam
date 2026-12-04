/// <reference types="jest" />
import { AudienceInput, canView } from '@/features/privacy/audience';

const base: AudienceInput = {
  viewerId: 'v', ownerId: 'o', visibility: 'public', status: 'published', contributorIds: [],
  friendIds: new Set(['v', 'f2']), includeIds: new Set(), excludeIds: new Set(), blockedEitherWay: false,
};
const v = (p: Partial<AudienceInput>) => canView({ ...base, ...p });

describe('recording audience rules', () => {
  it('owner and contributors always see their own recording, even drafts', () => {
    expect(v({ viewerId: 'o', visibility: 'only_me', status: 'draft' })).toBe(true);
    expect(v({ viewerId: 'c', contributorIds: ['c'], visibility: 'only_me', status: 'draft' })).toBe(true);
  });
  it('drafts are invisible to everyone else', () => expect(v({ status: 'draft' })).toBe(false));
  it('removed recordings are invisible', () => expect(v({ status: 'removed' })).toBe(false));
  it('public is visible to anyone incl. signed-out', () => expect(v({ viewerId: null })).toBe(true));
  it('only_me hides from friends', () => expect(v({ visibility: 'only_me' })).toBe(false));
  it('friends requires accepted friendship', () => {
    expect(v({ visibility: 'friends' })).toBe(true);
    expect(v({ visibility: 'friends', viewerId: 'stranger' })).toBe(false);
    expect(v({ visibility: 'friends', viewerId: null })).toBe(false);
  });
  it('custom include needs friend + inclusion and honours exclusion', () => {
    expect(v({ visibility: 'custom_include' })).toBe(false);
    expect(v({ visibility: 'custom_include', includeIds: new Set(['v']) })).toBe(true);
    expect(v({ visibility: 'custom_include', includeIds: new Set(['v']), excludeIds: new Set(['v']) })).toBe(false);
    expect(v({ visibility: 'custom_include', viewerId: 'stranger', includeIds: new Set(['stranger']) })).toBe(false);
  });
  it('friends_except hides excluded friends only', () => {
    expect(v({ visibility: 'friends_except' })).toBe(true);
    expect(v({ visibility: 'friends_except', excludeIds: new Set(['v']) })).toBe(false);
  });
  it('a block in either direction hides even public recordings', () => expect(v({ blockedEitherWay: true })).toBe(false));
});
