const mongoose=require('mongoose');
const schema=new mongoose.Schema({
 name:{type:String,required:true,trim:true,maxlength:80},description:{type:String,default:'',maxlength:500},
 price:{type:Number,required:true,min:0},billingPeriod:{type:String,enum:['month','year','lifetime'],default:'month'},
 durationDays:{type:Number,default:30,min:1},features:{type:[String],default:[]},active:{type:Boolean,default:true},
 popular:{type:Boolean,default:false},sortOrder:{type:Number,default:0}
},{timestamps:true});
module.exports=mongoose.model('Plan',schema);
