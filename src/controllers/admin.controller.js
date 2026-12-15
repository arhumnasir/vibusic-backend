
const mongoose=require('mongoose');
const User=require('../models/User');
const Subscription=require('../models/Subscription');
const Payment=require('../models/Payment');
const Playlist=require('../models/Playlist');
const ListeningHistory=require('../models/ListeningHistory');
const Download=require('../models/Download');
const Notification=require('../models/Notification');
const Plan=require('../models/Plan');
const Advertisement=require('../models/Advertisement');
const AppError=require('../utils/AppError');
const {ok}=require('../utils/apiResponse');

exports.stats=async(req,res)=>{
 const [users,activePremium,subscriptions,payments,downloads,recentUsers,recentPayments,plans,registrations]=await Promise.all([
  User.countDocuments(),User.countDocuments({premiumStatus:'active',premiumExpiry:{$gt:new Date()}}),Subscription.countDocuments(),
  Payment.countDocuments(),Download.countDocuments(),User.find().select('name email isActive createdAt').sort({createdAt:-1}).limit(6),
  Payment.find().populate('user','name email').sort({createdAt:-1}).limit(6),Plan.find({active:true}).sort({sortOrder:1}).limit(3),
  User.aggregate([{$match:{createdAt:{$gte:new Date(Date.now()-6*86400000)}}},{$group:{_id:{$dateToString:{format:'%Y-%m-%d',date:'$createdAt'}},count:{$sum:1}}},{$sort:{_id:1}}])
 ]);
 const registrationsByDay=new Map(registrations.map(x=>[x._id,x.count]));
 const chart=Array.from({length:7},(_,i)=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(6-i));const key=d.toISOString().slice(0,10);return {label:d.toLocaleDateString('en',{weekday:'short'}),count:registrationsByDay.get(key)||0};});
 ok(res,{users,premiumSubscribers:activePremium,subscriptions,payments,downloads,songs:'Provider catalogue',recentUsers,recentPayments,plans,registrations:chart});
};
exports.activity=async(req,res)=>ok(res,{events:[],message:'No audit-event producer is configured yet.'});
exports.subscriptions=async(req,res)=>{const items=await Subscription.find().populate('user','name email').sort({createdAt:-1}).limit(100);ok(res,{subscriptions:items});};
exports.playlists=async(req,res)=>{const playlists=await Playlist.find().populate('owner','name email').sort({updatedAt:-1}).limit(100);ok(res,{playlists});};
exports.payments=async(req,res)=>{const payments=await Payment.find().populate('user','name email').sort({createdAt:-1}).limit(200);ok(res,{payments});};
exports.plans=async(req,res)=>{const plans=await Plan.find().sort({sortOrder:1,createdAt:1});ok(res,{plans});};
exports.createPlan=async(req,res)=>{const body=planBody(req.body);const plan=await Plan.create(body);ok(res,{plan},'Plan created.',201);};
exports.updatePlan=async(req,res)=>{const plan=await Plan.findByIdAndUpdate(req.params.id,{$set:planBody(req.body)},{new:true,runValidators:true});if(!plan)throw new AppError('Plan not found.',404);ok(res,{plan},'Plan updated.');};
exports.deletePlan=async(req,res)=>{const plan=await Plan.findByIdAndDelete(req.params.id);if(!plan)throw new AppError('Plan not found.',404);ok(res,{},'Plan deleted.');};
function planBody(b){return {name:b.name,description:b.description||'',price:Number(b.price),billingPeriod:b.billingPeriod||'month',durationDays:Number(b.durationDays)||30,features:Array.isArray(b.features)?b.features:[],active:b.active!==false,popular:!!b.popular,sortOrder:Number(b.sortOrder)||0};}
exports.ads=async(req,res)=>{const advertisements=await Advertisement.find().sort({priority:-1,createdAt:-1});ok(res,{advertisements});};
exports.createAd=async(req,res)=>{const advertisement=await Advertisement.create(adBody(req.body));ok(res,{advertisement},'Advertisement created.',201);};
exports.updateAd=async(req,res)=>{const advertisement=await Advertisement.findByIdAndUpdate(req.params.id,{$set:adBody(req.body)},{new:true,runValidators:true});if(!advertisement)throw new AppError('Advertisement not found.',404);ok(res,{advertisement},'Advertisement updated.');};
exports.deleteAd=async(req,res)=>{const ad=await Advertisement.findByIdAndDelete(req.params.id);if(!ad)throw new AppError('Advertisement not found.',404);ok(res,{},'Advertisement deleted.');};
function adBody(b){return {title:b.title,description:b.description||'',imageUrl:b.imageUrl||'',videoUrl:b.videoUrl||'',mediaType:b.mediaType==='video'?'video':'image',destinationUrl:b.destinationUrl||'',placement:b.placement||'unassigned',priority:Number(b.priority)||0,enabled:!!b.enabled,startsAt:b.startsAt||null,endsAt:b.endsAt||null};}
exports.notifications=async(req,res)=>{const notifications=await Notification.find({type:'system'}).sort({createdAt:-1}).limit(30);ok(res,{notifications});};
exports.broadcast=async(req,res)=>{const title=String(req.body.title||'').trim(),message=String(req.body.message||'').trim();if(!title||!message)throw new AppError('Title and message are required.',400);const users=await User.find({isActive:true}).select('_id');if(users.length)await Notification.insertMany(users.map(u=>({user:u._id,type:'system',title,message,data:{source:'admin_announcement'}})));ok(res,{delivered:users.length},`Announcement sent to ${users.length} active accounts.`,201);};
exports.analytics=async(req,res)=>{
 const [users,premium,downloads,revenue,topSongs]=await Promise.all([
 User.countDocuments(),User.countDocuments({premiumStatus:'active',premiumExpiry:{$gt:new Date()}}),Download.countDocuments(),
 Payment.aggregate([{$match:{status:'succeeded'}},{$group:{_id:null,total:{$sum:'$amount'}}}]),
 ListeningHistory.aggregate([{$group:{_id:{songId:'$songId',title:'$title',artist:'$artist'},plays:{$sum:1}}},{$sort:{plays:-1}},{$limit:10},{$project:{_id:0,songId:'$_id.songId',title:'$_id.title',artist:'$_id.artist',plays:1}}])
 ]);
 ok(res,{users,premium,downloads,revenue:revenue[0]?.total||0,topSongs});
};
exports.admins=async(req,res)=>{const admins=await User.find({role:'admin'}).select('name username email isActive createdAt lastLoginAt').sort({createdAt:-1});ok(res,{admins});};
exports.updateUser=async(req,res)=>{
 const user=await User.findById(req.params.id).select('+refreshTokens');if(!user)throw new AppError('User not found.',404);
 const action=req.body.action;
 if(action==='suspend'){if(user.role==='admin')throw new AppError('Admin accounts cannot be suspended here.',403);user.isActive=false;user.refreshTokens=[];}
 else if(action==='activate')user.isActive=true;
 else if(action==='delete'){if(user.role==='admin'||String(user._id)===String(req.user.id))throw new AppError('This account cannot be deleted from this screen.',403);await User.deleteOne({_id:user._id});return ok(res,{},'User deleted.');}
 else throw new AppError('Unsupported user action.',400);
 await user.save();ok(res,{user},'User updated.');
};
exports.assignPlan=async(req,res)=>{
 const {planId,durationDays}=req.body;
 if(!mongoose.isValidObjectId(req.params.id)||!mongoose.isValidObjectId(planId))throw new AppError('Valid user and plan are required.',400);
 const [user,plan]=await Promise.all([User.findById(req.params.id),Plan.findOne({_id:planId,active:true})]);
 if(!user)throw new AppError('User not found.',404);if(!plan)throw new AppError('Active plan not found.',404);
 const now=new Date();const days=Math.max(1,Math.min(3650,Number(durationDays)||plan.durationDays||30));
 const expiresAt=plan.billingPeriod==='lifetime'?null:new Date(now.getTime()+days*86400000);
 await Subscription.updateMany({user:user._id,status:'active'},{$set:{status:'cancelled'}});
 const sub=await Subscription.create({user:user._id,plan:plan.billingPeriod==='year'||plan.billingPeriod==='yearly'?'yearly':'monthly',planId:plan._id,planName:plan.name,featureSnapshot:Array.isArray(plan.features)?plan.features:[],status:'active',startsAt:now,expiresAt,provider:'admin_grant',complimentary:true,assignedBy:req.user._id});
 user.premiumStatus='active';user.premiumExpiry=expiresAt;await user.save();
 await Notification.create({user:user._id,type:'subscription',title:'Premium plan activated',message:`Your ${plan.name} plan has been activated by Vibusic support.`,data:{subscriptionId:sub._id,planId:plan._id}});
 ok(res,{user,subscription:sub},'Premium plan assigned successfully.',201);
};
