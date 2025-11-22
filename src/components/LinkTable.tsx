import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { ExternalLink, Trash2, Copy, BarChart3 } from 'lucide-react';
import { deleteLink } from '../services/api';
import toast from 'react-hot-toast';

interface Link {
  _id: string;
  code: string;
  target: string;
  clicks: number;
  lastClicked: string | null;
  createdAt: string;
}

interface LinkTableProps {
  links: Link[];
  onLinkDeleted: (code: string) => void;
}

const LinkTable: React.FC<LinkTableProps> = ({ links, onLinkDeleted }) => {
  const handleDelete = async (code: string) => {
    if (!window.confirm('Are you sure you want to delete this link? This action cannot be undone.')) {
      return;
    }

    try {
      await deleteLink(code);
      onLinkDeleted(code);
    } catch (error: any) {
      if (error.response?.status === 404) {
        toast.error('Link not found');
      } else {
        toast.error('Failed to delete link');
      }
      console.error('Error deleting link:', error);
    }
  };

  const handleCopyShortUrl = async (code: string) => {
    const shortUrl = `${import.meta.env.VITE_BASE_URL || window.location.origin}/${code}`;
    
    try {
      await navigator.clipboard.writeText(shortUrl);
      toast.success('Short URL copied to clipboard!');
    } catch (err) {
      toast.error('Failed to copy URL');
    }
  };

  const truncateUrl = (url: string, maxLength: number = 50) => {
    return url.length > maxLength ? url.substring(0, maxLength) + '...' : url;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getRelativeTime = (dateString: string | null) => {
    if (!dateString) return 'Never';
    
    const now = new Date();
    const date = new Date(dateString);
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    
    return formatDate(dateString);
  };

  if (links.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
        <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No links yet</h3>
        <p className="text-gray-600">Create your first short link to get started!</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Your Links</h3>
      </div>
      
      {/* Desktop Table */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Short Code
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Target URL
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Clicks
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Last Clicked
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Created
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {links.map((link) => (
              <tr key={link._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <RouterLink
                    to={`/code/${link.code}`}
                    className="text-blue-600 hover:text-blue-800 font-mono font-medium"
                  >
                    /{link.code}
                  </RouterLink>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-gray-900 truncate max-w-xs" title={link.target}>
                      {truncateUrl(link.target)}
                    </span>
                    <a
                      href={link.target}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-gray-600"
                      title="Open target URL"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    {link.clicks}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {getRelativeTime(link.lastClicked)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDate(link.createdAt)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleCopyShortUrl(link.code)}
                      className="text-blue-600 hover:text-blue-700 p-1"
                      title="Copy short URL"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <RouterLink
                      to={`/code/${link.code}`}
                      className="text-green-600 hover:text-green-700 p-1"
                      title="View stats"
                    >
                      <BarChart3 className="h-4 w-4" />
                    </RouterLink>
                    <button
                      onClick={() => handleDelete(link.code)}
                      className="text-red-600 hover:text-red-700 p-1"
                      title="Delete link"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden divide-y divide-gray-200">
        {links.map((link) => (
          <div key={link._id} className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <RouterLink
                to={`/code/${link.code}`}
                className="text-blue-600 hover:text-blue-800 font-mono font-medium text-lg"
              >
                /{link.code}
              </RouterLink>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                {link.clicks} clicks
              </span>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <span className="text-gray-900 truncate" title={link.target}>
                  {truncateUrl(link.target, 40)}
                </span>
                <a
                  href={link.target}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-gray-600"
                  title="Open target URL"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
              
              <div className="text-sm text-gray-500">
                <div>Last clicked: {getRelativeTime(link.lastClicked)}</div>
                <div>Created: {formatDate(link.createdAt)}</div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 pt-2">
              <button
                onClick={() => handleCopyShortUrl(link.code)}
                className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 text-sm"
              >
                <Copy className="h-4 w-4" />
                <span>Copy</span>
              </button>
              
              <RouterLink
                to={`/code/${link.code}`}
                className="flex items-center space-x-1 text-green-600 hover:text-green-700 text-sm"
              >
                <BarChart3 className="h-4 w-4" />
                <span>Stats</span>
              </RouterLink>
              
              <button
                onClick={() => handleDelete(link.code)}
                className="flex items-center space-x-1 text-red-600 hover:text-red-700 text-sm"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LinkTable;