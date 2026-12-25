import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  direction: { type: String, enum: ['in', 'out'], required: true },
  text: { type: String, required: true, trim: true, maxlength: 4000 },
  status: { type: String, enum: ['Sent', 'Delivered', 'Read'], default: 'Delivered' },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  senderName: { type: String, trim: true, default: '' },
  senderRole: { type: String, enum: ['admin', 'manager', 'team_leader', 'agent', 'contact'], required: true },
  sentAt: { type: Date, default: Date.now },
}, { timestamps: false });

const schema = new mongoose.Schema({
  agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  company: { type: String, trim: true, default: '' },
  messages: { type: [messageSchema], default: [] },
}, { timestamps: true });

schema.index({ agent: 1, phone: 1 }, { unique: true });

export default mongoose.model('WhatsAppChat', schema);
