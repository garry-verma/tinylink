import express from 'express';
import {
  createLink,
  getAllLinks,
  getLinkByCode,
  deleteLink
} from '../controllers/linkController.js';

const router = express.Router();

// POST /api/links - Create a new link
router.post('/', createLink);

// GET /api/links - Get all links
router.get('/', getAllLinks);

// GET /api/links/:code - Get a single link
router.get('/:code', getLinkByCode);

// DELETE /api/links/:code - Delete a link
router.delete('/:code', deleteLink);

export default router;