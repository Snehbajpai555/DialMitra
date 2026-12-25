import express from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
import WhatsAppChat from '../models/WhatsAppChat.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

async function assignedAgentIds(user) {
  if (user.role === 'team_leader') return (user.assignedAgents || []).map(String);
  if (user.role !== 'manager') return [];

  const ids = (user.assignedAgents || []).map(String);
  const leaders = await User.find({
    _id: { $in: user.assignedTeamLeaders || [] },
    role: 'team_leader',
  }).select('assignedAgents');
  for (const leader of leaders) ids.push(...(leader.assignedAgents || []).map(String));
  return [...new Set(ids)];
}

async function accessibleAgents(user, requestedAgentId) {
  if (user.role === 'admin') {
    if (!requestedAgentId) return null;
    if (!mongoose.isValidObjectId(requestedAgentId)) return { error: 'Invalid agent selected' };
    const agent = await User.findOne({ _id: requestedAgentId, role: 'agent' }).select('_id');
    return agent ? [String(agent._id)] : { error: 'Agent not found' };
  }
  if (user.role === 'agent') {
    return requestedAgentId && String(requestedAgentId) !== String(user._id)
      ? { error: 'You can only access your own WhatsApp conversations' }
      : [String(user._id)];
  }

  const ids = await assignedAgentIds(user);
  if (requestedAgentId && !ids.includes(String(requestedAgentId))) {
    return { error: 'You can only access conversations for your assigned agents' };
  }
  return requestedAgentId ? [String(requestedAgentId)] : ids;
}

function agentQuery(user, agentIds) {
  if (user.role === 'admin') return agentIds === null ? {} : { agent: { $in: agentIds } };
  return { agent: { $in: agentIds } };
}

function canSend(user, chat) {
  return user.role === 'admin' || (user.role === 'agent' && String(chat.agent) === String(user._id));
}

router.get('/chats', async (req, res, next) => {
  try {
    const agentIds = await accessibleAgents(req.user, req.query.agentId);
    if (agentIds?.error) return res.status(403).json({ message: agentIds.error });
    const chats = await WhatsAppChat.find(agentQuery(req.user, agentIds))
      .populate('agent', 'name role')
      .sort({ updatedAt: -1 });
    res.json(chats);
  } catch (error) {
    next(error);
  }
});

router.get('/chats/:chatId/messages', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.chatId)) return res.status(404).json({ message: 'Conversation not found' });
    const agentIds = await accessibleAgents(req.user);
    if (agentIds?.error) return res.status(403).json({ message: agentIds.error });
    const chat = await WhatsAppChat.findOne({
      _id: req.params.chatId,
      ...agentQuery(req.user, agentIds),
    }).select('messages');
    if (!chat) return res.status(404).json({ message: 'Conversation not found' });
    res.json(chat.messages);
  } catch (error) {
    next(error);
  }
});

router.post('/chats', async (req, res, next) => {
  try {
    if (!['admin', 'agent'].includes(req.user.role)) return res.status(403).json({ message: 'Not allowed to create WhatsApp conversations' });
    const { name, contactName, phone, company = '', agentId, initialMessages = [] } = req.body;
    if (!String(name || contactName || '').trim() || !String(phone || '').trim()) {
      return res.status(400).json({ message: 'Contact name and phone are required' });
    }
    if (!Array.isArray(initialMessages) || initialMessages.length > 2000
      || !initialMessages.every((message) => message && typeof message.text === 'string')) {
      return res.status(400).json({ message: 'Conversation history is invalid' });
    }
    if (req.user.role === 'admin' && initialMessages.length) {
      return res.status(400).json({ message: 'Only agents can import their existing conversation history' });
    }

    let targetAgent;
    if (req.user.role === 'agent') {
      if (agentId && String(agentId) !== String(req.user._id)) {
        return res.status(403).json({ message: 'Agents can only create their own conversations' });
      }
      targetAgent = req.user;
    } else {
      if (!mongoose.isValidObjectId(agentId)) return res.status(400).json({ message: 'Choose an agent for this conversation' });
      targetAgent = await User.findOne({ _id: agentId, role: 'agent' }).select('name role');
      if (!targetAgent) return res.status(404).json({ message: 'Agent not found' });
    }

    const messages = initialMessages.map((message) => ({
      direction: message.direction === 'in' ? 'in' : 'out',
      text: String(message.text || '').trim().slice(0, 4000),
      status: ['Sent', 'Delivered', 'Read'].includes(message.status) ? message.status : 'Delivered',
      sender: message.direction === 'in' ? undefined : targetAgent._id,
      senderName: message.direction === 'in' ? '' : targetAgent.name,
      senderRole: message.direction === 'in' ? 'contact' : 'agent',
    })).filter((message) => message.text);

    const normalizedPhone = String(phone).trim();
    const query = { agent: targetAgent._id, phone: normalizedPhone };
    const update = {
      $set: { name: String(name || contactName).trim(), company: String(company || '').trim() },
      $setOnInsert: { agent: targetAgent._id, phone: normalizedPhone, messages },
    };
    let chat;
    try {
      chat = await WhatsAppChat.findOneAndUpdate(query, update, { upsert: true, new: true, runValidators: true })
        .populate('agent', 'name role');
    } catch (error) {
      if (error.code !== 11000) throw error;
      chat = await WhatsAppChat.findOne(query).populate('agent', 'name role');
    }
    res.status(200).json(chat);
  } catch (error) {
    next(error);
  }
});

router.post('/chats/:chatId/messages', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.chatId)) return res.status(404).json({ message: 'Conversation not found' });
    const text = String(req.body.text || '').trim();
    if (!text) return res.status(400).json({ message: 'Message text is required' });
    if (text.length > 4000) return res.status(413).json({ message: 'Messages are limited to 4,000 characters' });

    const agentIds = await accessibleAgents(req.user);
    if (agentIds?.error) return res.status(403).json({ message: agentIds.error });
    const chat = await WhatsAppChat.findOne({
      _id: req.params.chatId,
      ...agentQuery(req.user, agentIds),
    });
    if (!chat) return res.status(404).json({ message: 'Conversation not found' });
    if (!canSend(req.user, chat)) return res.status(403).json({ message: 'Only the assigned agent or an admin can send messages in this conversation' });

    chat.messages.push({
      direction: 'out',
      text,
      status: 'Delivered',
      sender: req.user._id,
      senderName: req.user.name,
      senderRole: req.user.role,
    });
    await chat.save();
    await chat.populate('agent', 'name role');
    res.status(201).json(chat);
  } catch (error) {
    next(error);
  }
});

export default router;
