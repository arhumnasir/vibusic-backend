const r=require('express').Router(),c=require('../controllers/history.controller'),a=require('../utils/asyncHandler'),auth=require('../middleware/auth.middleware');
r.use(auth);r.post('/',a(c.add));r.get('/',a(c.list));r.get('/recently-played',a(c.recent));r.delete('/',a(c.clear));module.exports=r;
