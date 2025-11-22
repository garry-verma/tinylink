import React from 'react';
import { Link as LinkIcon, Heart } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-gray-200 mt-12">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
          <div className="flex items-center space-x-3">
            <LinkIcon className="h-6 w-6 text-blue-600" />
            <span className="text-lg font-semibold text-gray-900">TinyLink</span>
          </div>
          
          <div className="flex items-center space-x-1 text-gray-600">
            <span>Made with</span>
            <Heart className="h-4 w-4 text-red-500 fill-current" />
            <span>for the web</span>
          </div>
          
          
        </div>
      </div>
    </footer>
  );
};

export default Footer;