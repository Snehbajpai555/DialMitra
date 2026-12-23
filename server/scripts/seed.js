import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import User from '../models/User.js';
import Contact from '../models/Contact.js';
import Pipeline from '../models/Pipeline.js';
import Lead from '../models/Lead.js';
import Campaign from '../models/Campaign.js';
import CallLog from '../models/CallLog.js';
import Template from '../models/Template.js';

await connectDatabase();
await Promise.all([User.deleteMany({}),Contact.deleteMany({}),Pipeline.deleteMany({}),Lead.deleteMany({}),Campaign.deleteMany({}),CallLog.deleteMany({}),Template.deleteMany({})]);

const admin=await User.create({name:'Arya Kapoor',email:'admin@dialmitra.com',password:'admin123',role:'admin',phone:'+91 98765 43210'});
const agent=await User.create({name:'Neha Sharma',email:'agent@dialmitra.com',password:'agent123',role:'agent',phone:'+91 98765 43211'});
const pipeline=await Pipeline.create({name:'Default Sales Pipeline',stages:[
 {name:'New',color:'#7c6fe9',probability:10},{name:'Contacted',color:'#8d7af1',probability:25},
 {name:'Qualified',color:'#4aa3a6',probability:50},{name:'Proposal',color:'#e8a33e',probability:75},{name:'Won',color:'#47a47c',probability:100}
]});
const contacts=await Contact.insertMany([
 {name:'Riya Sharma',phone:'+91 98111 11001',email:'riya@example.com',company:'Nova Retail',city:'Delhi',source:'Manual',status:'Qualified',owner:agent._id},
 {name:'Vikas Patel',phone:'+91 98222 22002',email:'vikas@example.com',company:'Patel Exports',city:'Ahmedabad',source:'Excel',status:'Active',owner:agent._id},
 {name:'Neha Singh',phone:'+91 98333 33003',email:'neha@example.com',company:'BrightWorks',city:'Mumbai',source:'WhatsApp',status:'New',owner:agent._id}
]);
await Lead.insertMany([
 {contact:contacts[0]._id,pipeline:pipeline._id,stage:'Qualified',title:'Enterprise package',value:125000,owner:agent._id,status:'open'},
 {contact:contacts[1]._id,pipeline:pipeline._id,stage:'Proposal',title:'Annual subscription',value:24999,owner:agent._id,status:'open'},
 {contact:contacts[2]._id,pipeline:pipeline._id,stage:'New',title:'Starter plan enquiry',value:17999,owner:agent._id,status:'open'}
]);
await Campaign.insertMany([
 {name:'Retail Lead Follow-up',type:'On Demand',status:'Running',pipeline:pipeline._id,agents:[agent._id],contacts:[contacts[0]._id,contacts[1]._id],dialInterval:10,progress:68},
 {name:'New Registration Callout',type:'Equal',status:'Draft',pipeline:pipeline._id,agents:[agent._id],contacts:[contacts[2]._id],dialInterval:15,progress:0}
]);
await CallLog.insertMany([
 {contact:contacts[0]._id,agent:agent._id,disposition:'Connected',duration:245,remarks:'Interested in Plus plan'},
 {contact:contacts[1]._id,agent:agent._id,disposition:'Follow-up',duration:118,followUpAt:new Date(Date.now()+86400000),remarks:'Call after 11 AM'},
 {contact:contacts[2]._id,agent:agent._id,disposition:'Not Connected',duration:32,remarks:'Number unavailable'}
]);
await Template.insertMany([
 {name:'Welcome Offer',category:'Marketing',language:'English',content:'Hello {{1}}, welcome to DialMitra. How can we help you today?',status:'Approved'},
 {name:'Follow-up Reminder',category:'Utility',language:'English',content:'Hi {{1}}, this is a reminder about our follow-up conversation.',status:'Pending'}
]);
console.log('DialMitra seed data created');
console.log('Admin: admin@dialmitra.com / admin123');
console.log('Agent: agent@dialmitra.com / agent123');
await mongoose.disconnect();
