import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  contact:{type:mongoose.Schema.Types.ObjectId,ref:'Contact'},
  pipeline:{type:mongoose.Schema.Types.ObjectId,ref:'Pipeline'},
  stage:{type:String,required:true}, title:{type:String,required:true}, value:{type:Number,default:0},
  owner:{type:mongoose.Schema.Types.ObjectId,ref:'User'}, status:{type:String,enum:['open','won','lost'],default:'open'},
  notes:[{text:String,createdBy:{type:mongoose.Schema.Types.ObjectId,ref:'User'},createdAt:{type:Date,default:Date.now}}],
  timeline:[{type:{type:String},message:String,at:{type:Date,default:Date.now}}]
},{timestamps:true});
export default mongoose.model('Lead',schema);
