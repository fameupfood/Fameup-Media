
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db } from '../../services/database';
import { User } from '../../types';
import PublicLayout from '../../components/PublicLayout';
import SEO from '../../components/SEO';
import VerificationBadge from '../../components/VerificationBadge';
import PartnerBadge from '../../components/PartnerBadge';
import { Instagram, MapPin, Users, ShieldCheck, ArrowRight, Facebook, Youtube, Share2, MessageSquare, Mail } from 'lucide-react';
import { openInstagram } from '../../utils/social';

export default function InfluencerProfile() {
    const { username } = useParams<{ username: string }>();
    const [influencer, setInfluencer] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (username) {
            db.getUserByUsername(username).then(u => {
                if (u && u.role === 'creator' && u.status === 'approved' && u.isPublicProfile) {
                    setInfluencer(u);
                } else {
                    setInfluencer(null);
                }
                setLoading(false);
            });
        } else {
            setLoading(false);
        }
    }, [username]);

    const copyLink = () => {
        navigator.clipboard.writeText(window.location.href);
        alert('Profile link copied to clipboard!');
    };

    if (loading) {
        return (
            <PublicLayout>
                <div className="min-h-screen flex justify-center items-center bg-gray-900">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold-500"></div>
                </div>
            </PublicLayout>
        );
    }

    if (!influencer) {
        return (
            <PublicLayout>
                <SEO title="Influencer Not Found | FameUpMedia" description="The requested influencer profile does not exist or is private." noindex={true} />
                <div className="min-h-screen flex flex-col justify-center items-center bg-gray-900 px-4 text-center">
                    <h1 className="text-3xl font-bold text-white mb-4">Influencer Not Found</h1>
                    <p className="text-gray-400 mb-8 max-w-md">The profile you are looking for might be private or removed.</p>
                    <Link to="/influencers" className="bg-gold-500 text-black px-6 py-3 rounded-full font-bold hover:bg-gold-400 transition-colors">
                        Browse All Influencers
                    </Link>
                </div>
            </PublicLayout>
        );
    }

    // SEO Data
    const pageTitle = `${influencer.name} | Influencer in ${influencer.city || 'India'} | FameUpMedia`;
    const pageDesc = `${influencer.name} is a ${influencer.niche || 'Lifestyle'} influencer from ${influencer.city || 'India'}, ${influencer.state || ''}. Connect and collaborate via FameUpMedia.`;

    const profileSchema = {
        "@context": "https://schema.org",
        "@type": "Person",
        "name": influencer.name,
        "url": window.location.href,
        "image": influencer.profileImage || `${window.location.origin}/favicon.svg`,
        "description": influencer.bio,
        "jobTitle": "Influencer",
        "address": {
            "@type": "PostalAddress",
            "addressLocality": influencer.city,
            "addressRegion": influencer.state,
            "addressCountry": "India"
        },
        "sameAs": [
            influencer.instagramLink || `https://instagram.com/${influencer.instagram}`,
            influencer.youtube || influencer.youtubeLink,
            influencer.facebook || influencer.facebookLink,
            influencer.twitterLink
        ].filter(Boolean)
    };

    return (
        <PublicLayout>
            <SEO 
                title={pageTitle} 
                description={pageDesc} 
                schema={profileSchema}
                image={influencer.profileImage || `${window.location.origin}/favicon.svg`}
            />
            
            <div className="bg-gray-900 min-h-screen pb-12 font-sans text-gray-100">
                <div className="max-w-5xl mx-auto bg-gray-800 shadow-2xl overflow-hidden min-h-screen rounded-b-2xl border-x border-b border-gray-700">
                    
                    {/* Header Banner */}
                    <div className="h-72 relative bg-gray-900">
                        {influencer.coverImage ? (
                            <img src={influencer.coverImage} alt="Cover" className="w-full h-full object-cover opacity-80" />
                        ) : (
                            <div className="w-full h-full bg-gradient-to-r from-gray-900 to-black relative overflow-hidden">
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
                                <div className="absolute inset-0 bg-gradient-to-t from-gray-800 to-transparent"></div>
                            </div>
                        )}
                    </div>
                    
                    <div className="px-4 sm:px-10 pb-10 relative -mt-24">
                        <div className="flex flex-col md:flex-row items-start gap-8">
                            
                            {/* Profile Picture */}
                            <div className="relative z-10">
                                <div className="w-48 h-48 rounded-full p-1 bg-gradient-to-tr from-gold-400 to-gold-600 shadow-2xl">
                                    <div className="w-full h-full rounded-full overflow-hidden bg-gray-900 flex items-center justify-center border-4 border-gray-800">
                                        {influencer.profileImage ? (
                                            <img src={influencer.profileImage} alt={influencer.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <span className="text-5xl font-bold text-gold-500">{influencer.name.charAt(0)}</span>
                                        )}
                                    </div>
                                </div>
                                {/* Verified Badge overlap if needed, or keep inline */}
                            </div>

                            <div className="flex-1 pt-24 md:pt-28 w-full">
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                    <div>
                                        <h1 className="text-3xl sm:text-4xl font-black text-white flex items-center gap-2">
                                            {influencer.name}
                                            {influencer.isVerified && <VerificationBadge className="w-6 h-6 text-blue-400" />}
                                            {influencer.partnerStatus === 'APPROVED' && <PartnerBadge className="w-6 h-6 text-gold-500" />}
                                        </h1>
                                        
                                        <div className="flex flex-wrap items-center gap-4 mt-2 text-gray-400 text-sm font-medium">
                                            <span className="flex items-center text-gold-400">
                                                <Users className="w-4 h-4 mr-1"/> 
                                                {influencer.niche || 'Creator'}
                                            </span>
                                            <span className="w-1 h-1 bg-gray-600 rounded-full"></span>
                                            <span className="flex items-center">
                                                <MapPin className="w-4 h-4 mr-1"/> 
                                                {influencer.city || 'India'}{influencer.state ? `, ${influencer.state}` : ''}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <button onClick={copyLink} className="p-3 bg-gray-700 hover:bg-gray-600 rounded-full text-white transition-colors" title="Share Profile">
                                            <Share2 className="w-5 h-5"/>
                                        </button>
                                        <Link to="/register" className="px-6 py-3 bg-gold-500 hover:bg-gold-600 text-black font-bold rounded-full transition-all shadow-lg flex items-center">
                                            Collaborate <ArrowRight className="w-4 h-4 ml-2"/>
                                        </Link>
                                    </div>
                                </div>

                                {influencer.bio && (
                                    <p className="mt-6 text-gray-300 leading-relaxed max-w-2xl border-l-4 border-gold-500 pl-4 italic">
                                        "{influencer.bio}"
                                    </p>
                                )}

                                {/* Social Links */}
                                <div className="flex flex-wrap gap-4 mt-8">
                                    {influencer.instagram && (
                                        <button 
                                            onClick={() => openInstagram(influencer.instagram)}
                                            className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-white font-medium transition-colors border border-gray-600"
                                        >
                                            <Instagram className="w-5 h-5 text-pink-500"/> Instagram
                                        </button>
                                    )}
                                    {(influencer.youtube || influencer.youtubeLink) && (
                                        <a 
                                            href={influencer.youtube || influencer.youtubeLink} 
                                            target="_blank" 
                                            rel="noreferrer"
                                            className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-white font-medium transition-colors border border-gray-600"
                                        >
                                            <Youtube className="w-5 h-5 text-red-500"/> YouTube
                                        </a>
                                    )}
                                    {(influencer.facebook || influencer.facebookLink) && (
                                        <a 
                                            href={influencer.facebook || influencer.facebookLink} 
                                            target="_blank" 
                                            rel="noreferrer"
                                            className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-white font-medium transition-colors border border-gray-600"
                                        >
                                            <Facebook className="w-5 h-5 text-blue-500"/> Facebook
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Content Tags */}
                        {influencer.contentTypes && influencer.contentTypes.length > 0 && (
                            <div className="mt-10 pt-8 border-t border-gray-700">
                                <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-4">Creates Content About</h3>
                                <div className="flex flex-wrap gap-2">
                                    {influencer.contentTypes.map((tag, idx) => (
                                        <span key={idx} className="px-3 py-1 bg-gray-800 text-gray-300 rounded border border-gray-600 text-sm">
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
