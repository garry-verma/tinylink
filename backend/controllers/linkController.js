import Link from '../models/Link.js';
import { isValidUrl, generateRandomCode } from '../utils/validateUrl.js';

// Create a new link
export const createLink = async (req, res) => {
  try {
    const { code, target } = req.body;

    // Validate target URL
    if (!target || !isValidUrl(target)) {
      return res.status(400).json({ 
        error: 'Target must be a valid URL with http:// or https:// protocol' 
      });
    }

    let linkCode = code;

    // Generate random code if not provided
    if (!linkCode) {
      let attempts = 0;
      const maxAttempts = 5;

      while (attempts < maxAttempts) {
        linkCode = generateRandomCode(6);
        const existingLink = await Link.findOne({ code: linkCode });
        
        if (!existingLink) {
          break;
        }
        
        attempts++;
      }

      if (attempts === maxAttempts) {
        return res.status(500).json({ 
          error: 'Unable to generate unique code. Please try again.' 
        });
      }
    } else {
      // Validate provided code format
      if (!/^[A-Za-z0-9]{6,8}$/.test(linkCode)) {
        return res.status(400).json({ 
          error: 'Code must be 6-8 characters long and contain only letters and numbers' 
        });
      }

      // Check if code already exists
      const existingLink = await Link.findOne({ code: linkCode });
      if (existingLink) {
        return res.status(409).json({ error: 'Code already exists' });
      }
    }

    // Create new link
    const link = new Link({
      code: linkCode,
      target,
      clicks: 0,
      lastClicked: null,
      createdAt: new Date()
    });

    await link.save();
    res.status(201).json(link);

  } catch (error) {
    console.error('Create link error:', error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(409).json({ error: 'Code already exists' });
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const message = Object.values(error.errors)[0].message;
      return res.status(400).json({ error: message });
    }
    
    res.status(500).json({ error: 'Server error' });
  }
};

// Get all links
export const getAllLinks = async (req, res) => {
  try {
    const links = await Link.find({}).sort({ createdAt: -1 });
    res.status(200).json(links);
  } catch (error) {
    console.error('Get all links error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get a single link by code
export const getLinkByCode = async (req, res) => {
  try {
    const { code } = req.params;
    
    // Validate code format
    if (!/^[A-Za-z0-9]{6,8}$/.test(code)) {
      return res.status(404).json({ error: 'Link not found' });
    }

    const link = await Link.findOne({ code });
    
    if (!link) {
      return res.status(404).json({ error: 'Link not found' });
    }
    
    res.status(200).json(link);
  } catch (error) {
    console.error('Get link error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Delete a link
export const deleteLink = async (req, res) => {
  try {
    const { code } = req.params;
    
    // Validate code format
    if (!/^[A-Za-z0-9]{6,8}$/.test(code)) {
      return res.status(404).json({ error: 'Link not found' });
    }

    const link = await Link.findOneAndDelete({ code });
    
    if (!link) {
      return res.status(404).json({ error: 'Link not found' });
    }
    
    res.status(204).send();
  } catch (error) {
    console.error('Delete link error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};