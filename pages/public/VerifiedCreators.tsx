
import React, { useEffect, useState } from 'react';
import PublicLayout from '../../components/PublicLayout';
import { db } from '../../services/database';
import { User, UserRole } from '../../types';
import VerificationBadge from '../../components/VerificationBadge';
import PartnerBadge from '../../components/PartnerBadge';
import { MapPin, Instagram, Users, Search, ExternalLink } from 'lucide-react';

export default function VerifiedCreators() {
  const [creators, setCreators] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterNiche, setFilterNiche] = useState('');

  useEffect(() => {
    // Use the specialized query which is cleaner and less likely to hit "Read All" permission issues
    const unsub = db.subscribeToVerifiedCreators((verifiedUsers) => {
      setCreators(verifiedUsers);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const filtered = creators.filter(c => {
      const matchName = c.name.toLowerCase().includes(search.toLowerCase());
      const matchNiche = filterNiche ? c.niche === filterNiche : true;
      return matchName && matchNiche;
  });

  const uniqueNiches = Array.from(new Set(creators.map(c => c.niche).filter(Boolean)));

  return (
    <PublicLayout>
      <div className="bg-gray-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl mb-4">Verified Creators</h1>
            <p className="text-xl text-gray-500">Trusted influencers verified by FameUpMedia</p>
          </div>

          {/* Filters */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
             <div className="relative w-full md:w-96">
                 <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5"/>
                 <input 
                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="Search creators..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                 />
             </div>
             <select 
                className="w-full md:w-auto border p-2 rounded-lg bg-white outline-none focus:ring-2 focus:ring-indigo-500"
                value={filterNiche}
                onChange={e => setFilterNiche(e.target.value)}
             >
                 <option value="">All Categories</option>
                 {uniqueNiches.map(n => <option key={n} value={n}>{n}</option>)}
             </select>
          </div>

          {loading ? (
             <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>
          ) : filtered.length === 0 ? (
             <div className="text-center py-20 text-gray-400">No verified creators found matching your criteria.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filtered.map(creator => (
                <div key={creator.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all group">
                  <div className="h-24 bg-gradient-to-r from-indigo-500 to-purple-600"></div>
                  <div className="px-6 pb-6 relative">
                      <div className="w-20 h-20 bg-white rounded-full border-4 border-white -mt-10 flex items-center justify-center text-3xl font-bold text-indigo-600 shadow-sm">
                          {creator.name.charAt(0)}
                      </div>
                      <div className="mt-3">
                          <h3 className="font-bold text-lg text-gray-900 flex items-center">
                              {creator.name}
                              <VerificationBadge className="w-4 h-4 ml-1" />
                              {creator.partnerStatus === 'APPROVED' && <PartnerBadge className="w-4 h-4 ml-1" />}
                          </h3>
                          <p className="text-sm text-gray-500">{creator.niche || 'General'} Creator</p>
                      </div>
                      
                      <div className="mt-4 space-y-2">
                          {creator.instagram && (
                              <div className="flex items-center text-sm text-gray-600">
                                  <Instagram className="w-4 h-4 mr-2 text-pink-600"/>
                                  @{creator.instagram}
                              </div>
                          )}
                          <div className="flex items-center text-sm text-gray-600">
                              <Users className="w-4 h-4 mr-2 text-indigo-600"/>
                              {creator.followers ? `${(creator.followers/1000).toFixed(1)}k Followers` : 'N/A'}
                          </div>
                          <div className="flex items-center text-sm text-gray-600">
                              <MapPin className="w-4 h-4 mr-2 text-red-500"/>
                              {creator.city || 'India'}
                          </div>
                      </div>

                      <div className="mt-6">
                          {creator.instagram ? (
                              <a 
                                href={`https://www.instagram.com/${creator.instagram}/`} 
                                target="_blank" 
                                rel="noreferrer"
                                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-2 rounded-lg text-sm flex items-center justify-center hover:opacity-90 transition-opacity"
                              >
                                  <Instagram className="w-4 h-4 mr-2"/> View Instagram
                              </a>
                          ) : (
                              <button className="w-full bg-gray-100 text-gray-500 font-bold py-2 rounded-lg text-sm cursor-not-allowed">
                                  Profile Hidden
                              </button>
                          )}
                      </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
