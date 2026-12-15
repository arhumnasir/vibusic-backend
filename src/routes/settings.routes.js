const r=require('express').Router(),c=require('../controllers/user.controller'),a=require('../utils/asyncHandler'),auth=require('../middleware/auth.middleware');
r.use(auth);r.get('/',a(c.getSettings));r.patch('/',a(c.updateSettings));module.exports=r;
