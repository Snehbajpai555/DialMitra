import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true, index: true },
  email: { type: String, trim: true, lowercase: true },
  company: String,
  city: String,
  source: { type: String, default: 'Manual' },
  dataType: { type: String, trim: true, default: 'General' },
  tags: [String],
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['New', 'Active', 'Qualified', 'Inactive'], default: 'New' },
  disposition: { type: String, default: '' },
  attempts: { type: Number, default: 0 },
  lastCallAt: Date,
  notes: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('Contact', schema);