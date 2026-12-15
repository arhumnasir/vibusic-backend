const mongoose=require('mongoose');
const schema=new mongoose.Schema({
 title:{type:String,required:true,trim:true,maxlength:120},description:{type:String,default:'',maxlength:500},
 imageUrl:{type:String,default:''},videoUrl:{type:String,default:''},mediaType:{type:String,enum:['image','video'],default:'image'},destinationUrl:{type:String,default:''},
 placement:{type:String,default:'unassigned',enum:['unassigned','homepage_banner','right_sidebar']},
 priority:{type:Number,default:0},enabled:{type:Boolean,default:false},startsAt:Date,endsAt:Date
},{timestamps:true});
module.exports=mongoose.model('Advertisement',schema);
