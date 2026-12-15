const axios = require('axios');
const AppError = require('../utils/AppError');

const base = (process.env.JIOSAAVN_API_BASE_URL || 'https://saavn.bycomsolutions.com').replace(/\/+$/, '');
const cache = new Map();
const cacheTtl = Math.max(0, Number(process.env.MUSIC_CACHE_TTL_SECONDS || 300)) * 1000;
const client = axios.create({ baseURL: base, timeout: Number(process.env.JIOSAAVN_TIMEOUT_MS || 12000), headers: { Accept: 'application/json' } });
client.interceptors.request.use(config => {
  // Provider-specific API-key header is opt-in only; do not assume a header convention.
  if (process.env.JIOSAAVN_API_KEY && process.env.JIOSAAVN_API_KEY_HEADER) {
    config.headers[process.env.JIOSAAVN_API_KEY_HEADER] = process.env.JIOSAAVN_API_KEY;
  }
  return config;
});
function unwrap(payload) {
  let value = payload;
  for (let i = 0; i < 7; i++) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) break;
    const key = ['data','results','response'].find(k => value[k] !== undefined);
    if (!key) break; value = value[key];
  }
  return value;
}
function list(payload) {
  const value = unwrap(payload);
  if (Array.isArray(value)) return value;
  if (value && typeof value === 'object') {
    for (const k of ['results','songs','albums','artists','playlists','items','list','tracks']) if (Array.isArray(value[k])) return value[k];
  }
  return [];
}
function normalizeSong(raw = {}) {
  const imgs = raw.image || raw.images || raw.artwork || raw.thumbnail;
  const aud = raw.downloadUrl || raw.download_url || raw.media_url || raw.audio;
  const urlFrom = v => Array.isArray(v) ? (v.find(x => /320|high|medium/i.test(String(x.quality || ''))) || v[v.length - 1])?.url : typeof v === 'string' ? v : v?.url || v?.link;
  const artists = raw.artists?.primary || raw.artists || raw.artist || raw.singers || raw.primaryArtists;
  const artist = Array.isArray(artists) ? artists.map(x => typeof x === 'string' ? x : x?.name).filter(Boolean).join(', ') : typeof artists === 'string' ? artists : artists?.name;
  return {
    id: String(raw.id || raw.songId || raw.videoId || raw.perma_url || ''),
    title: raw.name || raw.title || raw.song || 'Untitled track',
    artist: artist || raw.subtitle || 'Unknown artist',
    album: raw.album?.name || raw.album || '',
    image: urlFrom(imgs) || '',
    duration: Number(raw.duration || 0),
    audio: Array.isArray(aud) ? aud.map(x => ({ quality: x.quality || '', url: safeUrl(x.url) })).filter(x => x.url) : (urlFrom(aud) ? [{ quality: 'provider', url: safeUrl(urlFrom(aud)) }] : []),
    permalink: raw.perma_url || raw.url || '',
    raw
  };
}
function safeUrl(value) {
  if (!value) return '';
  try { const u = new URL(value); return ['https:','http:'].includes(u.protocol) ? u.toString() : ''; } catch { return ''; }
}
async function get(path, params = {}) {
  const key = `${path}?${new URLSearchParams(Object.entries(params).filter(([,v])=>v!==undefined).map(([k,v])=>[k,String(v)])).toString()}`;
  const cached = cache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  try {
    const value = (await client.get(path, { params })).data;
    if (cacheTtl > 0) {
      if (cache.size > 500) { const first = cache.keys().next().value; cache.delete(first); }
      cache.set(key, { value, expiresAt: Date.now() + cacheTtl });
    }
    return value;
  }
  catch (err) {
    const status = err.response?.status || 502;
    const message = err.code === 'ECONNABORTED' ? 'JioSaavn provider timed out.' : err.response?.status === 404 ? 'Requested content was not found by the music provider.' : 'Music provider request failed.';
    throw new AppError(message, status >= 400 && status < 500 ? status : 502);
  }
}
exports.search = async (query, page = 0, limit = 20) => get('/api/search', { query, page, limit });
exports.searchSongs = async (query, page = 0, limit = 20) => list(await get('/api/search/songs', { query, page, limit })).map(normalizeSong);
exports.searchArtists = async (query, page = 0, limit = 20) => list(await get('/api/search/artists', { query, page, limit }));
exports.searchAlbums = async (query, page = 0, limit = 20) => list(await get('/api/search/albums', { query, page, limit }));
exports.searchPlaylists = async (query, page = 0, limit = 20) => list(await get('/api/search/playlists', { query, page, limit }));
exports.song = async id => {
  const data = await get(`/api/songs/${encodeURIComponent(id)}`);
  const value = unwrap(data);
  const raw = Array.isArray(value) ? value[0] : value?.song || value;
  if (!raw || typeof raw !== 'object') throw new AppError('Song was not found.', 404);
  return normalizeSong(raw);
};
exports.suggestions = async (id, limit = 10) => list(await get(`/api/songs/${encodeURIComponent(id)}/suggestions`, { limit })).map(normalizeSong);
exports.raw = get;
exports.normalizeSong = normalizeSong;
exports.list = list;
exports.safeUrl = safeUrl;
