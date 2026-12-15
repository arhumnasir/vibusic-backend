const Subscription=require('../models/Subscription');
const Payment=require('../models/Payment');
const {ok}=require('../utils/apiResponse');

exports.current=async(req,res)=>{
  const subscription=await Subscription.findOne({
    user:req.user.id,
    status:'active',
    $or:[{expiresAt:{$gt:new Date()}},{expiresAt:null},{expiresAt:{$exists:false}}]
  }).sort({expiresAt:-1,createdAt:-1}).populate('planId','name description features');
  const active=!!subscription;
  const features=active
    ? (subscription.planId?.features?.length ? subscription.planId.features : (subscription.featureSnapshot||[]))
    : [];
  const normalized=features.map(f=>String(f).toLowerCase().replace(/[^a-z0-9]/g,''));
  const featureFlags={
    adFree:normalized.some(f=>f.includes('adfree')||f.includes('adsfree')||f.includes('withoutads')||f==='noads'),
    unlimitedMusicStreaming:normalized.some(f=>f.includes('unlimitedmusicstreaming')),
    unlimitedDownloads:normalized.some(f=>f.includes('unlimiteddownloads')),
    offlineListening:normalized.some(f=>f.includes('offlinelistening')),
    highQualityAudio:normalized.some(f=>f.includes('highqualityaudio'))
  };
  ok(res,{
    active,
    premiumStatus:active?'active':(req.user.premiumStatus==='active'?'expired':req.user.premiumStatus),
    premiumExpiry:subscription?.expiresAt??req.user.premiumExpiry,
    subscription,
    features,
    featureFlags
  });
};
exports.history=async(req,res)=>{
  const subscriptions=await Subscription.find({user:req.user.id}).sort({createdAt:-1});
  const payments=await Payment.find({user:req.user.id}).sort({createdAt:-1});
  ok(res,{subscriptions,payments});
};
exports.createIntent=async(req,res)=>ok(res,{configured:false,message:'No payment gateway is configured. Connect a provider and verify signed webhooks before activating Premium.'},'Payment provider is not configured.',503);
