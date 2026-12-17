import User from '../models/User.js';
import Evidence, { STATUSES } from '../models/Evidence.js';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export async function list(req, res, next) {
  try {
    const items = await Evidence.find({ user: req.user.id }).sort({ createdAt: 1 });
    res.json(items.map((i) => i.toClient()));
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const description = (req.body.description || '').trim();
    const collectedBy = (req.body.collectedBy || '').trim();
    const date = DATE_PATTERN.test(req.body.date || '') ? req.body.date : new Date().toISOString().slice(0, 10);

    if (!description || !collectedBy) {
      return res.status(400).json({ message: 'Description and collectedBy are required' });
    }

    // Atomic counter so two requests never get the same ID
    const owner = await User.findByIdAndUpdate(req.user.id, { $inc: { evidenceCounter: 1 } }, { new: true });
    if (!owner) return res.status(401).json({ message: 'User no longer exists' });

    const item = await Evidence.create({
      user: owner._id,
      code: 'EV-' + String(owner.evidenceCounter).padStart(3, '0'),
      description,
      collectedBy,
      date,
      custody: [{ status: 'Collected', by: collectedBy }],
    });
    res.status(201).json(item.toClient());
  } catch (err) {
    next(err);
  }
}

export async function changeStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Status must be one of: ' + STATUSES.join(', ') });
    }
    const item = await Evidence.findOne({ user: req.user.id, code: req.params.id });
    if (!item) return res.status(404).json({ message: 'Evidence not found' });

    item.status = status;
    item.custody.push({ status, by: item.collectedBy });
    await item.save();
    res.json(item.toClient());
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const result = await Evidence.deleteOne({ user: req.user.id, code: req.params.id });
    if (result.deletedCount === 0) return res.status(404).json({ message: 'Evidence not found' });
    res.json({ id: req.params.id });
  } catch (err) {
    next(err);
  }
}
