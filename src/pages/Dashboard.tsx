import React, { useState, useEffect } from 'react';
import { Search, Plus, BarChart3 } from 'lucide-react';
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
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredLinks(filtered);
  }, [links, searchTerm, sortField, sortOrder]);

  const handleLinkCreated = (newLink: Link) => {
    setLinks(prev => [newLink, ...prev]);
    setShowAddForm(false);
    toast.success('Link created successfully!');
  };

  const handleLinkDeleted = (deletedCode: string) => {
    setLinks(prev => prev.filter(link => link.code !== deletedCode));
    toast.success('Link deleted successfully!');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-3">
          <BarChart3 className="h-12 w-12 text-blue-600" />
          <h1 className="text-4xl font-bold text-gray-900">TinyLink Dashboard</h1>
        </div>
        <p className="text-xl text-gray-600">
          Manage your shortened links and track their performance
        </p>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search links..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Sort Controls */}
          <div className="flex items-center space-x-4">
            <select
              value={sortField}
              onChange={(e) => setSortField(e.target.value as 'createdAt' | 'clicks')}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="createdAt">Created Date</option>
              <option value="clicks">Click Count</option>
            </select>
            
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>

            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <Plus className="h-5 w-5" />
              <span>Add Link</span>
            </button>
          </div>
        </div>

        {/* Add Link Form */}
        {showAddForm && (
          <div className="mt-6 border-t pt-6">
            <AddLinkForm 
              onLinkCreated={handleLinkCreated}
              onCancel={() => setShowAddForm(false)}
            />
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">{links.length}</div>
            <div className="text-gray-600">Total Links</div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">
              {links.reduce((sum, link) => sum + link.clicks, 0)}
            </div>
            <div className="text-gray-600">Total Clicks</div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600">
              {links.length > 0 ? Math.round(links.reduce((sum, link) => sum + link.clicks, 0) / links.length) : 0}
            </div>
            <div className="text-gray-600">Avg Clicks</div>
          </div>
        </div>
      </div>

      {/* Links Table */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading links...</p>
        </div>
      ) : (
        <LinkTable 
          links={filteredLinks} 
          onLinkDeleted={handleLinkDeleted}
        />
      )}
    </div>
  );
};

export default Dashboard;