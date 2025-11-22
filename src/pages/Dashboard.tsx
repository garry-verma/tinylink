import React, { useState, useEffect } from 'react';
import { Search, Plus, BarChart3, ChevronDown, ChevronUp } from 'lucide-react';
import AddLinkForm from '../components/AddLinkForm';
import LinkTable from '../components/LinkTable';
import { getAllLinks } from '../services/api';
import toast from 'react-hot-toast';

interface Link {
  _id: string;
  code: string;
  target: string;
  clicks: number;
  lastClicked: string | null;
  createdAt: string;
}

const Dashboard: React.FC = () => {
  const [links, setLinks] = useState<Link[]>([]);
  const [filteredLinks, setFilteredLinks] = useState<Link[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<'createdAt' | 'clicks'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(true);

  // --- Data Fetching ---
  const fetchLinks = async () => {
    try {
      setLoading(true);
      const data = await getAllLinks();
      setLinks(data);
      setFilteredLinks(data);
    } catch (error) {
      toast.error('Failed to fetch links');
      console.error('Error fetching links:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, []);

  // --- Filtering and Sorting Logic ---
  useEffect(() => {
    let filtered = links.filter(link =>
      link.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      link.target.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Sort links
    filtered.sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      if (sortField === 'clicks') {
        aValue = a.clicks;
        bValue = b.clicks;
      } else {
        aValue = a.createdAt;
        bValue = b.createdAt;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
      } else {
        return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
      }
    });

    setFilteredLinks(filtered);
  }, [links, searchTerm, sortField, sortOrder]);

  // --- Handlers ---
  const handleLinkCreated = (newLink: Link) => {
    // Add the new link to the start of the list
    setLinks(prev => [newLink, ...prev]);
    setShowAddForm(false);
    toast.success('Link created successfully!');
  };

  const handleLinkDeleted = (deletedCode: string) => {
    setLinks(prev => prev.filter(link => link.code !== deletedCode));
    toast.success('Link deleted successfully!');
  };
  
  const toggleSortOrder = () => {
    setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
  };

  // --- Rendering ---
  return (
    <div className="p-4 sm:p-6 lg:p-0 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <header className="text-center space-y-2">
        <div className="flex items-center justify-center space-x-3">
          <BarChart3 className="h-8 w-8 sm:h-10 sm:w-10 text-blue-600" />
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">TinyLink Dashboard</h1>
        </div>
        <p className="text-base sm:text-xl text-gray-600">
          Manage your shortened links and track their performance
        </p>
      </header>

      {/* Controls */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-4 sm:p-6">
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          
          {/* Search Bar (Full width on mobile, constrained on desktop) */}
          <div className="relative w-full lg:flex-1 lg:max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search links by code or target..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out text-sm"
            />
          </div>

          {/* Sort & Add Link Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            
            {/* Sort Field Select */}
            <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700 hidden sm:block">Sort by:</span>
                <select
                value={sortField}
                onChange={(e) => setSortField(e.target.value as 'createdAt' | 'clicks')}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-sm"
                >
                <option value="createdAt">Created Date</option>
                <option value="clicks">Click Count</option>
                </select>
                
                {/* Sort Order Toggle Button */}
                <button
                    onClick={toggleSortOrder}
                    className="p-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition"
                    aria-label={`Sort order: ${sortOrder === 'desc' ? 'Descending' : 'Ascending'}`}
                >
                    {sortOrder === 'desc' ? (
                        <ChevronDown className="h-5 w-5" />
                    ) : (
                        <ChevronUp className="h-5 w-5" />
                    )}
                </button>
            </div>

            {/* Add Link Button */}
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="w-full sm:w-auto bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center space-x-2 font-medium text-sm shadow-md"
            >
              <Plus className="h-5 w-5" />
              <span>{showAddForm ? 'Cancel Add' : 'Add New Link'}</span>
            </button>
          </div>
        </div>

        {/* Add Link Form */}
        {showAddForm && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <AddLinkForm 
              onLinkCreated={handleLinkCreated}
              onCancel={() => setShowAddForm(false)}
            />
          </div>
        )}
      </div>



      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Links Stat */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 transition duration-300 hover:shadow-xl">
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-600">{links.length}</div>
            <div className="text-lg text-gray-600 mt-1">Total Links</div>
          </div>
        </div>

        {/* Total Clicks Stat */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 transition duration-300 hover:shadow-xl">
          <div className="text-center">
            <div className="text-4xl font-bold text-green-600">
              {links.reduce((sum, link) => sum + link.clicks, 0)}
            </div>
            <div className="text-lg text-gray-600 mt-1">Total Clicks</div>
          </div>
        </div>

        {/* Avg Clicks Stat */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 transition duration-300 hover:shadow-xl">
          <div className="text-center">
            <div className="text-4xl font-bold text-purple-600">
              {links.length > 0 ? Math.round(links.reduce((sum, link) => sum + link.clicks, 0) / links.length) : 0}
            </div>
            <div className="text-lg text-gray-600 mt-1">Avg Clicks per Link</div>
          </div>
        </div>
      </div>

      

      {/* Links Table */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100">
        <h2 className="text-2xl font-semibold text-gray-800 p-6 border-b">Link List ({filteredLinks.length})</h2>
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading links...</p>
          </div>
        ) : filteredLinks.length === 0 && searchTerm !== '' ? (
            <div className="text-center py-12 text-gray-500">
                <p className="text-xl font-medium">No links match your search criteria.</p>
                <p className="mt-2">Try adjusting your search or sort options.</p>
            </div>
        ) : filteredLinks.length === 0 && searchTerm === '' ? (
            <div className="text-center py-12 text-gray-500">
                <p className="text-xl font-medium">You don't have any links yet!</p>
                <p className="mt-2">Click "Add New Link" to get started.</p>
            </div>
        ) : (
          <div className="overflow-x-auto">
            {/* The LinkTable component is assumed to handle its own internal responsiveness, but the parent div ensures horizontal scrolling if necessary on very small screens. */}
            <LinkTable 
              links={filteredLinks} 
              onLinkDeleted={handleLinkDeleted}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;