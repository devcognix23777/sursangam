/**
 * Client mirror of the server-side `can_view_recording()` rule (supabase migration).
 * The server is the authority; this exists for the audience preview UI and tests
 * that keep both implementations in lockstep.
 */
export type Visibility = 'public' | 'friends' | 'custom_include' | 'friends_except' | 'only_me';

export type AudienceInput = {
  viewerId: string | null;
  ownerId: string;
  visibility: Visibility;
  status: 'draft' | 'published' | 'removed';
  contributorIds: string[];
  friendIds: Set<string>; // owner's accepted friends
  includeIds: Set<string>;
  excludeIds: Set<string>;
  blockedEitherWay: boolean; // viewer↔owner block in either direction
};

export function canView(i: AudienceInput): boolean {
  if (i.viewerId && (i.viewerId === i.ownerId || i.contributorIds.includes(i.viewerId))) return true;
  if (i.status !== 'published') return false;
  if (i.viewerId && i.blockedEitherWay) return false;
  switch (i.visibility) {
    case 'public':
      return true;
    case 'only_me':
      return false;
    case 'friends':
      return !!i.viewerId && i.friendIds.has(i.viewerId);
    case 'custom_include':
      return !!i.viewerId && i.friendIds.has(i.viewerId) && i.includeIds.has(i.viewerId) && !i.excludeIds.has(i.viewerId);
    case 'friends_except':
      return !!i.viewerId && i.friendIds.has(i.viewerId) && !i.excludeIds.has(i.viewerId);
  }
}

export const VISIBILITY_LABEL: Record<Visibility, string> = {
  public: 'Everyone',
  friends: 'Friends',
  custom_include: 'Selected friends',
  friends_except: 'Friends except\u2026',
  only_me: 'Only me',
};
