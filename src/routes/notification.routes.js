const r=require('express').Router(),c=require('../controllers/notification.controller'),a=require('../utils/asyncHandler'),auth=require('../middleware/auth.middleware');
r.use(auth);r.get('/',a(c.list));r.get('/unread-count',a(c.count));r.patch('/read-all',a(c.readAll));r.patch('/:notificationId/read',a(c.read));r.delete('/:notificationId',a(c.remove));module.exports=r;
