import express from 'express';
import User from '../models/User.js';
import Contact from '../models/Contact.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

const LEVEL = { admin: 4, manager: 3, team_leader: 2, agent: 1 };
const ALLOWED_ROLES = Object.keys(LEVEL);
const canManage = (user, role) => LEVEL[user.role] > LEVEL[role];
const safeUser = (user) => ({
  id: user._id,
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  status: user.status,
  assignedAgents: user.assignedAgents,
  avatarColor: user.avatarColor,
  createdAt: user.createdAt,
});

async function validateAssignedAgents(ids, leaderId = null) {
  if (!Array.isArray(ids)) return { error: 'Assigned agents must be a list' };
  const uniqueIds = [...new Set(ids.map(String))];
  const agents = await User.find({ _id: { $in: uniqueIds }, role: 'agent' }).select('_id');
  if (agents.length !== uniqueIds.length) return { error: 'Only existing agents can be assigned' };
  const otherLeader = await User.findOne({
    role: 'team_leader',
    _id: { $ne: leaderId },
    assignedAgents: { $in: uniqueIds },
  }).select('_id');
  if (otherLeader) return { error: 'An agent can only be assigned to one team leader' };
  return { ids: agents.map((agent) => agent._id) };
}

router.get('/', async (req, res, next) => {
  try {
    if (req.user.role === 'agent') return res.status(403).json({ message: 'Not allowed' });
    const query = req.user.role === 'admin'
      ? {}
      : req.user.role === 'manager'
        ? { role: { $in: ['team_leader', 'agent'] } }
        : { _id: { $in: req.user.assignedAgents || [] } };
    const users = await User.find(query).populate('assignedAgents', 'name email phone role status').sort({ createdAt: -1 });
    res.json(users.map(safeUser));
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, email, phone, password, role, assignedAgents = [] } = req.body;
    const cleanEmail = (email || '').trim().toLowerCase() || undefined;
    const cleanPhone = (phone || '').trim() || undefined;
    if (!name?.trim() || !password) return res.status(400).json({ message: 'Name and password are required' });
    if (!cleanEmail && !cleanPhone) return res.status(400).json({ message: 'Email or phone is required' });
    if (!ALLOWED_ROLES.includes(role)) return res.status(400).json({ message: 'Invalid role' });
    if (!canManage(req.user, role)) return res.status(403).json({ message: 'You cannot create this role' });
    if (role !== 'team_leader' && assignedAgents.length) return res.status(400).json({ message: 'Only team leaders can have assigned agents' });

    const orConditions = [];
    if (cleanEmail) orConditions.push({ email: cleanEmail });
    if (cleanPhone) orConditions.push({ phone: cleanPhone });
    if (await User.findOne({ $or: orConditions })) return res.status(409).json({ message: 'Email or phone is already registered' });

    let assignmentIds = [];
    if (role === 'team_leader') {
      const validation = await validateAssignedAgents(assignedAgents);
      if (validation.error) return res.status(400).json({ message: validation.error });
      assignmentIds = validation.ids;
    }

    const user = await User.create({ name: name.trim(), email: cleanEmail, phone: cleanPhone, password, role, assignedAgents: assignmentIds });
    if (req.user.role === 'team_leader' && role === 'agent') {
      req.user.assignedAgents.push(user._id);
      await req.user.save();
    }
    res.status(201).json(safeUser(user));
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ message: 'User not found' });
    if (String(target._id) === String(req.user._id)) return res.status(400).json({ message: 'You cannot edit yourself here' });
    if (!canManage(req.user, target.role)) return res.status(403).json({ message: 'Not allowed' });
    if (req.user.role === 'team_leader' && !(req.user.assignedAgents || []).some((id) => String(id) === String(target._id))) {
      return res.status(403).json({ message: 'You can only manage your assigned agents' });
    }

    const { name, email, phone, role, status, password, assignedAgents } = req.body;
    if (role && role !== target.role) {
      if (!ALLOWED_ROLES.includes(role)) return res.status(400).json({ message: 'Invalid role' });
      if (!canManage(req.user, role)) return res.status(403).json({ message: 'You cannot assign this role' });
      target.role = role;
      if (role !== 'team_leader') target.assignedAgents = [];
    }
    if (name !== undefined) target.name = name.trim();
    if (email !== undefined) {
      const cleanEmail = email.trim().toLowerCase() || undefined;
      if (cleanEmail && await User.exists({ email: cleanEmail, _id: { $ne: target._id } })) {
        return res.status(409).json({ message: 'Email is already registered' });
      }
      target.email = cleanEmail;
    }
    if (phone !== undefined) {
      const cleanPhone = phone.trim() || undefined;
      if (cleanPhone && await User.exists({ phone: cleanPhone, _id: { $ne: target._id } })) {
        return res.status(409).json({ message: 'Phone is already registered' });
      }
      target.phone = cleanPhone;
    }
    if (status !== undefined) target.status = status;
    if (password) target.password = password;
    if (assignedAgents !== undefined) {
      if (target.role !== 'team_leader') return res.status(400).json({ message: 'Only team leaders can have assigned agents' });
      const validation = await validateAssignedAgents(assignedAgents, target._id);
      if (validation.error) return res.status(400).json({ message: validation.error });
      target.assignedAgents = validation.ids;
    }

    await target.save();
    await target.populate('assignedAgents', 'name email phone role status');
    res.json(safeUser(target));
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ message: 'User not found' });
    if (String(target._id) === String(req.user._id)) return res.status(400).json({ message: 'You cannot delete yourself' });
    if (!canManage(req.user, target.role)) return res.status(403).json({ message: 'Not allowed' });
    if (req.user.role === 'team_leader' && !(req.user.assignedAgents || []).some((id) => String(id) === String(target._id))) {
      return res.status(403).json({ message: 'You can only manage your assigned agents' });
    }
    await User.updateMany({ assignedAgents: target._id }, { $pull: { assignedAgents: target._id } });
    if (target.role === 'agent') await Contact.updateMany({ owner: target._id }, { $unset: { owner: 1 } });
    await target.deleteOne();
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
