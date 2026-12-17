const connectDB = require('./config/db');
const express=require('express');const path=require('path');const helmet=require('helmet');const cors=require('cors');const cookieParser=require('cookie-parser');const morgan=require('morgan');const compression=require('compression');const hpp=require('hpp');const mongoSanitize=require('express-mongo-sanitize');
const {apiLimiter}=require('./middleware/rateLimit.middleware');const {notFound,errorHandler}=require('./middleware/error.middleware');
const app=express();
app.set('trust proxy', 1);
const origins=(process.env.CLIENT_URL||'http://localhost:5173').split(',').map(x=>x.trim());
app.disable('x-powered-by');app.use(helmet({crossOriginResourcePolicy:{policy:'cross-origin'}}));app.use(cors({origin:(origin,cb)=>{if(!origin||origins.includes(origin))return cb(null,true);cb(new Error('Origin is not allowed by CORS.'));},credentials:true,methods:['GET','POST','PATCH','DELETE','OPTIONS']}));
app.use(compression());app.use('/uploads',express.static(path.join(process.cwd(),'uploads'),{fallthrough:false,maxAge:'1d'}));app.use(express.json({limit:'70mb'}));app.use(express.urlencoded({extended:false,limit:'1mb'}));app.use(cookieParser());app.use(mongoSanitize());app.use(hpp());
if(process.env.NODE_ENV!=='test')app.use(morgan('combined'));
app.get('/health',(req,res)=>res.json({success:true,message:'Vibusic API is healthy',data:{service:'vibusic-backend',timestamp:new Date().toISOString()}}));
// Root route - Vercel deployment health check
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Vibusic Backend API is running successfully!',
    version: '1.0.0',
    apiBaseUrl: '/api/v1',
    status: 'OK'
  });
});
app.use('/api/v1',apiLimiter);

app.use('/api/v1', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});
app.use('/api/v1/auth',require('./routes/auth.routes'));
app.use('/api/v1/music',require('./routes/music.routes'));
app.use('/api/v1/playlists',require('./routes/playlist.routes'));
app.use('/api/v1/liked-songs',require('./routes/likedSong.routes'));
app.use('/api/v1/history',require('./routes/history.routes'));
app.use('/api/v1/downloads',require('./routes/download.routes'));
app.use('/api/v1/notifications',require('./routes/notification.routes'));
app.use('/api/v1/settings',require('./routes/settings.routes'));
app.use('/api/v1/users',require('./routes/user.routes'));
app.use('/api/v1/subscriptions',require('./routes/subscription.routes'));
app.use('/api/v1/admin',require('./routes/admin.routes'));
app.use('/api/v1/public',require('./routes/public.routes'));
app.use('/api/v1/social',require('./routes/social.routes'));
app.use(notFound);app.use(errorHandler);
module.exports=app;
