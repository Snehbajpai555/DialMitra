import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  name:{type:String,required:true},
  stages:[{name:{type:String,required:true},color:{type:String,default:'#6d5ce8'},probability:{type:Number,default:0}}],
  active:{type:Boolean,default:true}
},{timestamps:true});
export default mongoose.model('Pipeline',schema);
