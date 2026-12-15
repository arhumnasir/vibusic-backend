const Plan=require('../models/Plan');
const Advertisement=require('../models/Advertisement');
const {ok}=require('../utils/apiResponse');
exports.plans=async(req,res)=>{const plans=await Plan.find({active:true}).sort({sortOrder:1,createdAt:1}).select('name description price billingPeriod durationDays features popular sortOrder');ok(res,{plans});};
exports.ads=async(req,res)=>{const now=new Date();const advertisements=await Advertisement.find({enabled:true,placement:'right_sidebar',$and:[{$or:[{startsAt:null},{startsAt:{$exists:false}},{startsAt:{$lte:now}}]},{$or:[{endsAt:null},{endsAt:{$exists:false}},{endsAt:{$gte:now}}]}]}).sort({priority:-1,createdAt:-1}).limit(5).select('title description imageUrl videoUrl mediaType destinationUrl placement priority');ok(res,{advertisements});};
