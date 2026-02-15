
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db } from '../../services/database';
import { User } from '../../types';
import PublicLayout from '../../components/PublicLayout';
import SEO from '../../components/SEO';
import VerificationBadge from '../../components/VerificationBadge';
import PartnerBadge from '../../components/PartnerBadge';
import { Instagram, MapPin, Users, ShieldCheck, ArrowRight, Facebook, Youtube } from 'lucide-react';
import { openInstagram } from '../../utils/social';

export default function CreatorProfile() {
    const { username } = useParams<{ username: string }>();
    const [creator, setCreator] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (username) {
            db.getUserByInstagram(username).then(u => {
                setCreator(u);
                setLoading(false);
            });
        } else {
            setLoading(false);
        }
    }, [username]);

    if (loading) {
        return (
            <PublicLayout>
                <div className="min-h-screen flex justify-center items-center bg-gray-900">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500"></div>
                </div>
            </PublicLayout>
        );
    }

    if (!creator) {
        return (
            <PublicLayout>
                <SEO title="Creator Not Found | FameUpMedia" description="The requested creator profile does not exist." noindex={true} />
                <div className="min-h-screen flex flex-col justify-center items-center bg-gray-900 px-4 text-center">
                    <h1 className="text-3xl font-bold text-white mb-4">Creator Not Found</h1>
                    <p className="text-gray-400 mb-8 max-w-md">We couldn't find an influencer with the username <span className="font-mono font-bold text-yellow-500">@{username}</span>.</p>
                    <Link to="/verified-creators" className="bg-yellow-500 text-black px-6 py-3 rounded-full font-bold hover:bg-yellow-400 transition-colors">
                        Browse Verified Creators
                    </Link>
                </div>
            </PublicLayout>
        );
    }

    // SEO Data
    const pageTitle = `${creator.name} (@${creator.instagram}) | Influencer Profile on FameUpMedia`;
    const pageDesc = `View ${creator.name}'s verified influencer profile. Niche: ${creator.niche || 'Lifestyle'}. Followers: ${creator.followers || 'N/A'}. Connect for brand collaborations.`;

    const profileSchema = {
        "@context": "https://schema.org",
        "@type": "Person",
        "name": creator.name,
        "url": window.location.href,
        "image": creator.profileImage || `${window.location.origin}/favicon.svg`,
        "sameAs": [
            `https://instagram.com/${creator.instagram}`,
            creator.youtube || creator.youtubeLink,
            creator.facebook || creator.facebookLink,
            creator.twitterLink
        ].filter(Boolean),
        "jobTitle": "Social Media Influencer",
        "worksFor": {
            "@type": "Organization",
            "name": "FameUpMedia"
        }
    };

    return (
        <PublicLayout>
            <SEO 
                title={pageTitle} 
                description={pageDesc} 
                schema={profileSchema}
                image={creator.profileImage || `${window.location.origin}/favicon.svg`}
            />
            
            <div className="bg-gray-900 min-h-screen pb-12">
                <div className="max-w-4xl mx-auto bg-gray-900 shadow-2xl overflow-hidden min-h-screen">
                    
                    {/* Header Banner */}
                    <div className="h-64 relative bg-gray-800">
                        {creator.coverImage ? (
                            <img src={creator.coverImage} alt="Cover" className="w-full h-full object-cover opacity-80" />
                        ) : (
                            <div className="w-full h-full bg-gradient-to-r from-gray-800 to-black relative overflow-hidden">
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-30"></div>
                            </div>
                        )}
                    </div>
                    
                    <div className="px-4 sm:px-8 pb-8 relative -mt-20">
                        <div className="flex flex-col md:flex-row items-center md:items-end gap-6 text-center md:text-left">
                            {/* Profile Picture */}
                            <div className="w-40 h-40 rounded-full p-1 bg-gradient-to-tr from-yellow-400 to-yellow-600 shadow-2xl relative z-10">
                                <div className="w-full h-full rounded-full overflow-hidden bg-gray-800 flex items-center justify-center border-4 border-gray-900">
                                    {creator.profileImage ? (
                                        <img src={creator.profileImage} alt={creator.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-4xl font-bold text-yellow-500">{creator.name.charAt(0)}</span>
                                    )}
                                </div>
                            </div>

                            <div className="flex-1 pb-2">
                                <h1 className="text-3xl sm:text-4xl font-black text-white flex items-center justify-center md:justify-start gap-2 flex-wrap">
                                    {creator.name}
                                    {creator.isVerified && <VerificationBadge className="w-6 h-6 text-blue-400" />}
                                    {creator.partnerStatus === 'APPROVED' && <PartnerBadge className="w-6 h-6 text-yellow-500" />}
                                </h1>
                                <p className="text-yellow-500/80 font-mono font-medium text-lg mt-1">@{creator.instagram}</p>
                                
                                {/* Social Icons Row */}
                                <div className="flex items-center justify-center md:justify-start gap-3 mt-4">
                                    {creator.instagram && (
                                        <button onClick={() => openInstagram(creator.instagram)} className="p-2 rounded-full bg-gray-800 text-pink-500 hover:bg-gray-700 hover:text-pink-400 transition-colors border border-gray-700" title="Instagram">
                                            <Instagram className="w-5 h-5" />
                                        </button>
                                    )}
                                    {(creator.youtube || creator.youtubeLink) && (
                                        <a href={creator.youtube || creator.youtubeLink} target="_blank" rel="noreferrer" className="p-2 rounded-full bg-gray-800 text-red-500 hover:bg-gray-700 hover:text-red-400 transition-colors border border-gray-700" title="YouTube">
                                            <Youtube className="w-5 h-5" />
                                        </a>
                                    )}
                                    {(creator.facebook || creator.facebookLink) && (
                                        <a href={creator.facebook || creator.facebookLink} target="_blank" rel="noreferrer" className="p-2 rounded-full bg-gray-800 text-blue-500 hover:bg-gray-700 hover:text-blue-400 transition-colors border border-gray-700" title="Facebook">
                                            <Facebook className="w-5 h-5" />
                                        </a>
                                    )}
                                </div>
                            </div>

                            <div className="flex-shrink-0 mb-4 md:mb-2">
                                <button 
                                    onClick={() => openInstagram(creator.instagram)}
                                    className="px-8 py-3 bg-white text-black font-bold rounded-full hover:bg-gray-200 transition-transform hover:scale-105 shadow-lg"
                                >
                                    Contact
                                </button>
                            </div>
                        </div>

                        {/* Verification Banner */}
                        {creator.isVerified && (
                            <div className="mt-8 bg-gray-800/50 border border-gray-700 rounded-xl p-4 flex items-center justify-center md:justify-start backdrop-blur-sm">
                                <ShieldCheck className="w-5 h-5 text-green-400 mr-2" />
                                <span className="text-gray-300 text-sm font-medium">Verified Influencer by FameUpMedia</span>
                            </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
                            <div className="bg-gray-800 p-5 rounded-2xl border border-gray-700 text-center">
                                <p className="text-xs text-gray-400 uppercase font-bold tracking-widest mb-1">Audience</p>
                                <div className="text-2xl font-black text-white flex items-center justify-center">
                                    <Users className="w-5 h-5 mr-2 text-yellow-500"/>
                                    {creator.followers ? (creator.followers > 1000 ? `${(creator.followers/1000).toFixed(1)}K` : creator.followers) : 'N/A'}
                                </div>
                            </div>
                            <div className="bg-gray-800 p-5 rounded-2xl border border-gray-700 text-center">
                                <p className="text-xs text-gray-400 uppercase font-bold tracking-widest mb-1">Category</p>
                                <div className="text-xl font-bold text-white">
                                    {creator.niche || 'Lifestyle'}
                                </div>
                            </div>
                            <div className="bg-gray-800 p-5 rounded-2xl border border-gray-700 text-center">
                                <p className="text-xs text-gray-400 uppercase font-bold tracking-widest mb-1">Base</p>
                                <div className="flex flex-col items-center justify-center">
                                    <div className="text-xl font-bold text-white flex items-center">
                                        <MapPin className="w-4 h-4 mr-2 text-red-500"/>
                                        {creator.city || 'India'}
                                        {creator.state ? `, ${creator.state}` : ''}
                                    </div>
                                    {creator.address && <p className="text-xs text-gray-500 mt-1 max-w-[150px] truncate">{creator.address}</p>}
                                </div>
                            </div>
                        </div>

                        <div className="mt-10 border-t border-gray-800 pt-8">
                            <h3 className="font-bold text-white mb-4 uppercase tracking-wider text-sm">Content Expertise</h3>
                            <div className="flex flex-wrap gap-3">
                                {creator.contentTypes && creator.contentTypes.length > 0 ? (
                                    creator.contentTypes.map(tag => (
                                        <span key={tag} className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg text-sm font-semibold border border-gray-700">
                                            {tag}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-gray-500 italic text-sm">General Content</span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* CTA Section */}
                    <div className="mt-8 bg-gradient-to-b from-gray-900 to-black p-10 text-center border-t border-gray-800">
                        <h2 className="text-2xl font-bold text-white mb-3">Work with {creator.name}</h2>
                        <p className="text-gray-400 mb-8 max-w-lg mx-auto">Launch direct campaigns, track results, and handle payments securely through FameUpMedia.</p>
                        <div className="flex justify-center gap-4">
                            <Link to="/register" className="inline-flex items-center px-8 py-4 bg-yellow-500 text-black font-black rounded-lg hover:bg-yellow-400 transition-colors shadow-lg shadow-yellow-500/20">
                                HIRE NOW
                                <ArrowRight className="w-5 h-5 ml-2" />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
