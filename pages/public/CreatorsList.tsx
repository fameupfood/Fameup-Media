
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PublicLayout from '../../components/PublicLayout';
import SEO from '../../components/SEO';
import { db } from '../../services/database';
import { User } from '../../types';
import VerificationBadge from '../../components/VerificationBadge';
import PartnerBadge from '../../components/PartnerBadge';
import { MapPin, Instagram, Users, Search, Filter } from 'lucide-react';
import { openInstagram } from '../../utils/social';

export default function CreatorsList() {
  const [creators, setCreators] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    const unsub = db.subscribeToVerifiedCreators((data) => {
      setCreators(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  // Filtering
  const filteredCreators = creators.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || 
                          c.username?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category ? c.niche === category : true;
    return matchesSearch && matchesCategory;
  });

  const categories = Array.from(new Set(creators.map(c => c.niche).filter(Boolean)));

  // Schema.org JSON-LD for ItemList
  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": filteredCreators.map((creator, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "url": `https://fameupmedia.com/creator/${creator.instagram}`,
      "name": creator.name,
      "image": creator.profileImage || "https://fameupmedia.com/favicon.svg"
    }))
  };

  return (
    <PublicLayout>
      <SEO 
        title="Top Influencers & Creators in India | FameUpMedia"
        description="Explore top Instagram, YouTube and Facebook influencers on FameUpMedia. Find verified creators for brand collaborations across India."
        canonical="https://fameupmedia.com/creators"
        schema={schema}
        image="https://fameupmedia.com/favicon.svg"
      />

      <div className="bg-gray-50 min-h-screen pb-20">
        {/* Hero Section */}
        <div className="bg-indigo-900 text-white py-16 px-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
            <div className="absolute -bottom-8 left-0 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
            
            <div className="max-w-7xl mx-auto text-center relative z-10">
                <h1 className="text-4xl md:text-6xl font-extrabold mb-4 tracking-tight">
                    Top Influencers <span className="text-indigo-300">&</span> Creators
                </h1>
                <p className="text-lg md:text-xl text-indigo-100 max-w-2xl mx-auto">
                    Connect with India's most authentic voices. Verified, professional, and ready to collaborate.
                </p>
            </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
            {/* Search & Filter Bar */}
            <div className="bg-white p-4 rounded-xl shadow-lg border border-gray-100 flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5"/>
                    <input 
                        type="text" 
                        placeholder="Find creators by name or username..." 
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
                <div className="relative w-full md:w-64">
                    <Filter className="absolute left-3 top-3 text-gray-400 w-5 h-5"/>
                    <select 
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white appearance-none cursor-pointer"
                        value={category}
                        onChange={e => setCategory(e.target.value)}
                    >
                        <option value="">All Categories</option>
                        {categories.map(cat => <option key={cat} value={cat as string}>{cat}</option>)}
                    </select>
                </div>
            </div>

            {/* Content Area */}
            <div className="mt-12">
                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[1,2,3,4,5,6,7,8].map(i => (
                            <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 animate-pulse h-80">
                                <div className="h-32 bg-gray-200 rounded-xl mb-4"></div>
                                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                                <div className="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
                            </div>
                        ))}
                    </div>
                ) : filteredCreators.length === 0 ? (
                    <div className="text-center py-24">
                        <div className="inline-block p-4 rounded-full bg-gray-100 mb-4"><Search className="w-8 h-8 text-gray-400"/></div>
                        <h3 className="text-xl font-bold text-gray-800">No creators found</h3>
                        <p className="text-gray-500 mt-2">Try adjusting your search filters.</p>
                        <button onClick={() => {setSearch(''); setCategory('');}} className="mt-4 text-indigo-600 font-bold hover:underline">Clear Filters</button>
                    </div>
                ) : (
                    <>
                        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                            Featured Creators <span className="ml-2 text-sm font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded-full">{filteredCreators.length}</span>
                        </h2>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {filteredCreators.map(creator => (
                                <Link 
                                    to={`/creator/${creator.instagram}`} 
                                    key={creator.id} 
                                    className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full transform hover:-translate-y-1"
                                >
                                    {/* Cover / Header Color */}
                                    <div className="h-24 bg-gradient-to-r from-gray-900 to-gray-800 relative">
                                        {creator.coverImage && <img src={creator.coverImage} alt="Cover" className="w-full h-full object-cover opacity-50" />}
                                    </div>
                                    
                                    <div className="px-5 pb-5 flex-1 flex flex-col -mt-12 relative">
                                        {/* Profile Pic */}
                                        <div className="w-20 h-20 rounded-full border-4 border-white bg-white shadow-md overflow-hidden">
                                            {creator.profileImage ? (
                                                <img src={creator.profileImage} alt={creator.name} loading="lazy" className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full bg-indigo-100 flex items-center justify-center text-2xl font-bold text-indigo-600">{creator.name.charAt(0)}</div>
                                            )}
                                        </div>

                                        <div className="mt-3">
                                            <h3 className="text-lg font-bold text-gray-900 truncate flex items-center gap-1 group-hover:text-indigo-600 transition-colors">
                                                {creator.name}
                                                {creator.isVerified && <VerificationBadge className="w-4 h-4 text-blue-500" />}
                                                {creator.partnerStatus === 'APPROVED' && <PartnerBadge className="w-4 h-4 text-yellow-500" />}
                                            </h3>
                                            <p className="text-sm text-gray-500 font-medium">@{creator.instagram}</p>
                                        </div>

                                        <div className="mt-4 space-y-2 mb-4">
                                            <div className="flex items-center text-xs font-bold text-gray-700 bg-gray-50 p-2 rounded-lg">
                                                <Users className="w-4 h-4 mr-2 text-indigo-500"/>
                                                {creator.followers ? (creator.followers > 1000 ? `${(creator.followers/1000).toFixed(1)}k` : creator.followers) : 'N/A'} Followers
                                            </div>
                                            <div className="flex items-center text-xs text-gray-500">
                                                <MapPin className="w-3 h-3 mr-2 text-red-400"/>
                                                {creator.city || 'India'}{creator.state ? `, ${creator.state}` : ''}
                                            </div>
                                        </div>

                                        <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                                            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">{creator.niche || 'Creator'}</span>
                                            <span className="text-indigo-600 text-xs font-bold flex items-center group-hover:underline">
                                                View Profile <Instagram className="w-3 h-3 ml-1"/>
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
      </div>
    </PublicLayout>
  );
}
