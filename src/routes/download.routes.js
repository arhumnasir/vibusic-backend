const r=require('express').Router(),c=require('../controllers/download.controller'),a=require('../utils/asyncHandler'),auth=require('../middleware/auth.middleware');
r.use(auth);r.post('/',a(c.register));r.get('/',a(c.list));r.delete('/:songId',a(c.remove));module.exports=r;
