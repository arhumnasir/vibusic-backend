const r=require('express').Router(),c=require('../controllers/likedSong.controller'),a=require('../utils/asyncHandler'),auth=require('../middleware/auth.middleware');
r.use(auth);r.get('/',a(c.list));r.post('/:songId',a(c.add));r.delete('/:songId',a(c.remove));r.get('/:songId',a(c.check));module.exports=r;
