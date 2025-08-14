import express from 'express';
import Category from '../models/Category.js';
import MenuItem from '../models/MenuItem.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = express.Router();

/**
 * CATEGORIES
 */

// GET /categories
// By default returns only active categories. Use ?all=1 to include inactive.
router.get('/categories', async (req, res, next) => {
  try {
    const filter = req.query.all === '1' ? {} : { isActive: true };
    const rows = await Category.find(filter).sort({ sort: 1, name: 1 });
    res.json(rows);
  } catch (e) { next(e); }
});

// POST /categories  (manager only)
router.post('/categories', auth, requireRole('manager'), async (req, res, next) => {
  try {
    const body = { name: req.body.name, sort: req.body.sort ?? 0, isActive: req.body.isActive ?? true };
    if (!body.name) return res.status(400).json({ error: 'name required' });
    const created = await Category.create(body);
    res.json(created);
  } catch (e) { next(e); }
});

// PUT /categories/:id  (manager only)
router.put('/categories/:id', auth, requireRole('manager'), async (req, res, next) => {
  try {
    const update = {};
    if (typeof req.body.name === 'string') update.name = req.body.name;
    if (typeof req.body.sort !== 'undefined') update.sort = req.body.sort;
    if (typeof req.body.isActive !== 'undefined') update.isActive = req.body.isActive;

    const updated = await Category.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!updated) return res.status(404).json({ error: 'Category not found' });
    res.json(updated);
  } catch (e) { next(e); }
});

// DELETE /categories/:id  (soft delete; manager only)
router.delete('/categories/:id', auth, requireRole('manager'), async (req, res, next) => {
  try {
    const id = req.params.id;
    const cat = await Category.findByIdAndUpdate(id, { isActive: false }, { new: true });
    if (!cat) return res.status(404).json({ error: 'Category not found' });
    // also deactivate its items
    await MenuItem.updateMany({ categoryId: id }, { isActive: false });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// PATCH /categories/:id/restore  (manager only)
router.patch('/categories/:id/restore', auth, requireRole('manager'), async (req, res, next) => {
  try {
    const updated = await Category.findByIdAndUpdate(req.params.id, { isActive: true }, { new: true });
    if (!updated) return res.status(404).json({ error: 'Category not found' });
    res.json(updated);
  } catch (e) { next(e); }
});


/**
 * ITEMS
 */

// GET /items
// Default: only active. Supports ?categoryId=... & ?q=search & ?all=1
router.get('/items', async (req, res, next) => {
  try {
    const { categoryId, q, all } = req.query;
    const filter = all === '1' ? {} : { isActive: true };
    if (categoryId) filter.categoryId = categoryId;
    if (q) filter.name = { $regex: q, $options: 'i' };

    const rows = await MenuItem.find(filter).sort({ name: 1 });
    res.json(rows);
  } catch (e) { next(e); }
});

// POST /items  (manager only)
router.post('/items', auth, requireRole('manager'), async (req, res, next) => {
  try {
    const { name, categoryId, price, cost = 0, taxRate = 0, sku, isActive = true } = req.body || {};
    if (!name || !categoryId || typeof price !== 'number') {
      return res.status(400).json({ error: 'name, categoryId, price required' });
    }
    const created = await MenuItem.create({ name, categoryId, price, cost, taxRate, sku, isActive });
    res.json(created);
  } catch (e) { next(e); }
});

// PUT /items/:id  (manager only)
router.put('/items/:id', auth, requireRole('manager'), async (req, res, next) => {
  try {
    const update = {};
    ['name', 'categoryId', 'sku'].forEach(k => {
      if (typeof req.body[k] !== 'undefined') update[k] = req.body[k];
    });
    ['price', 'cost', 'taxRate'].forEach(k => {
      if (typeof req.body[k] === 'number') update[k] = req.body[k];
    });
    if (typeof req.body.isActive !== 'undefined') update.isActive = req.body.isActive;

    const updated = await MenuItem.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!updated) return res.status(404).json({ error: 'Item not found' });
    res.json(updated);
  } catch (e) { next(e); }
});

// DELETE /items/:id (soft delete; manager only)
router.delete('/items/:id', auth, requireRole('manager'), async (req, res, next) => {
  try {
    const updated = await MenuItem.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!updated) return res.status(404).json({ error: 'Item not found' });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// PATCH /items/:id/restore  (manager only)
router.patch('/items/:id/restore', auth, requireRole('manager'), async (req, res, next) => {
  try {
    const updated = await MenuItem.findByIdAndUpdate(req.params.id, { isActive: true }, { new: true });
    if (!updated) return res.status(404).json({ error: 'Item not found' });
    res.json(updated);
  } catch (e) { next(e); }
});

export default router;
