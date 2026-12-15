const { body, query, param } = require('express-validator');
exports.register=[body('name').trim().isLength({min:2,max:80}),body('username').trim().matches(/^[a-zA-Z0-9_.]{3,30}$/),body('email').isEmail().normalizeEmail(),body('password').isLength({min:8,max:128}).matches(/[A-Za-z]/).matches(/[0-9]/),body('confirmPassword').custom((v,{req})=>v===req.body.password).withMessage('Passwords do not match.')];
exports.login=[body('identity').trim().notEmpty(),body('password').notEmpty()];
exports.forgot=[body('email').isEmail().normalizeEmail()];
exports.reset=[body('token').notEmpty(),body('password').isLength({min:8,max:128})];
exports.search=[query('query').trim().isLength({min:1,max:100}),query('type').optional().isIn(['songs','artists','albums','playlists'])];
exports.songId=[param('songId').trim().isLength({min:1,max:150})];
exports.playlist=[body('name').trim().isLength({min:1,max:80})];
exports.history=[body('songId').trim().isLength({min:1,max:150})];
