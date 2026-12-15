const User = require('../models/User'); const UserSettings = require('../models/UserSettings');
const AppError = require('../utils/AppError'); const { ok } = require('../utils/apiResponse');
exports.getProfile = async (req,res) => ok(res,{ user:req.user });
exports.updateProfile = async (req,res) => {
  const allowed=['name','username','avatar','bio']; const update={};
  allowed.forEach(k=>{ if(req.body[k]!==undefined) update[k]=req.body[k]; });
  if (update.username) update.username=update.username.toLowerCase();
  const user=await User.findByIdAndUpdate(req.user.id,{$set:update},{new:true,runValidators:true});
  ok(res,{user},'Profile updated.');
};
exports.deactivate = async (req,res) => { await User.findByIdAndUpdate(req.user.id,{isActive:false,refreshTokens:[]}); ok(res,{},'Account deactivated.'); };
exports.removeAccount = async (req,res) => { await Promise.all([User.deleteOne({_id:req.user.id}),UserSettings.deleteOne({user:req.user.id})]); ok(res,{},'Account deleted. Associated records are retained only where legally or operationally required; contact support for data-erasure review.'); };
exports.getSettings = async (req,res) => { const settings=await UserSettings.findOneAndUpdate({user:req.user.id},{$setOnInsert:{user:req.user.id}},{new:true,upsert:true}); ok(res,{settings}); };
exports.updateSettings = async (req,res) => {
  const allowed=['theme','audioQuality','volume','shuffle','repeatMode','notifications','privacy']; const update={};
  allowed.forEach(k=>{ if(req.body[k]!==undefined) update[k]=req.body[k]; });
  const settings=await UserSettings.findOneAndUpdate({user:req.user.id},{$set:update,$setOnInsert:{user:req.user.id}},{new:true,upsert:true,runValidators:true});
  ok(res,{settings},'Settings updated.');
};
exports.listUsers = async (req,res) => { const page=Math.max(1,Number(req.query.page)||1),limit=Math.min(100,Number(req.query.limit)||25); const filter={}; if(req.query.search){const q=String(req.query.search).trim();filter.$or=[{name:{$regex:q,$options:'i'}},{email:{$regex:q,$options:'i'}},{username:{$regex:q,$options:'i'}}];} const [users,total]=await Promise.all([User.find(filter).select('name username email role isActive premiumStatus premiumExpiry createdAt').skip((page-1)*limit).limit(limit).sort({createdAt:-1}),User.countDocuments(filter)]); ok(res,{users},'Users retrieved.',200,{page,limit,total,pages:Math.ceil(total/limit)}); };
