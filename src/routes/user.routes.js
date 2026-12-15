const r=require('express').Router(),u=require('../controllers/user.controller'),h=require('../controllers/likedSong.controller'),hist=require('../controllers/history.controller'),dl=require('../controllers/download.controller'),social=require('../controllers/social.controller'),a=require('../utils/asyncHandler'),auth=require('../middleware/auth.middleware');
r.use(auth);r.get('/me',a(u.getProfile));r.patch('/me',a(u.updateProfile));r.delete('/me',a(u.removeAccount));r.post('/me/deactivate',a(u.deactivate));
r.get('/me/liked-songs',a(h.list));r.post('/me/liked-songs/:songId',a(h.add));r.delete('/me/liked-songs/:songId',a(h.remove));r.get('/me/liked-songs/:songId',a(h.check));
r.post('/me/history',a(hist.add));r.get('/me/history',a(hist.list));r.delete('/me/history',a(hist.clear));r.get('/me/recently-played',a(hist.recent));
r.post('/me/downloads',a(dl.register));r.get('/me/downloads',a(dl.list));r.delete('/me/downloads/:songId',a(dl.remove));
r.get('/me/settings',a(u.getSettings));r.patch('/me/settings',a(u.updateSettings));
r.post('/:userId/follow',a(social.follow));r.delete('/:userId/follow',a(social.unfollow));r.get('/me/following',a(social.following));r.get('/me/friend-activity',a(social.activity));
module.exports=r;
