const r=require('express').Router();const c=require('../controllers/music.controller');const a=require('../utils/asyncHandler');const v=require('../validators');const validate=require('../middleware/validate.middleware');const rate=require('../middleware/rateLimit.middleware');
r.use(rate.musicLimiter);
r.get('/search',v.search,validate,a(c.search));r.get('/search/songs',v.search,validate,a(c.searchSongs));r.get('/search/artists',v.search,validate,a(c.searchArtists));r.get('/search/albums',v.search,validate,a(c.searchAlbums));r.get('/search/playlists',v.search,validate,a(c.searchPlaylists));
r.get('/trending',a(c.trending));r.get('/new-releases',a(c.newReleases));r.get('/discover',a(c.discover));r.get('/featured',a(c.featured));r.get('/moods',a(c.moods));r.get('/moods/:mood',a(c.mood));
r.get('/songs/:songId/stream',a(c.stream));r.get('/songs/:songId/suggestions',a(c.suggestions));r.get('/songs/:songId',a(c.song));r.get('/artists/:artistId',a(c.artist));r.get('/albums/:albumId',a(c.album));r.get('/playlists/:playlistId',a(c.playlist));
module.exports=r;
