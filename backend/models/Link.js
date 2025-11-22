import mongoose from 'mongoose';

const linkSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    validate: {
      validator: function(v) {
        return /^[A-Za-z0-9]{6,8}$/.test(v);
      },
      message: 'Code must be 6-8 characters long and contain only letters and numbers'
    }
  },
  target: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        try {
          new URL(v);
          return v.startsWith('http://') || v.startsWith('https://');
        } catch {
          return false;
        }
      },
      message: 'Target must be a valid URL with http:// or https:// protocol'
    }
  },
  clicks: {
    type: Number,
    default: 0,
    min: 0
  },
  lastClicked: {
    type: Date,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create indexes for performance
// linkSchema.index({ code: 1 }, { unique: true });
linkSchema.index({ createdAt: -1 });
linkSchema.index({ clicks: -1 });

export default mongoose.model('Link', linkSchema);