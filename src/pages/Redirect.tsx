import React, { useState, useEffect } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import { ExternalLink, ArrowLeft, AlertCircle, Loader } from 'lucide-react';
import { getLinkByCode } from '../services/api';

interface Link {
  _id: string;
  code: string;
  target: string;
  clicks: number;
  lastClicked: string | null;
  createdAt: string;
}

const Redirect: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const [link, setLink] = useState<Link | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(3);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    const fetchLinkAndRedirect = async () => {
      if (!code) {
        setError('Invalid link code');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        // Fetch link details
        const data = await getLinkByCode(code);
        setLink(data);
        
        // Start countdown and redirect
        setRedirecting(true);
        
        const countdownInterval = setInterval(() => {
          setCountdown(prev => {
            if (prev <= 1) {
              clearInterval(countdownInterval);
              // Redirect to target URL
              window.location.href = data.target;
              return 0;
            }
            return prev - 1;
          });
        }, 1000);

        return () => clearInterval(countdownInterval);
        
      } catch (err: any) {
        if (err.response?.status === 404) {
          setError('Link not found');
        } else {
          setError('Failed to load link');
        }
        console.error('Error fetching link:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLinkAndRedirect();
  }, [code]);

  const handleManualRedirect = () => {
    if (link) {
      window.location.href = link.target;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader className="h-12 w-12 text-blue-600 animate-spin mx-auto" />
          <h2 className="text-2xl font-bold text-gray-900">Loading link...</h2>
          <p className="text-gray-600">Please wait while we fetch your link</p>
        </div>
      </div>
    );
  }

  if (error || !link) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-6 max-w-md mx-auto">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto" />
          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-gray-900">Link Not Found</h2>
            <p className="text-gray-600">
              {error || 'The short link you\'re looking for doesn\'t exist or has been removed.'}
            </p>
          </div>
          <div className="space-y-4">
            <RouterLink
              to="/"
              className="inline-flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>Go to Dashboard</span>
            </RouterLink>
            <div className="text-sm text-gray-500">
              Code: <span className="font-mono">{code}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-8 max-w-lg mx-auto">
        {/* Redirect Animation */}
        <div className="relative">
          <div className="w-24 h-24 mx-auto bg-blue-100 rounded-full flex items-center justify-center">
            <ExternalLink className="h-12 w-12 text-blue-600" />
          </div>
          {redirecting && (
            <div className="absolute inset-0 w-24 h-24 mx-auto border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          )}
        </div>

        {/* Content */}
        <div className="space-y-4">
          <h1 className="text-3xl font-bold text-gray-900">Redirecting...</h1>
          <p className="text-gray-600">
            You will be redirected to your destination in{' '}
            <span className="font-bold text-blue-600 text-xl">{countdown}</span> seconds
          </p>
        </div>

        {/* Link Details */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-4">
          <div className="space-y-2">
            <div className="text-sm text-gray-500">Short Link</div>
            <div className="font-mono text-blue-600 bg-blue-50 px-3 py-2 rounded">
              {window.location.origin}/{link.code}
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="text-sm text-gray-500">Destination</div>
            <div className="text-gray-900 break-all bg-gray-50 px-3 py-2 rounded">
              {link.target}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="text-center">
              <div className="font-bold text-green-600 text-lg">{link.clicks}</div>
              <div className="text-gray-500">Total Clicks</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-purple-600 text-lg">
                {Math.floor((Date.now() - new Date(link.createdAt).getTime()) / (1000 * 60 * 60 * 24))}
              </div>
              <div className="text-gray-500">Days Active</div>
            </div>
          </div>
        </div>

        {/* Manual Actions */}
        <div className="space-y-4">
          <button
            onClick={handleManualRedirect}
            className="w-full bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
          >
            <ExternalLink className="h-5 w-5" />
            <span>Continue to Destination</span>
          </button>
          
          <div className="flex items-center justify-center space-x-4 text-sm">
            <RouterLink
              to="/"
              className="text-gray-600 hover:text-gray-900 transition-colors flex items-center space-x-1"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Dashboard</span>
            </RouterLink>
            
            <span className="text-gray-300">•</span>
            
            <RouterLink
              to={`/code/${link.code}`}
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              View Stats
            </RouterLink>
          </div>
        </div>

        {/* Safety Notice */}
        <div className="text-xs text-gray-500 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 text-yellow-600" />
            <span>Always verify the destination before clicking unknown links</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Redirect;