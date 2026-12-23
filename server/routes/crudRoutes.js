import express from 'express';
import mongoose from 'mongoose';
import Contact from '../models/Contact.js';
import Pipeline from '../models/Pipeline.js';
import Lead from '../models/Lead.js';
import Campaign from '../models/Campaign.js';
import CallLog from '../models/CallLog.js';
import Template from '../models/Template.js';
import User from '../models/User.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
const supervisors = ['admin', 'manager', 'team_leader'];
const managers = ['admin', 'manager'];
const visibleAgentIds = (user) => user.role === 'team_leader' ? [user._id, ...(user.assignedAgents || [])] : [user._id];
const contactScope = (user) => user.role === 'admin' || user.role === 'manager'
  ? {}
  : { owner: { $in: visibleAgentIds(user) } };

router.use(protect);

router.get('/contacts', async (req, res, next) => {
  try {
    const query = { ...contactScope(req.user) };
    if (req.query.dataType) query.dataType = req.query.dataType;
    if (req.query.status) query.status = req.query.status;
    const rows = await Contact.find(query).populate('owner', 'name email role').sort({ createdAt: -1 });
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

router.post('/contacts', authorize(...supervisors), async (req, res, next) => {
  try {
    const { name, phone, email, company, city, source, dataType, status, owner, notes, tags } = req.body;
    if (!name?.trim() || !phone?.trim()) return res.status(400).json({ message: 'Name and phone are required' });
    if (owner) {
      const target = await User.findOne({ _id: owner, role: 'agent', status: 'active' });
      if (!target) return res.status(400).json({ message: 'Choose an active agent' });
      if (req.user.role === 'team_leader' && !(req.user.assignedAgents || []).some((id) => String(id) === String(owner))) {
        return res.status(403).json({ message: 'You can only assign data to your agents' });
      }
    }
    const contact = await Contact.create({
      name: name.trim(), phone: phone.trim(), email, company, city, source, dataType, status,
      owner: owner || undefined, assignedBy: req.user._id, notes, tags,
    });
    res.status(201).json(await contact.populate('owner', 'name email role'));
  } catch (error) {
    next(error);
  }
});

router.post('/contacts/import', authorize(...supervisors), async (req, res, next) => {
  try {
    const rows = req.body.rows;
    if (!Array.isArray(rows) || rows.length === 0) return res.status(400).json({ message: 'Upload a file with at least one data row' });
    if (rows.length > 5000) return res.status(413).json({ message: 'Import is limited to 5,000 rows per upload' });
    const requestedOwner = req.body.owner;
    if (requestedOwner) {
      const target = await User.findOne({ _id: requestedOwner, role: 'agent', status: 'active' });
      if (!target) return res.status(400).json({ message: 'Choose an active agent' });
      if (req.user.role === 'team_leader' && !(req.user.assignedAgents || []).some((id) => String(id) === String(requestedOwner))) {
        return res.status(403).json({ message: 'You can only assign data to your agents' });
      }
    }
    const docs = [];
    const seen = new Set();
    for (const row of rows) {
      const name = String(row.name || '').trim();
      const phone = String(row.phone || '').trim();
      if (!name || !phone || seen.has(phone)) continue;
      seen.add(phone);
      docs.push({
        name, phone, email: row.email || undefined, company: row.company || undefined,
        city: row.city || undefined, source: row.source || 'Import',
        dataType: String(row.dataType || req.body.dataType || 'General').trim() || 'General',
        status: ['New', 'Active', 'Qualified', 'Inactive'].includes(row.status) ? row.status : 'New',
        owner: requestedOwner || undefined, assignedBy: req.user._id, notes: row.notes || '',
      });
    }
    if (!docs.length) return res.status(400).json({ message: 'No rows contained a valid name and phone number' });
    const existing = await Contact.find({ phone: { $in: docs.map((row) => row.phone) } }).select('phone');
    const existingPhones = new Set(existing.map((row) => row.phone));
    const insert = docs.filter((row) => !existingPhones.has(row.phone));
    const created = insert.length ? await Contact.insertMany(insert, { ordered: false }) : [];
    res.status(201).json({ imported: created.length, skipped: rows.length - created.length });
  } catch (error) {
    next(error);
  }
});

router.post('/contacts/transfer', authorize(...supervisors), async (req, res, next) => {
  try {
    const { contactIds, agentId } = req.body;
    if (!Array.isArray(contactIds) || contactIds.length === 0 || contactIds.length > 1000) {
      return res.status(400).json({ message: 'Select between 1 and 1,000 data records' });
    }
    const agent = await User.findOne({ _id: agentId, role: 'agent', status: 'active' });
    if (!agent) return res.status(400).json({ message: 'Choose an active agent' });
    if (req.user.role === 'team_leader' && !(req.user.assignedAgents || []).some((id) => String(id) === String(agent._id))) {
      return res.status(403).json({ message: 'You can only transfer data to your agents' });
    }
    const ids = [...new Set(contactIds.map(String))];
    if (ids.some((id) => !mongoose.isValidObjectId(id))) return res.status(400).json({ message: 'Invalid data record selected' });
    const filter = { _id: { $in: ids }, ...contactScope(req.user) };
    const availableCount = await Contact.countDocuments(filter);
    if (availableCount !== ids.length) return res.status(404).json({ message: 'One or more selected records are unavailable' });
    const result = await Contact.updateMany(filter, {
      $set: { owner: agent._id, assignedBy: req.user._id },
    });
    if (result.matchedCount !== ids.length) return res.status(404).json({ message: 'One or more selected records are unavailable' });
    res.json({ transferred: result.modifiedCount });
  } catch (error) {
    next(error);
  }
});

router.patch('/contacts/:id', authorize(...supervisors), async (req, res, next) => {
  try {
    const contact = await Contact.findOne({ _id: req.params.id, ...contactScope(req.user) });
    if (!contact) return res.status(404).json({ message: 'Data record not found' });
    const allowed = ['name', 'phone', 'email', 'company', 'city', 'source', 'dataType', 'status', 'owner', 'notes', 'tags'];
    for (const key of allowed) if (req.body[key] !== undefined) contact[key] = req.body[key];
    if (contact.owner) {
      const target = await User.findOne({ _id: contact.owner, role: 'agent', status: 'active' });
      if (!target) return res.status(400).json({ message: 'Choose an active agent' });
      if (req.user.role === 'team_leader' && !(req.user.assignedAgents || []).some((id) => String(id) === String(target._id))) {
        return res.status(403).json({ message: 'You can only assign data to your agents' });
      }
    }
    await contact.save();
    res.json(await contact.populate('owner', 'name email role'));
  } catch (error) {
    next(error);
  }
});

router.delete('/contacts/:id', authorize(...supervisors), async (req, res, next) => {
  try {
    const result = await Contact.deleteOne({ _id: req.params.id, ...contactScope(req.user) });
    if (!result.deletedCount) return res.status(404).json({ message: 'Data record not found' });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

const dispositions = ['Connected', 'Not Connected', 'Busy', 'No Answer', 'Follow-up', 'Interested', 'Not Interested'];
router.get('/calls', async (req, res, next) => {
  try {
    const scope = req.user.role === 'admin' || req.user.role === 'manager'
      ? {}
      : { agent: { $in: visibleAgentIds(req.user) } };
    const calls = await CallLog.find(scope).populate('contact', 'name phone').populate('agent', 'name role').sort({ createdAt: -1 });
    res.json(calls);
  } catch (error) {
    next(error);
  }
});

router.post('/calls/import', authorize(...supervisors), async (req, res, next) => {
  try {
    const rows = req.body.rows;
    if (!Array.isArray(rows) || rows.length === 0) return res.status(400).json({ message: 'Upload a file with call rows' });
    if (rows.length > 5000) return res.status(413).json({ message: 'Import is limited to 5,000 rows per upload' });
    const phones = [...new Set(rows.map((row) => String(row.phone || '').trim()).filter(Boolean))];
    const contacts = await Contact.find({ phone: { $in: phones }, ...contactScope(req.user) }).select('_id phone');
    const byPhone = new Map(contacts.map((contact) => [contact.phone, contact]));
    const calls = [];
    for (const row of rows) {
      const contact = byPhone.get(String(row.phone || '').trim());
      const disposition = String(row.disposition || row.outcome || '').trim();
      if (!contact || !dispositions.includes(disposition)) continue;
      calls.push({
        contact: contact._id, agent: contact.owner || req.user._id, disposition,
        duration: Math.max(0, Math.min(86400, Number(row.duration) || 0)),
        remarks: String(row.remarks || row.notes || '').slice(0, 2000),
      });
    }
    const created = calls.length ? await CallLog.insertMany(calls) : [];
    const callsByContact = new Map();
    for (const call of calls) callsByContact.set(String(call.contact), (callsByContact.get(String(call.contact)) || 0) + 1);
    await Promise.all([...callsByContact].map(([contactId, count]) => Contact.updateOne(
      { _id: contactId },
      { $inc: { attempts: count }, $set: { lastCallAt: new Date() } },
    )));
    res.status(201).json({ imported: created.length, skipped: rows.length - created.length });
  } catch (error) {
    next(error);
  }
});

router.delete('/calls/:id', authorize(...supervisors), async (req, res, next) => {
  try {
    const scope = req.user.role === 'admin' || req.user.role === 'manager' ? {} : { agent: { $in: visibleAgentIds(req.user) } };
    const result = await CallLog.deleteOne({ _id: req.params.id, ...scope });
    if (!result.deletedCount) return res.status(404).json({ message: 'Call record not found' });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

function routerFor(Model, { populate = '', readQuery = () => ({}), readRoles = ['admin', 'manager', 'team_leader', 'agent'], writeRoles = managers } = {}) {
  const resource = express.Router();
  resource.get('/', authorize(...readRoles), async (req, res, next) => {
    try {
      let query = Model.find(readQuery(req));
      if (populate) query = query.populate(populate);
      res.json(await query.sort({ createdAt: -1 }));
    } catch (error) {
      next(error);
    }
  });
  resource.post('/', authorize(...writeRoles), async (req, res, next) => {
    try {
      res.status(201).json(await Model.create(req.body));
    } catch (error) {
      next(error);
    }
  });
  resource.patch('/:id', authorize(...writeRoles), async (req, res, next) => {
    try {
      const item = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ message: 'Record not found' });
      res.json(item);
    } catch (error) {
      next(error);
    }
  });
  resource.delete('/:id', authorize(...writeRoles), async (req, res, next) => {
    try {
      const item = await Model.findByIdAndDelete(req.params.id);
      if (!item) return res.status(404).json({ message: 'Record not found' });
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  });
  router.use(`/${Model.collection.collectionName}`, resource);
}

routerFor(Pipeline, { writeRoles: managers });
routerFor(Lead, { populate: 'contact pipeline owner', readQuery: (req) => req.user.role === 'admin' || req.user.role === 'manager' ? {} : { owner: { $in: visibleAgentIds(req.user) } }, writeRoles: supervisors });
routerFor(Campaign, { populate: 'pipeline agents contacts', readRoles: managers, writeRoles: managers });
routerFor(Template, { writeRoles: managers });

export default router;