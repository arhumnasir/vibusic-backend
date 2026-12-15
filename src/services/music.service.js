const saavn = require('./jiosaavn.service');
const AppError = require('../utils/AppError');
const pools = {
  trending: ['trending Hindi songs','viral Punjabi songs','global trending hits','top Bollywood songs'],
  newReleases: ['latest Hindi songs','new Punjabi songs','new English releases','latest Bollywood songs'],
  discover: ['popular Hindi songs','indie music hits','top English pop','popular Punjabi music'],
  featured: ['editor picks Hindi songs','popular romantic songs','global hit songs','top Indian music'],
  chill: ['chill songs','lofi songs','relaxing music'], workout: ['workout songs','gym motivation songs'],
  party: ['party songs','dance hits'], focus: ['focus music','instrumental music','lofi beats'], happy: ['happy songs','feel good music']
};
function shuffle(a) { return [...a].sort(() => Math.random() - 0.5); }
exports.search = async (type, q, page, limit) => {
  const fn = ({ songs: saavn.searchSongs, artists: saavn.searchArtists, albums: saavn.searchAlbums, playlists: saavn.searchPlaylists })[type];
  if (!fn) throw new AppError('Unsupported search type.', 400);
  return fn(q, page, limit);
};
exports.browse = async (kind, page = 0, limit = 20, mood) => {
  const terms = kind === 'moods' ? pools[mood] : pools[kind];
  if (!terms) throw new AppError('Unknown discovery category.', 404);
  const selected = shuffle(terms);
  const batches = await Promise.allSettled(selected.map(q => saavn.searchSongs(q, page, Math.ceil(limit / selected.length))));
  const merged = new Map();
  batches.forEach(r => { if (r.status === 'fulfilled') r.value.forEach(s => { if (s.id) merged.set(s.id, s); }); });
  const songs = shuffle([...merged.values()]).slice(0, limit);
  if (!songs.length) { const failed = batches.find(x => x.status === 'rejected'); if (failed) throw failed.reason; }
  return songs;
};
exports.artist = async id => saavn.raw(`/api/artists/${encodeURIComponent(id)}`);
exports.album = async id => saavn.raw(`/api/albums`, { id });
exports.playlist = async id => saavn.raw(`/api/playlists`, { id });
exports.stream = async id => {
  const song = await saavn.song(id);
  if (!song.audio.length) throw new AppError('The provider did not return a playable audio source for this song.', 404);
  return { song: { id: song.id, title: song.title, artist: song.artist }, sources: song.audio, provider: 'unofficial JioSaavn API', hostedByVibusic: false };
};
