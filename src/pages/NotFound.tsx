import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { ArrowLeft, Frown } from 'lucide-react';

const NotFoundPage: React.FC = () => {
  return (
    // Main container, centered and responsive padding
    <div className="flex items-center justify-center min-h-screen p-4 bg-gray-50">
      
      {/* Content Card */}
      <div className="bg-white p-8 sm:p-12 rounded-xl shadow-2xl max-w-lg w-full text-center border border-gray-100 space-y-6">
        
        {/* Error Code and Icon */}
        <div className="flex flex-col items-center justify-center space-y-4">
          <Frown className="h-16 w-16 text-red-500 animate-pulse" />
          <h1 className="text-6xl sm:text-8xl font-extrabold text-red-600">404</h1>
        </div>

        {/* Message */}
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Oops! Page Not Found
        </h2>
        <p className="text-base text-gray-600">
          We couldn't find the page you were looking for. It might have been moved, deleted, or you might have mistyped the address.
        </p>

        {/* Action Button */}
        <div className="pt-4">
          <RouterLink
            to="/"
            className="inline-flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors duration-200 font-semibold shadow-lg hover:shadow-xl"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Go Back to Dashboard</span>
          </RouterLink>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;