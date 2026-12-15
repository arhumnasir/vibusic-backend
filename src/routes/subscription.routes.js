const r=require('express').Router(),c=require('../controllers/subscription.controller'),a=require('../utils/asyncHandler'),auth=require('../middleware/auth.middleware');
r.use(auth);r.get('/me',a(c.current));r.get('/current',a(c.current));r.get('/history',a(c.history));r.post('/checkout',a(c.createIntent));module.exports=r;
