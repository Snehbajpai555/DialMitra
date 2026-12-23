import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  name:{type:String,required:true}, type:{type:String,enum:['On Demand','Equal','Conditional'],default:'On Demand'},
  status:{type:String,enum:['Draft','Running','Paused','Completed'],default:'Draft'},
  pipeline:{type:mongoose.Schema.Types.ObjectId,ref:'Pipeline'},
  agents:[{type:mongoose.Schema.Types.ObjectId,ref:'User'}],
  contacts:[{type:mongoose.Schema.Types.ObjectId,ref:'Contact'}],
  dialInterval:{type:Number,default:10}, progress:{type:Number,default:0}
},{timestamps:true});
export default mongoose.model('Campaign',schema);
