import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, trim: true, lowercase: true, sparse: true },
  phone: { type: String, trim: true, sparse: true },
  password: { type: String, required: true, select: false },
  role: {
    type: String,
    enum: ['admin', 'manager', 'team_leader', 'agent'],
    default: 'agent'
  },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  assignedAgents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  assignedTeamLeaders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  avatarColor: { type: String, default: '#6C5CE7' },
}, { timestamps: true });

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function (password) {
  return bcrypt.compare(password, this.password);
};

export default mongoose.model('User', userSchema);