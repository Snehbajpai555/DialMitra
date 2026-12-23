import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
const sign = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const ROLES = ['admin', 'manager', 'team_leader', 'agent'];
const ROLE_LABELS = { admin: 'Admin', manager: 'Manager', team_leader: 'Team Leader', agent: 'Agent' };

router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;
    const cleanEmail = (email || '').trim().toLowerCase() || undefined;
    const cleanPhone = (phone || '').trim() || undefined;

    // Public Create Account se sirf Admin banta hai.
    // Manager / Team Leader / Agent sirf Admin andar se banayega.
    if (role && role !== 'admin') {
      return res.status(403).json({ message: 'Only an admin account can be created here. Ask your admin to create your account.' });
    }

    if (!name || !password) return res.status(400).json({ message: 'Name and password are required' });
    if (!cleanEmail && !cleanPhone) return res.status(400).json({ message: 'Email or phone is required' });

    const orConditions = [];
    if (cleanEmail) orConditions.push({ email: cleanEmail });
    if (cleanPhone) orConditions.push({ phone: cleanPhone });

    const existing = await User.findOne({ $or: orConditions });
    if (existing) return res.status(409).json({ message: 'Email or phone is already registered' });

    const user = await User.create({ name: name.trim(), email: cleanEmail, phone: cleanPhone, password, role: 'admin' });
    res.status(201).json({ token: sign(user._id), user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role } });
  } catch (e) {
    console.log('Register error:', e.message);
    res.status(500).json({ message: e.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { identifier, email, phone, password, role } = req.body;
    const value = (identifier || email || phone || '').trim();
    if (!value || !password) return res.status(400).json({ message: 'Email / Phone and password are required' });
    if (!role || !ROLES.includes(role)) return res.status(400).json({ message: 'Please select your role' });

    const user = await User.findOne({ $or: [{ email: value.toLowerCase() }, { phone: value }] }).select('+password');
    if (!user || !(await user.comparePassword(password))) return res.status(401).json({ message: 'Invalid email / phone or password' });
    if (!ROLES.includes(user.role)) return res.status(403).json({ message: 'This account role is not supported. Contact an administrator.' });
    if (user.role !== role) return res.status(403).json({ message: `This account is not registered as ${ROLE_LABELS[role]}. Please select your correct role.` });
    if (user.status && user.status !== 'active') return res.status(403).json({ message: 'Your account is inactive' });

    res.json({ token: sign(user._id), user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, avatarColor: user.avatarColor } });
  } catch (e) {
    console.log('Login error:', e.message);
    res.status(500).json({ message: e.message });
  }
});

router.get('/me', protect, (req, res) => res.json({ id: req.user._id, name: req.user.name, email: req.user.email, phone: req.user.phone, role: req.user.role, avatarColor: req.user.avatarColor }));

export default router;