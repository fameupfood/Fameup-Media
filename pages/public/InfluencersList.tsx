
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PublicLayout from '../../components/PublicLayout';
import SEO from '../../components/SEO';
import { db } from '../../services/database';
import { User } from '../../types';
import VerificationBadge from '../../components/VerificationBadge';
import PartnerBadge from '../../components/PartnerBadge';
import { MapPin, Search, Filter, Users } from 'lucide-react';

export default function InfluencersList() {
  const [influencers, setInfluencers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    const unsub = db.subscribeToPublicInfluencers((data) => {
      setInfluencers(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const filtered = influencers.filter(user => {
    const matchSearch = user.name.toLowerCase().includes(search.toLowerCase()) || 
                        user.username?.toLowerCase().includes(search.toLowerCase()) ||
                        user.city?.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category ? user.niche === category : true;
    return matchSearch && matchCategory;
  });

  const uniqueCategories = Array.from(new Set(influencers.map(u => u.niche).filter(Boolean)));

  return (
    <PublicLayout>
      <SEO 
        title="Top Influencers in India | Hire Verified Creators | FameUpMedia"
        description="Browse India's best verified influencers. Filter by niche, location, and connect directly for brand collaborations."
        canonical="https://fameupmedia.com/influencers"
      />

      <div className="bg-gray-50 min-h-screen pb-20">
        <div className="bg-gray-900 py-16 px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl font-extrabold text-white mb-4">Find Your Next Brand Ambassador</h1>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">Connect with verified influencers across India who are ready to amplify your brand.</p>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
            {/* Search Bar */}
            <div className="bg-white p-4 rounded-xl shadow-lg border border-gray-100 flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-3.5 text-gray-400 w-5 h-5"/>
                    <input 
                        className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                        placeholder="Search by name, username or city..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
                <div className="relative w-full md:w-64">
                    <Filter className="absolute left-3 top-3.5 text-gray-400 w-5 h-5"/>
                    <select 
                        className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white appearance-none"
                        value={category}
                        onChange={e => setCategory(e.target.value)}
                    >
                        <option value="">All Niches</option>
                        {uniqueCategories.map(cat => <option key={cat} value={cat as string}>{cat}</option>)}
                    </select>
                </div>
            </div>

            {/* List */}
            <div className="mt-12">
                {loading ? (
                    <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-dashed">
                        <p className="text-gray-500 text-lg">No influencers found matching your search.</p>
                        <button onClick={() => {setSearch(''); setCategory('');}} className="mt-4 text-indigo-600 font-bold hover:underline">Clear Filters</button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {filtered.map(user => (
                            <Link to={`/influencer/${user.username}`} key={user.id} className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-gray-100 flex flex-col h-full">
                                <div className="h-24 bg-gray-800 relative">
                                    {user.coverImage && <img src={user.coverImage} className="w-full h-full object-cover opacity-60" alt="" />}
                                </div>
                                <div className="px-5 pb-5 flex-1 flex flex-col -mt-10">
                                    <div className="relative">
                                        <div className="w-20 h-20 rounded-full border-4 border-white bg-gray-100 overflow-hidden shadow-md">
                                            {user.profileImage ? (
                                                <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-gray-400 bg-gray-200">{user.name.charAt(0)}</div>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <div className="mt-3">
                                        <h3 className="font-bold text-gray-900 text-lg flex items-center gap-1 group-hover:text-indigo-600 transition-colors">
                                            {user.name}
                                            {user.isVerified && <VerificationBadge className="w-4 h-4 text-blue-500" />}
                                        </h3>
                                        <p className="text-sm text-gray-500">@{user.username}</p>
                                    </div>

                                    <div className="mt-4 space-y-2 mb-4">
                                        <div className="flex items-center text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded w-fit">
                                            {user.niche || 'Influencer'}
                                        </div>
                                        <div className="flex items-center text-xs text-gray-500">
                                            <MapPin className="w-3 h-3 mr-1"/> {user.city || 'India'}
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
      </div>
    </PublicLayout>
  );
}
