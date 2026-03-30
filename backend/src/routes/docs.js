// src/routes/docs.js
const express      = require('express');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

// ── Helpers ─────────────────────────────────────────────────
function parseDoc(doc) {
  return {
    ...doc,
    tags: doc.tags ? doc.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
  };
}

// ── GET /api/docs ─── list all (with optional filter) ───────
router.get('/', async (req, res, next) => {
  try {
    const { type, category } = req.query;
    const where = {};
    if (type && ['doc', 'sop'].includes(type)) where.type = type;
    if (category) where.category = category;

    const docs = await prisma.document.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true, title: true, type: true,
        category: true, tags: true,
        version: true, createdAt: true, updatedAt: true,
        // Exclude heavy content from list view
      },
    });
    res.json(docs.map(parseDoc));
  } catch (err) { next(err); }
});

// ── GET /api/docs/search ─── full-text search ───────────────
router.get('/search', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) return res.json([]);

    const docs = await prisma.document.findMany({
      where: {
        OR: [
          { title:   { contains: q } },
          { content: { contains: q } },
          { tags:    { contains: q } },
          { category:{ contains: q } },
        ],
      },
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true, title: true, type: true,
        category: true, tags: true,
        version: true, createdAt: true, updatedAt: true,
      },
    });
    res.json(docs.map(parseDoc));
  } catch (err) { next(err); }
});

// ── GET /api/docs/:id ─── single doc with content ───────────
router.get('/:id', async (req, res, next) => {
  try {
    const doc = await prisma.document.findUnique({
      where: { id: req.params.id },
    });
    if (!doc) return res.status(404).json({ error: 'Document not found' });
    res.json(parseDoc(doc));
  } catch (err) { next(err); }
});

// ── POST /api/docs ─── create ────────────────────────────────
router.post('/', async (req, res, next) => {
  try {
    const { title, type, content, category, tags } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Title is required' });
    }
    if (type && !['doc', 'sop'].includes(type)) {
      return res.status(400).json({ error: 'Type must be "doc" or "sop"' });
    }

    const doc = await prisma.document.create({
      data: {
        title:    title.trim(),
        type:     type || 'doc',
        content:  content || '',
        category: category || null,
        tags:     Array.isArray(tags) ? tags.join(',') : (tags || ''),
        version:  1,
      },
    });
    res.status(201).json(parseDoc(doc));
  } catch (err) { next(err); }
});

// ── PUT /api/docs/:id ─── update ─────────────────────────────
router.put('/:id', async (req, res, next) => {
  try {
    const { title, type, content, category, tags } = req.body;

    // Check exists
    const existing = await prisma.document.findUnique({
      where: { id: req.params.id },
      select: { version: true },
    });
    if (!existing) return res.status(404).json({ error: 'Document not found' });

    const data = {};
    if (title    !== undefined) data.title    = title.trim();
    if (type     !== undefined) data.type     = type;
    if (content  !== undefined) data.content  = content;
    if (category !== undefined) data.category = category || null;
    if (tags     !== undefined) data.tags     = Array.isArray(tags) ? tags.join(',') : tags;

    // Bump version on content change
    if (content !== undefined) data.version = existing.version + 1;

    const doc = await prisma.document.update({
      where: { id: req.params.id },
      data,
    });
    res.json(parseDoc(doc));
  } catch (err) { next(err); }
});

// ── DELETE /api/docs/:id ─── delete ──────────────────────────
router.delete('/:id', async (req, res, next) => {
  try {
    const existing = await prisma.document.findUnique({
      where: { id: req.params.id },
      select: { id: true },
    });
    if (!existing) return res.status(404).json({ error: 'Document not found' });

    await prisma.document.delete({ where: { id: req.params.id } });
    res.json({ success: true, id: req.params.id });
  } catch (err) { next(err); }
});

module.exports = router;
