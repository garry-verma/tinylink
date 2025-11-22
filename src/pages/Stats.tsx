import React, { useState, useEffect } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Copy, Calendar, MousePointer, BarChart3 } from 'lucide-react';
import { getLinkByCode } from '../services/api';
import toast from 'react-hot-toast';

interface Link {
  _id: string;
  code: string;
  target: string;
  clicks: number;
  lastClicked: string | null;
  createdAt: string;
}

const Stats: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const [link, setLink] = useState<Link | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLink = async () => {
      if (!code) return;
      
      try {
        setLoading(true);
        setError(null);
        const data = await getLinkByCode(code);
        setLink(data);
      } catch (err: any) {
        if (err.response?.status === 404) {
          setError('Link not found');
        } else {
          setError('Failed to fetch link details');
        }
        console.error('Error fetching link:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLink();
  }, [code]);

  const handleCopyShortUrl = async () => {
    if (!link) return;
    
    const shortUrl = `${import.meta.env.VITE_BASE_URL || window.location.origin}/${link.code}`;
    
    try {
      await navigator.clipboard.writeText(shortUrl);
      toast.success('Short URL copied to clipboard!');
    } catch (err) {
      toast.error('Failed to copy URL');
    }
  };

  const handleCopyLongUrl = async () => {
    if (!link) return;
    
    try {
      await navigator.clipboard.writeText(link.target);
      toast.success('Target URL copied to clipboard!');
    } catch (err) {
      toast.error('Failed to copy URL');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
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
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    
    return formatDate(dateString);
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading link details...</p>
      </div>
    );
  }

  if (error || !link) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 text-6xl mb-4">404</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Link Not Found</h2>
        <p className="text-gray-600 mb-8">{error || 'The requested link does not exist.'}</p>
        <RouterLink
          to="/"
          className="inline-flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Back to Dashboard</span>
        </RouterLink>
      </div>
    );
  }

  const shortUrl = `${import.meta.env.VITE_BASE_URL}/${link.code}`;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <RouterLink
          to="/"
          className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Back to Dashboard</span>
        </RouterLink>
        
        <div className="flex items-center space-x-3">
          <BarChart3 className="h-8 w-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">Link Statistics</h1>
        </div>
      </div>

      {/* Main Stats Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">/{link.code}</h2>
            <div className="text-blue-100 text-lg">Short Link Statistics</div>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {/* URL Information */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Short URL
              </label>
              <div className="flex items-center space-x-3">
                <div className="flex-1 p-3 bg-gray-50 border border-gray-200 rounded-lg font-mono text-blue-600">
                  {shortUrl}
                </div>
                <button
                  onClick={handleCopyShortUrl}
                  className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  title="Copy short URL"
                >
                  <Copy className="h-5 w-5" />
                </button>
                <a
                  href={shortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  title="Open short URL"
                >
                  <ExternalLink className="h-5 w-5" />
                </a>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target URL
              </label>
              <div className="flex items-center space-x-3">
                <div className="flex-1 p-3 bg-gray-50 border border-gray-200 rounded-lg font-mono text-gray-600 truncate">
                  {link.target}
                </div>
                <button
                  onClick={handleCopyLongUrl}
                  className="p-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                  title="Copy target URL"
                >
                  <Copy className="h-5 w-5" />
                </button>
                <a
                  href={link.target}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  title="Open target URL"
                >
                  <ExternalLink className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>

          {/* Statistics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-blue-50 rounded-lg p-6 text-center">
              <MousePointer className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <div className="text-3xl font-bold text-blue-600">{link.clicks}</div>
              <div className="text-blue-800 font-medium">Total Clicks</div>
            </div>

            <div className="bg-green-50 rounded-lg p-6 text-center">
              <Calendar className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <div className="text-lg font-bold text-green-600">
                {formatDate(link.createdAt).split(',')[0]}
              </div>
              <div className="text-green-800 font-medium">Created</div>
            </div>

            <div className="bg-purple-50 rounded-lg p-6 text-center">
              <BarChart3 className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <div className="text-lg font-bold text-purple-600">
                {getRelativeTime(link.lastClicked)}
              </div>
              <div className="text-purple-800 font-medium">Last Clicked</div>
            </div>

            <div className="bg-orange-50 rounded-lg p-6 text-center">
              <Calendar className="h-8 w-8 text-orange-600 mx-auto mb-2" />
              <div className="text-lg font-bold text-orange-600">
                {Math.floor((Date.now() - new Date(link.createdAt).getTime()) / (1000 * 60 * 60 * 24))}
              </div>
              <div className="text-orange-800 font-medium">Days Active</div>
            </div>
          </div>

          {/* Detailed Information */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Information</h3>
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <dt className="text-sm font-medium text-gray-500">Created</dt>
                <dd className="mt-1 text-gray-900">{formatDate(link.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Last Clicked</dt>
                <dd className="mt-1 text-gray-900">
                  {link.lastClicked ? formatDate(link.lastClicked) : 'Never'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Link Code</dt>
                <dd className="mt-1 text-gray-900 font-mono">{link.code}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Status</dt>
                <dd className="mt-1">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Active
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Stats;