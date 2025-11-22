import React, { useState, useEffect } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Copy, Calendar, MousePointer, BarChart3, Clock } from 'lucide-react';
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

  const getDaysActive = (dateString: string) => {
    const createdDate = new Date(dateString).getTime();
    const diffTime = Math.abs(Date.now() - createdDate);
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  };

  useEffect(() => {
    const fetchLink = async () => {
      if (!code) return;
      
      try {
        setLoading(true);
        setError(null);
        // Assuming getLinkByCode is implemented and returns the Link object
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
    
    // Fallback to window.location.origin if VITE_BASE_URL is not set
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
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short', // Changed to 'short' for better fit on small screens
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
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} min ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hrs ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    
    return formatDate(dateString).split(',')[0]; // Show just date for older links
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] p-4">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading link details...</p>
        </div>
      </div>
    );
  }

  if (error || !link) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] p-4">
        <div className="text-center py-12 bg-white rounded-xl shadow-lg p-8 max-w-md w-full">
          <div className="text-red-500 text-6xl mb-4">404</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Link Not Found</h2>
          <p className="text-gray-600 mb-8">{error || 'The requested link does not exist.'}</p>
          <RouterLink
            to="/"
            className="inline-flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-md"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Back to Dashboard</span>
          </RouterLink>
        </div>
      </div>
    );
  }

  const shortUrl = `${import.meta.env.VITE_BASE_URL || window.location.origin}/${link.code}`;

  return (
    <div className="p-4 sm:p-6 lg:p-0 max-w-5xl mx-auto space-y-8">
      
      {/* Header and Back Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
        <RouterLink
          to="/"
          className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-800 font-medium transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Back to Dashboard</span>
        </RouterLink>
        
        <div className="flex items-center space-x-3">
          <BarChart3 className="h-7 w-7 text-blue-600 sm:h-8 sm:w-8" />
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Link Statistics</h1>
        </div>
      </div>

      {/* Main Stats Card */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        
        {/* Card Header */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-700 text-white p-6 sm:p-8">
          <div className="text-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-1">/{link.code}</h2>
            <div className="text-blue-100 text-base sm:text-lg font-light">Short Link Details & Performance</div>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-10">
          
          {/* URL Information Section */}
          <div className="space-y-6">
            
            {/* Short URL Row */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Short URL
              </label>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
                <div 
                    className="flex-1 p-3 bg-gray-50 border border-gray-200 rounded-lg font-mono text-blue-600 truncate text-sm sm:text-base"
                    title={shortUrl}
                >
                  {shortUrl}
                </div>
                {/* Buttons are side-by-side on all screens */}
                <div className="flex space-x-3 w-full sm:w-auto">
                    <button
                        onClick={handleCopyShortUrl}
                        className="flex-1 sm:flex-none p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md flex justify-center items-center"
                        title="Copy short URL"
                    >
                        <Copy className="h-5 w-5" />
                        <span className="ml-2 sm:hidden">Copy</span>
                    </button>
                    <a
                        href={shortUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 sm:flex-none p-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-md flex justify-center items-center"
                        title="Open short URL"
                    >
                        <ExternalLink className="h-5 w-5" />
                        <span className="ml-2 sm:hidden">Visit</span>
                    </a>
                </div>
              </div>
            </div>

            {/* Target URL Row */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Target URL
              </label>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
                <div 
                    className="flex-1 p-3 bg-gray-50 border border-gray-200 rounded-lg font-mono text-gray-600 truncate text-sm sm:text-base"
                    title={link.target}
                >
                  {link.target}
                </div>
                <div className="flex space-x-3 w-full sm:w-auto">
                    <button
                        onClick={handleCopyLongUrl}
                        className="flex-1 sm:flex-none p-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors shadow-md flex justify-center items-center"
                        title="Copy target URL"
                    >
                        <Copy className="h-5 w-5" />
                        <span className="ml-2 sm:hidden">Copy</span>
                    </button>
                    <a
                        href={link.target}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 sm:flex-none p-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-md flex justify-center items-center"
                        title="Open target URL"
                    >
                        <ExternalLink className="h-5 w-5" />
                        <span className="ml-2 sm:hidden">Visit</span>
                    </a>
                </div>
              </div>
            </div>
          </div>

          {/* Statistics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            
            {/* Total Clicks */}
            <div className="bg-blue-50 rounded-xl p-4 sm:p-6 text-center border border-blue-100 hover:shadow-md transition duration-300">
              <MousePointer className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl sm:text-3xl font-bold text-blue-800">{link.clicks}</div>
              <div className="text-xs sm:text-sm text-blue-700 font-medium mt-1">Total Clicks</div>
            </div>

            {/* Days Active */}
            <div className="bg-orange-50 rounded-xl p-4 sm:p-6 text-center border border-orange-100 hover:shadow-md transition duration-300">
              <Clock className="h-6 w-6 sm:h-8 sm:w-8 text-orange-600 mx-auto mb-2" />
              <div className="text-2xl sm:text-3xl font-bold text-orange-800">
                {getDaysActive(link.createdAt)}
              </div>
              <div className="text-xs sm:text-sm text-orange-700 font-medium mt-1">Days Active</div>
            </div>

            {/* Last Clicked */}
            <div className="bg-purple-50 rounded-xl p-4 sm:p-6 text-center border border-purple-100 hover:shadow-md transition duration-300">
              <BarChart3 className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600 mx-auto mb-2" />
              <div className="text-sm sm:text-base font-bold text-purple-800">
                {getRelativeTime(link.lastClicked)}
              </div>
              <div className="text-xs sm:text-sm text-purple-700 font-medium mt-1">Last Clicked</div>
            </div>

            {/* Created Date */}
            <div className="bg-green-50 rounded-xl p-4 sm:p-6 text-center border border-green-100 hover:shadow-md transition duration-300">
              <Calendar className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 mx-auto mb-2" />
              <div className="text-sm sm:text-base font-bold text-green-800">
                {formatDate(link.createdAt).split(',')[0]}
              </div>
              <div className="text-xs sm:text-sm text-green-700 font-medium mt-1">Created Date</div>
            </div>
          </div>

          {/* Detailed Information */}
          <div className="border-t pt-6 sm:pt-8">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Detailed Information</h3>
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-y-6 sm:gap-x-12">
              
              <div className="p-3 bg-gray-50 rounded-lg">
                <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">Created Timestamp</dt>
                <dd className="mt-1 text-gray-900 font-medium text-sm">{formatDate(link.createdAt)}</dd>
              </div>
              
              <div className="p-3 bg-gray-50 rounded-lg">
                <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">Last Clicked Timestamp</dt>
                <dd className="mt-1 text-gray-900 font-medium text-sm">
                  {link.lastClicked ? formatDate(link.lastClicked) : 'Never'}
                </dd>
              </div>

              <div className="p-3 bg-gray-50 rounded-lg">
                <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">Link Code</dt>
                <dd className="mt-1 text-gray-900 font-mono font-medium text-sm">{link.code}</dd>
              </div>

              <div className="p-3 bg-gray-50 rounded-lg">
                <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">Status</dt>
                <dd className="mt-1">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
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