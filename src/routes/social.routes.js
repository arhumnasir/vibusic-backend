const r=require('express').Router(),c=require('../controllers/social.controller'),a=require('../utils/asyncHandler'),auth=require('../middleware/auth.middleware');
r.use(auth);r.post('/:userId/follow',a(c.follow));r.delete('/:userId/follow',a(c.unfollow));r.get('/following',a(c.following));r.get('/activity',a(c.activity));module.exports=r;
