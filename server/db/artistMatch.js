/**
 * Safe artist name normalization and matching for SQLite -> PostgreSQL migration.
 * Role tags such as "(Lead Bridal)" are stripped ONLY for matching purposes;
 * the original artist_name string is preserved in bookings.legacy_artist_name.
 */

function normalizeArtistName(rawName) {
  if (typeof rawName !== 'string') return '';
  return rawName
    .replace(/\s*\([^)]*\)\s*$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function matchArtistRecord(rawName, artists) {
  if (typeof rawName !== 'string' || rawName.trim() === '') {
    return {
      status: 'unassigned',
      artistId: null,
      originalName: rawName ?? null,
      normalizedQuery: '',
      candidates: [],
    };
  }

  const originalName = rawName.trim();
  const normalizedQuery = normalizeArtistName(originalName);
  if (!normalizedQuery) {
    return {
      status: 'unmatched',
      artistId: null,
      originalName,
      normalizedQuery: '',
      candidates: [],
    };
  }

  const matches = (artists || []).filter(
    (artist) => normalizeArtistName(artist.name) === normalizedQuery
  );

  if (matches.length === 1) {
    return {
      status: 'matched',
      artistId: matches[0].id,
      matchedName: matches[0].name,
      originalName,
      normalizedQuery,
      candidates: [matches[0]],
    };
  }

  if (matches.length > 1) {
    return {
      status: 'ambiguous',
      artistId: null,
      originalName,
      normalizedQuery,
      candidates: matches.map((m) => ({ id: m.id, name: m.name })),
    };
  }

  return {
    status: 'unmatched',
    artistId: null,
    originalName,
    normalizedQuery,
    candidates: [],
  };
}

module.exports = {
  normalizeArtistName,
  matchArtistRecord,
};
