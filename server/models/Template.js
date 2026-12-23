import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  name:{type:String,required:true}, category:{type:String,default:'Marketing'}, language:{type:String,default:'English'},
  content:{type:String,required:true}, status:{type:String,enum:['Draft','Pending','Approved','Rejected'],default:'Draft'}
},{timestamps:true});
export default mongoose.model('Template',schema);
