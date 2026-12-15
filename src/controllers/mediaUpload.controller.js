const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const AppError = require('../utils/AppError');
const { ok } = require('../utils/apiResponse');
const allowed = new Map([
 ['image/jpeg','.jpg'],['image/png','.png'],['image/webp','.webp'],['image/gif','.gif'],
 ['video/mp4','.mp4'],['video/webm','.webm'],['video/quicktime','.mov']
]);
exports.upload = async (req,res) => {
 const { fileName, mimeType, data } = req.body || {};
 const ext = allowed.get(String(mimeType||'').toLowerCase());
 if (!ext) throw new AppError('Unsupported media type. Use JPG, PNG, WEBP, GIF, MP4, WEBM or MOV.', 400);
 if (typeof data !== 'string' || !data.startsWith('data:')) throw new AppError('Media file data is missing.', 400);
 const encoded = data.slice(data.indexOf(',') + 1);
 const buffer = Buffer.from(encoded, 'base64');
 const max = String(mimeType).startsWith('video/') ? 50*1024*1024 : 10*1024*1024;
 if (!buffer.length || buffer.length > max) throw new AppError(`File is empty or exceeds the ${String(mimeType).startsWith('video/')?'50 MB':'10 MB'} limit.`, 413);
 const folder = path.join(process.cwd(), 'uploads', 'ads');
 await fs.promises.mkdir(folder, { recursive: true });
 const name = `${crypto.randomUUID()}${ext}`;
 await fs.promises.writeFile(path.join(folder,name), buffer, { flag:'wx' });
 const url = `/uploads/ads/${name}`;
 ok(res,{url,fileName:String(fileName||name).slice(0,160),mimeType,mediaType:String(mimeType).startsWith('video/')?'video':'image'},'Media uploaded.',201);
};
