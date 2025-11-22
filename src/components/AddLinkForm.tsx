import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { createLink } from '../services/api';
import toast from 'react-hot-toast';

interface AddLinkFormProps {
  onLinkCreated: (link: any) => void;
  onCancel: () => void;
}

const AddLinkForm: React.FC<AddLinkFormProps> = ({ onLinkCreated, onCancel }) => {
  const [target, setTarget] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!target.trim()) {
      toast.error('Target URL is required');
      return;
    }

    // Basic URL validation
    if (!target.startsWith('http://') && !target.startsWith('https://')) {
      toast.error('URL must start with http:// or https://');
      return;
    }

    try {
      setLoading(true);
      
      const payload: { target: string; code?: string } = { target: target.trim() };
      if (code.trim()) {
        payload.code = code.trim();
      }

      const newLink = await createLink(payload);
      onLinkCreated(newLink);
      
      // Reset form
      setTarget('');
      setCode('');
      
    } catch (error: any) {
      if (error.response?.status === 409) {
        toast.error('Code already exists. Please choose a different code.');
      } else if (error.response?.status === 400) {
        toast.error(error.response.data.error || 'Invalid input');
      } else {
        toast.error('Failed to create link');
      }
      console.error('Error creating link:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Create New Short Link</h3>
        <button
          onClick={onCancel}
          className="text-gray-500 hover:text-gray-700 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="target" className="block text-sm font-medium text-gray-700 mb-1">
            Target URL *
          </label>
          <input
            type="url"
            id="target"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="https://example.com"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={loading}
            required
          />
        </div>

        <div>
          <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-1">
            Custom Code (optional)
          </label>
          <input
            type="text"
            id="code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="abc123 (6-8 characters, letters and numbers only)"
            pattern="^[A-Za-z0-9]{6,8}$"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={loading}
          />
          <p className="mt-1 text-xs text-gray-500">
            Leave empty to generate a random code
          </p>
        </div>

        <div className="flex items-center space-x-3 pt-2">
          <button
            type="submit"
            disabled={loading || !target.trim()}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Creating...</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                <span>Create Link</span>
              </>
            )}
          </button>
          
          <button
            type="button"
            onClick={onCancel}
            className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddLinkForm;