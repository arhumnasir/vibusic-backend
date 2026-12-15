const r=require('express').Router(),c=require('../controllers/public.controller'),a=require('../utils/asyncHandler');
r.get('/plans',a(c.plans));r.get('/ads',a(c.ads));module.exports=r;
