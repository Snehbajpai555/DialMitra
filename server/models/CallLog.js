import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  contact:{type:mongoose.Schema.Types.ObjectId,ref:'Contact'},
  agent:{type:mongoose.Schema.Types.ObjectId,ref:'User'},
  disposition:{type:String,enum:['Connected','Not Connected','Busy','No Answer','Follow-up','Interested','Not Interested'],required:true},
  duration:{type:Number,default:0}, recordingUrl:String, remarks:String, followUpAt:Date
},{timestamps:true});
export default mongoose.model('CallLog',schema);
