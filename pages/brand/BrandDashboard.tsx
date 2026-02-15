


import React, { useEffect, useState } from 'react';
import { db } from '../../services/database';
import { Campaign, Application, CampaignType, User, CampaignDeliverable, CampaignStatus, UserRole, ChatSession } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, Megaphone, Plus, X, CheckCircle, MessageSquare, Instagram, Link as LinkIcon, ExternalLink, MapPin, AlertTriangle, User as UserIcon, Youtube, Globe, BadgeCheck, Users, Download, Heart
} from 'lucide-react';
import VerificationBadge from '../../components/VerificationBadge';
import ChatWindow from '../../components/ChatWindow';

type Tab = 'OVERVIEW' | 'CAMPAIGNS' | 'CREATORS' | 'MESSAGES';

const CONTENT_OPTIONS: Record<string, string[]> = {
    'Instagram': ['Reel', 'Static Post', 'Story'],
    'Facebook': ['Post', 'Reel', 'Story'],
    'YouTube': ['Video', 'Shorts'],
    'X (Twitter)': ['Tweet', 'Thread']
};

const NICHE_OPTIONS = [
    'Fashion', 'Beauty', 'Tech', 'Food', 'Fitness', 'Travel', 'Education', 'Finance', 'Lifestyle', 'Gaming', 'Entertainment', 'Health'
];

const CITY_OPTIONS = [
    'Pan India', 'Delhi', 'Mumbai', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow', 'Patna', 'Indore'
];

export default function BrandDashboard() {
  const { user, formatPrice } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('OVERVIEW');
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [manageCampaignId, setManageCampaignId] = useState<string | null>(null);

  // Creators & Chat
  const [verifiedCreators, setVerifiedCreators] = useState<User[]>([]);
  const [shortlist, setShortlist] = useState<string[]>([]);
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);

  // --- WIZARD STATE ---
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 4;
  
  const [form, setForm] = useState<Partial<Campaign>>({
      title: '',
      brandName: '', 
      brandContactWhatsapp: '',
      campaignType: 'PAID_COLLAB',
      deliverables: [],
      targetNiches: [],
      targetCities: ['Pan India'],
      description: '',
      guidelines: '',
      dos: [],
      donts: [],
      minFollowers: '1K',
      influencerCategory: 'Lifestyle',
      location: 'Pan India',
      language: 'English/Hindi',
      targetGender: 'ALL',
      targetInfluencerCount: 5,
      budget: 0,
      payoutPerInfluencer: 0,
      reworkAllowed: false,
      productName: '',
      productLink: '',
      productPrice: 0,
      fulfillmentType: 'BRAND_SENDS',
  });
  
  const [isCreating, setIsCreating] = useState(false);

  // Inputs for Dos/Donts
  const [tempDo, setTempDo] = useState('');
  const [tempDont, setTempDont] = useState('');

  // Manage Apps View
  const [viewAppFeedback, setViewAppFeedback] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState('');

  // INFLUENCER PROFILE MODAL STATE
  const [selectedInfluencer, setSelectedInfluencer] = useState<User | null>(null);
  const [influencerStats, setInfluencerStats] = useState({ completed: 0, approved: 0 });

  useEffect(() => {
    if (!user) return;
    setForm(prev => ({ 
        ...prev, 
        brandName: prev.brandName || user.name,
        brandContactWhatsapp: prev.brandContactWhatsapp || user.whatsapp 
    }));
    
    const unsubCamps = db.subscribeToCampaigns((all) => setCampaigns(all.filter(c => c.brandId === user.id)));
    const unsubApps = db.subscribeToAllApplications((all) => setApplications(all));
    const unsubCreators = db.subscribeToUsers(all => {
        setVerifiedCreators(all.filter(u => u.role === UserRole.INFLUENCER && u.isVerified && u.verificationStatus === 'APPROVED'));
    });
    const unsubShortlist = db.subscribeToShortlist(user.id, setShortlist);
    const unsubChats = db.subscribeToChats(user.id, setChats);
    
    return () => { unsubCamps(); unsubApps(); unsubCreators(); unsubShortlist(); unsubChats(); };
  }, [user]);

  // --- ACTIONS ---

  const openInfluencerProfile = async (influencerId: string) => {
    try {
        const userData = await db.getUser(influencerId);
        if (userData) {
            const userApps = applications.filter(a => a.influencerId === influencerId);
            const completed = userApps.filter(a => a.status === 'COMPLETED').length;
            const approved = userApps.filter(a => a.status === 'APPROVED').length;
            setInfluencerStats({ completed, approved });
            setSelectedInfluencer(userData);
        }
    } catch (error) {
        console.error("Failed to fetch influencer", error);
    }
  };

  const handleStartChat = async (creator: User) => {
      if (!user) return;
      const chatId = await db.startChat(user.id, user.name, creator.id, creator.name);
      setSelectedChatId(chatId);
      setActiveTab('MESSAGES');
  };

  const toggleShortlist = async (creatorId: string) => {
      if (!user) return;
      await db.toggleShortlist(user.id, creatorId);
  };

  const exportShortlist = () => {
      const data = verifiedCreators.filter(c => shortlist.includes(c.id)).map(c => ({
          Name: c.name,
          Email: c.email,
          WhatsApp: c.whatsapp,
          Instagram: c.instagram,
          Followers: c.followers,
          Location: c.city
      }));
      db.exportToCSV(data, 'fameup_shortlisted_creators');
  };

  // --- WIZARD LOGIC (Existing) ---
  const nextStep = () => {
      if(currentStep === 1) {
          if(!form.title) return alert("Please enter a Campaign Title.");
          if(!form.brandName) return alert("Brand Name is required.");
          if(!form.brandContactWhatsapp || form.brandContactWhatsapp.length < 10) return alert("Valid WhatsApp number is required for Admin support.");
      }
      if(currentStep === 2) {
          if(!form.deliverables || form.deliverables.length === 0) return alert("Please add at least one content requirement.");
          if(!form.targetInfluencerCount || form.targetInfluencerCount <= 0) return alert("Please enter Influencer Count.");
      }
      if(currentStep === 3) {
          if(!form.guidelines) return alert("Guidelines are required.");
      }
      setCurrentStep(curr => Math.min(curr + 1, totalSteps));
  };

  const prevStep = () => setCurrentStep(curr => Math.max(curr - 1, 1));

  const addDeliverable = () => {
      const newDel: CampaignDeliverable = {
          id: Date.now().toString(),
          platform: 'Instagram',
          contentType: 'Reel',
          count: 1
      };
      setForm({ ...form, deliverables: [...(form.deliverables || []), newDel] });
  };

  const removeDeliverable = (id: string) => {
      setForm({ ...form, deliverables: (form.deliverables || []).filter(d => d.id !== id) });
  };

  const updateDeliverable = (id: string, field: keyof CampaignDeliverable, value: any) => {
      const updated = (form.deliverables || []).map(d => {
          if (d.id === id) {
              const newData = { ...d, [field]: value };
              if (field === 'platform') newData.contentType = CONTENT_OPTIONS[value as string][0];
              return newData;
          }
          return d;
      });
      setForm({ ...form, deliverables: updated });
  };

  const toggleNiche = (niche: string) => {
      const current = form.targetNiches || [];
      if(current.includes(niche)) setForm({...form, targetNiches: current.filter(n => n !== niche)});
      else setForm({...form, targetNiches: [...current, niche]});
  };

  const toggleCity = (city: string) => {
      const current = form.targetCities || [];
      if(city === 'Pan India') {
          setForm({...form, targetCities: ['Pan India']});
      } else {
          let newCities = current.filter(c => c !== 'Pan India');
          if(current.includes(city)) newCities = newCities.filter(c => c !== city);
          else newCities = [...newCities, city];
          if(newCities.length === 0) newCities = ['Pan India'];
          setForm({...form, targetCities: newCities});
      }
  };

  const addDo = () => { if(tempDo) { setForm({...form, dos: [...(form.dos||[]), tempDo]}); setTempDo(''); }};
  const addDont = () => { if(tempDont) { setForm({...form, donts: [...(form.donts||[]), tempDont]}); setTempDont(''); }};
  const removeDo = (idx: number) => setForm({...form, dos: (form.dos||[]).filter((_,i)=>i!==idx)});
  const removeDont = (idx: number) => setForm({...form, donts: (form.donts||[]).filter((_,i)=>i!==idx)});

  const calculatePayout = () => {
      const budget = Number(form.budget) || 0;
      const count = Number(form.targetInfluencerCount) || 1;
      const payout = count > 0 ? Math.floor(budget / count) : 0;
      setForm({ ...form, payoutPerInfluencer: payout });
  };

  const handleCreateCampaign = async () => {
      if(!user) return;
      if(!form.budget || form.budget <= 0) return alert("Invalid budget");
      
      setIsCreating(true);
      try {
          const platforms = Array.from(new Set((form.deliverables || []).map(d => d.platform)));
          const campaignData: any = {
              brandId: user.id,
              ...form,
              platform: platforms,
              status: CampaignStatus.APPROVED, 
              paymentStatus: 'PAID', 
              createdAt: new Date().toISOString()
          };

          await db.createCampaign(campaignData);
          setIsCreateModalOpen(false);
          setActiveTab('CAMPAIGNS');
          alert("Campaign Created Successfully! It is now LIVE.");
          setForm({ 
            title: '', brandName: user.name, brandContactWhatsapp: user.whatsapp, 
            deliverables: [], budget: 0, campaignType: 'PAID_COLLAB',
            targetNiches: [], targetCities: ['Pan India'], dos: [], donts: []
          });
          setCurrentStep(1);
      } catch (err: any) {
          alert(err.message);
      } finally {
          setIsCreating(false);
      }
  };

  const updateAppStatus = async (app: Application, status: any) => {
      if(confirm(`Mark applicant as ${status}?`)) {
          await db.updateApplicationStatus(app.campaignId, app.influencerId, status);
      }
  };

  const approveWork = async (app: Application) => {
      if(confirm("Approve this work? This will mark the campaign as completed for this influencer.")) {
          await db.updateApplicationStatus(app.campaignId, app.influencerId, 'APPROVED');
      }
  }

  const submitFeedback = async (app: Application) => {
      if(!feedbackText) return;
      await db.updateApplicationStatus(app.campaignId, app.influencerId, 'CHANGES_REQUESTED', feedbackText);
      setViewAppFeedback(null);
      setFeedbackText('');
  };

  const getAppStats = (campaignId: string) => {
      const apps = applications.filter(a => a.campaignId === campaignId);
      return { total: apps.length, pending: apps.filter(a => a.status === 'APPLIED').length };
  };

  return (
    <div className="flex flex-col md:flex-row h-full">
        {/* Sidebar */}
        <div className="hidden md:flex flex-col w-64 bg-white border-r h-full overflow-y-auto">
            <div className="p-4 space-y-1">
                <button onClick={() => {setActiveTab('OVERVIEW'); setManageCampaignId(null);}} className={`w-full flex items-center px-4 py-3 rounded-lg font-medium transition-all ${activeTab === 'OVERVIEW' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' : 'text-gray-600 hover:bg-gray-50'}`}><LayoutDashboard className="w-5 h-5 mr-3"/>Overview</button>
                <button onClick={() => {setActiveTab('CAMPAIGNS'); setManageCampaignId(null);}} className={`w-full flex items-center px-4 py-3 rounded-lg font-medium transition-all ${activeTab === 'CAMPAIGNS' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' : 'text-gray-600 hover:bg-gray-50'}`}><Megaphone className="w-5 h-5 mr-3"/>Campaigns</button>
                <button onClick={() => {setActiveTab('CREATORS'); setManageCampaignId(null);}} className={`w-full flex items-center px-4 py-3 rounded-lg font-medium transition-all ${activeTab === 'CREATORS' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' : 'text-gray-600 hover:bg-gray-50'}`}><Users className="w-5 h-5 mr-3"/>Verified Creators</button>
                <button onClick={() => {setActiveTab('MESSAGES'); setManageCampaignId(null);}} className={`w-full flex items-center px-4 py-3 rounded-lg font-medium transition-all ${activeTab === 'MESSAGES' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' : 'text-gray-600 hover:bg-gray-50'}`}><MessageSquare className="w-5 h-5 mr-3"/>Messages</button>
            </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-4 md:p-6 overflow-y-auto">
            {/* Mobile Nav */}
            <div className="md:hidden flex overflow-x-auto bg-white mb-6 rounded-xl border shadow-sm no-scrollbar sticky top-0 z-10">
                {[{id:'OVERVIEW',icon:LayoutDashboard},{id:'CAMPAIGNS',icon:Megaphone},{id:'CREATORS',icon:Users},{id:'MESSAGES',icon:MessageSquare}].map(t => (
                    <button key={t.id} onClick={()=>setActiveTab(t.id as Tab)} className={`flex-1 min-w-[50px] py-3 flex justify-center border-b-4 ${activeTab===t.id?'border-indigo-600 text-indigo-600':'border-transparent text-gray-500'}`}><t.icon className="w-5 h-5"/></button>
                ))}
            </div>

            <div className="max-w-6xl mx-auto">
                {/* OVERVIEW */}
                {activeTab === 'OVERVIEW' && (
                    <div className="space-y-8 animate-fade-in">
                        <header className="flex justify-between items-center bg-white p-6 rounded-xl border shadow-sm border-l-4 border-l-indigo-600">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Brand Dashboard</h1>
                                <p className="text-gray-500">Manage your influence campaigns effectively.</p>
                            </div>
                            <button onClick={() => setIsCreateModalOpen(true)} className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 shadow-md flex items-center transition-all">
                                <Plus className="w-5 h-5 mr-2"/> New Campaign
                            </button>
                        </header>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                                <p className="text-sm font-bold text-gray-400 uppercase">Active Campaigns</p>
                                <p className="text-3xl font-extrabold text-gray-900 mt-2">{campaigns.filter(c => c.status === 'APPROVED').length}</p>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                                <p className="text-sm font-bold text-gray-400 uppercase">Verified Pool</p>
                                <p className="text-3xl font-extrabold text-indigo-600 mt-2">{verifiedCreators.length}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* VERIFIED CREATORS */}
                {activeTab === 'CREATORS' && (
                    <div className="space-y-6 animate-fade-in">
                        <div className="flex justify-between items-center">
                            <h2 className="text-2xl font-bold text-gray-900">Verified Creators</h2>
                            <button onClick={exportShortlist} className="flex items-center text-sm font-bold text-indigo-600 border border-indigo-200 bg-indigo-50 px-3 py-2 rounded-lg hover:bg-indigo-100">
                                <Download className="w-4 h-4 mr-2"/> Export Shortlist
                            </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {verifiedCreators.map(creator => (
                                <div key={creator.id} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-lg">{creator.name.charAt(0)}</div>
                                            <div>
                                                <h3 className="font-bold flex items-center">{creator.name} <VerificationBadge className="w-3 h-3 ml-1"/></h3>
                                                <p className="text-xs text-gray-500">{creator.niche}</p>
                                            </div>
                                        </div>
                                        <button onClick={() => toggleShortlist(creator.id)} className={`p-2 rounded-full ${shortlist.includes(creator.id) ? 'text-red-500 bg-red-50' : 'text-gray-400 hover:bg-gray-100'}`}>
                                            <Heart className={`w-5 h-5 ${shortlist.includes(creator.id) ? 'fill-current' : ''}`}/>
                                        </button>
                                    </div>
                                    <div className="mt-4 flex gap-4 text-sm text-gray-600">
                                        <div className="flex items-center"><Users className="w-4 h-4 mr-1"/> {creator.followers}</div>
                                        <div className="flex items-center"><MapPin className="w-4 h-4 mr-1"/> {creator.city}</div>
                                    </div>
                                    <div className="mt-4 flex gap-2">
                                        <button onClick={() => openInfluencerProfile(creator.id)} className="flex-1 border border-gray-300 py-2 rounded-lg text-sm font-bold text-gray-600 hover:bg-gray-50">Profile</button>
                                        <button onClick={() => handleStartChat(creator)} className="flex-1 bg-indigo-600 py-2 rounded-lg text-sm font-bold text-white hover:bg-indigo-700">Chat</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* MESSAGES */}
                {activeTab === 'MESSAGES' && (
                    <div className="h-[calc(100vh-150px)] bg-white rounded-xl border border-gray-200 flex overflow-hidden">
                        <div className="w-1/3 border-r bg-gray-50 overflow-y-auto">
                            {chats.map(chat => {
                                const otherId = chat.participants.find(id => id !== user?.id);
                                return (
                                    <div key={chat.id} onClick={() => setSelectedChatId(chat.id)} className={`p-4 border-b cursor-pointer hover:bg-white transition-colors ${selectedChatId === chat.id ? 'bg-white border-l-4 border-l-indigo-600' : ''}`}>
                                        <h4 className="font-bold text-sm text-gray-900">{chat.participantNames[otherId!] || 'User'}</h4>
                                        <p className="text-xs text-gray-500 truncate mt-1">{chat.lastMessage}</p>
                                    </div>
                                );
                            })}
                            {chats.length === 0 && <p className="p-4 text-xs text-gray-400 text-center">No active chats.</p>}
                        </div>
                        <div className="flex-1">
                            {selectedChatId && user ? (
                                <ChatWindow 
                                    chatId={selectedChatId} 
                                    currentUser={user} 
                                    isVerified={true} // Brand always verified for chat context
                                    recipientName={chats.find(c => c.id === selectedChatId)?.participantNames[chats.find(c => c.id === selectedChatId)?.participants.find(id => id !== user.id)!] || 'Chat'}
                                />
                            ) : (
                                <div className="h-full flex items-center justify-center text-gray-400">Select a chat to start messaging</div>
                            )}
                        </div>
                    </div>
                )}

                {/* CAMPAIGNS LIST & MANAGE */}
                {activeTab === 'CAMPAIGNS' && (
                    <div className="space-y-6 animate-fade-in">
                        {!manageCampaignId ? (
                            <>
                                <div className="flex justify-between items-center">
                                    <h2 className="text-2xl font-bold text-gray-900">My Campaigns</h2>
                                    <button onClick={() => setIsCreateModalOpen(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-sm hover:bg-indigo-700">+ New</button>
                                </div>
                                {campaigns.map(c => {
                                    const stats = getAppStats(c.id);
                                    return (
                                        <div key={c.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center hover:shadow-md transition-shadow">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <h3 className="font-bold text-lg text-gray-900">{c.title}</h3>
                                                    <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${c.status === 'APPROVED' ? 'bg-green-100 text-green-700' : c.status === 'PAUSED' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'}`}>{c.status}</span>
                                                </div>
                                                <p className="text-sm text-gray-500 mb-1 font-medium">
                                                    {formatPrice(c.budget)} Budget • {c.targetInfluencerCount} Influencers Required
                                                </p>
                                                <div className="flex flex-wrap gap-2 mt-2">
                                                    {(c.deliverables || []).map((d, i) => (
                                                        <span key={i} className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded border border-indigo-100 font-semibold">
                                                            {d.count}x {d.platform} {d.contentType}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                            
                                            <div className="flex items-center gap-4">
                                                <div className="text-center px-4 py-2 bg-gray-50 rounded-lg border border-gray-100">
                                                    <p className="text-xl font-bold text-indigo-600">{stats.total}</p>
                                                    <p className="text-xs text-gray-400 uppercase font-bold">Applied</p>
                                                </div>
                                                <button onClick={() => setManageCampaignId(c.id)} className="bg-white border-2 border-indigo-500 text-indigo-600 px-5 py-2 rounded-lg font-bold hover:bg-indigo-50 transition-colors">Manage</button>
                                            </div>
                                        </div>
                                    );
                                })}
                                {campaigns.length === 0 && <p className="text-center py-10 text-gray-400 italic">No campaigns yet. Launch one today!</p>}
                            </>
                        ) : (
                            /* MANAGE CAMPAIGN VIEW */
                            <div className="space-y-6">
                                <button onClick={() => setManageCampaignId(null)} className="text-gray-500 hover:text-indigo-600 font-bold flex items-center transition-colors">&larr; Back to Campaigns</button>
                                <div className="flex justify-between items-center">
                                    <h2 className="text-2xl font-bold text-gray-900">Manage: <span className="text-indigo-600">{campaigns.find(c=>c.id===manageCampaignId)?.title}</span></h2>
                                </div>

                                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase whitespace-nowrap">Influencer</th>
                                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase whitespace-nowrap">Status</th>
                                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase whitespace-nowrap w-1/3">Work Proof</th>
                                                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase whitespace-nowrap">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {applications.filter(a => a.campaignId === manageCampaignId).map(app => (
                                                    <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="font-bold text-gray-900 cursor-pointer hover:text-indigo-600 transition-colors flex items-center" onClick={() => openInfluencerProfile(app.influencerId)}>
                                                                <UserIcon className="w-4 h-4 mr-2 text-gray-400"/>
                                                                {app.influencerName}
                                                                {app.influencerIsVerified && <VerificationBadge className="w-4 h-4 ml-1" />}
                                                            </div>
                                                            <div className="flex items-center gap-2 mt-1">
                                                                <div className="text-xs text-pink-600 bg-pink-50 px-2 py-0.5 rounded border border-pink-100 flex items-center">
                                                                    <Instagram className="w-3 h-3 mr-1"/> {app.influencerInstagram || 'N/A'}
                                                                </div>
                                                            </div>
                                                            <div className="text-xs text-gray-400 mt-1 flex items-center"><MapPin className="w-3 h-3 mr-1"/> {app.influencerCity || 'India'}</div>
                                                            <button onClick={() => openInfluencerProfile(app.influencerId)} className="text-xs text-indigo-600 font-bold hover:underline mt-2 flex items-center">
                                                                View Full Profile <ExternalLink className="w-3 h-3 ml-1"/>
                                                            </button>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${app.status === 'APPROVED' ? 'bg-green-100 text-green-700 border-green-200' : app.status === 'CHANGES_REQUESTED' ? 'bg-orange-100 text-orange-700 border-orange-200' : 'bg-gray-100 text-gray-600 border-gray-200'}`}>{app.status}</span>
                                                        </td>
                                                        <td className="px-6 py-4 text-sm">
                                                            {app.submissions && app.submissions.length > 0 ? (
                                                                <div className="space-y-2 min-w-[200px]">
                                                                    {app.submissions.map(sub => (
                                                                        <div key={sub.id} className="flex items-start gap-2 bg-gray-50 p-2 rounded border border-gray-200 hover:border-indigo-300 transition-colors">
                                                                            <LinkIcon className="w-4 h-4 text-blue-600 mt-1 flex-shrink-0"/>
                                                                            <div className="overflow-hidden">
                                                                                <span className="font-bold text-xs block text-gray-700">{sub.platform}</span>
                                                                                <a href={sub.url} target="_blank" className="text-indigo-600 hover:underline truncate block w-40 font-medium">{sub.url}</a>
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            ) : <span className="text-gray-400 text-xs italic">No work submitted yet</span>}
                                                        </td>
                                                        <td className="px-6 py-4 text-right whitespace-nowrap">
                                                            <div className="flex justify-end gap-2">
                                                                {app.status === 'APPLIED' && (
                                                                    <>
                                                                        <button onClick={() => updateAppStatus(app, 'ACCEPTED')} className="bg-green-600 text-white px-4 py-1.5 rounded-md text-xs font-bold hover:bg-green-700 shadow-sm">Accept</button>
                                                                        <button onClick={() => updateAppStatus(app, 'REJECTED')} className="bg-red-600 text-white px-4 py-1.5 rounded-md text-xs font-bold hover:bg-red-700 shadow-sm">Reject</button>
                                                                    </>
                                                                )}
                                                                {(app.status === 'COMPLETED' || app.status === 'CHANGES_REQUESTED') && (
                                                                    <>
                                                                        <button onClick={() => approveWork(app)} className="bg-green-600 text-white px-4 py-1.5 rounded-md text-xs font-bold flex items-center hover:bg-green-700 shadow-sm" title="Approve Work"><CheckCircle className="w-4 h-4 mr-1"/> Approve</button>
                                                                        <button onClick={() => setViewAppFeedback(app.id)} className="bg-orange-500 text-white px-4 py-1.5 rounded-md text-xs font-bold flex items-center hover:bg-orange-600 shadow-sm" title="Request Changes"><MessageSquare className="w-4 h-4 mr-1"/> Revision</button>
                                                                    </>
                                                                )}
                                                            </div>
                                                            {viewAppFeedback === app.id && (
                                                                <div className="mt-3 bg-gray-50 p-3 rounded-lg border border-gray-200 min-w-[200px] animate-fade-in shadow-inner">
                                                                    <textarea className="w-full border p-2 text-xs rounded mb-2 focus:ring-1 focus:ring-indigo-500 outline-none" placeholder="Enter feedback for influencer..." value={feedbackText} onChange={e => setFeedbackText(e.target.value)} />
                                                                    <button onClick={() => submitFeedback(app)} className="bg-gray-900 text-white px-3 py-1 rounded text-xs w-full font-bold hover:bg-black">Send Feedback</button>
                                                                </div>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                                {applications.filter(a => a.campaignId === manageCampaignId).length === 0 && <tr><td colSpan={4} className="p-8 text-center text-gray-400 italic">No applicants yet.</td></tr>}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* CREATE CAMPAIGN WIZARD MODAL */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col relative">
                        {/* Header */}
                        <div className="bg-gray-900 text-white p-5 flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-bold">Create New Campaign</h3>
                                <div className="flex items-center gap-2 mt-2">
                                    {Array.from({length: totalSteps}).map((_, i) => (
                                        <div key={i} className={`h-1.5 w-8 rounded-full transition-colors ${i + 1 <= currentStep ? 'bg-indigo-500' : 'bg-gray-700'}`}></div>
                                    ))}
                                    <span className="ml-2 text-xs text-gray-400">Step {currentStep} of {totalSteps}</span>
                                </div>
                            </div>
                            <button onClick={() => setIsCreateModalOpen(false)} className="text-gray-400 hover:text-white"><X className="w-6 h-6"/></button>
                        </div>

                        {/* Body */}
                        <div className="p-6 overflow-y-auto flex-1 bg-gray-50">
                            {currentStep === 1 && (
                                <div className="space-y-4 animate-fade-in">
                                    <h4 className="font-bold text-lg text-gray-900 mb-4">1. Basic Details</h4>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Campaign Title</label>
                                        <input className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="e.g. Summer Collection Launch" value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Brand Name</label>
                                            <input className="w-full border p-3 rounded-lg bg-gray-100" value={form.brandName} disabled />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Type</label>
                                            <select className="w-full border p-3 rounded-lg focus:ring-indigo-500 outline-none" value={form.campaignType} onChange={e => setForm({...form, campaignType: e.target.value as CampaignType})}>
                                                <option value="PAID_COLLAB">Paid Collaboration</option>
                                                <option value="ECOMMERCE_REVIEW">Product Review (Barter/Paid)</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Brand WhatsApp (For Admin Use Only)</label>
                                        <input className="w-full border p-3 rounded-lg focus:ring-indigo-500 outline-none" value={form.brandContactWhatsapp} onChange={e => setForm({...form, brandContactWhatsapp: e.target.value})} placeholder="9876543210" />
                                        <p className="text-xs text-gray-400 mt-1">This is private and used only by FameUp Admins to contact you.</p>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Campaign Description</label>
                                        <textarea rows={3} className="w-full border p-3 rounded-lg focus:ring-indigo-500 outline-none" placeholder="Explain the campaign theme..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
                                    </div>
                                </div>
                            )}

                            {currentStep === 2 && (
                                <div className="space-y-4 animate-fade-in">
                                    <h4 className="font-bold text-lg text-gray-900 mb-4">2. Platform & Content</h4>
                                    
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Deliverables</label>
                                        {(form.deliverables || []).map((d, i) => (
                                            <div key={d.id} className="flex gap-2 items-center bg-white p-3 rounded-lg border shadow-sm mb-2">
                                                <select className="border p-2 rounded text-sm flex-1 focus:ring-indigo-500 outline-none" value={d.platform} onChange={e => updateDeliverable(d.id, 'platform', e.target.value)}>
                                                    {Object.keys(CONTENT_OPTIONS).map(k => <option key={k} value={k}>{k}</option>)}
                                                </select>
                                                <select className="border p-2 rounded text-sm flex-1 focus:ring-indigo-500 outline-none" value={d.contentType} onChange={e => updateDeliverable(d.id, 'contentType', e.target.value)}>
                                                    {CONTENT_OPTIONS[d.platform].map(t => <option key={t} value={t}>{t}</option>)}
                                                </select>
                                                <input type="number" className="border p-2 rounded text-sm w-16 text-center focus:ring-indigo-500 outline-none" min="1" value={d.count} onChange={e => updateDeliverable(d.id, 'count', parseInt(e.target.value))} />
                                                <button onClick={() => removeDeliverable(d.id)} className="text-red-500 p-2 hover:bg-red-50 rounded"><X className="w-4 h-4"/></button>
                                            </div>
                                        ))}
                                        
                                        <button onClick={addDeliverable} className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 font-bold hover:border-indigo-500 hover:text-indigo-500 transition-colors flex items-center justify-center">
                                            <Plus className="w-5 h-5 mr-2"/> Add Deliverable
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 mt-4">
                                         <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Influencers Needed</label>
                                            <input type="number" className="w-full border p-3 rounded-lg focus:ring-indigo-500 outline-none" value={form.targetInfluencerCount} onChange={e => setForm({...form, targetInfluencerCount: parseInt(e.target.value)})} onBlur={calculatePayout} />
                                         </div>
                                         <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Min Followers</label>
                                            <select className="w-full border p-3 rounded-lg focus:ring-indigo-500 outline-none" value={form.minFollowers} onChange={e => setForm({...form, minFollowers: e.target.value})}>
                                                <option value="1K">1K+</option>
                                                <option value="5K">5K+</option>
                                                <option value="10K">10K+</option>
                                                <option value="50K">50K+</option>
                                                <option value="100K">100K+</option>
                                            </select>
                                         </div>
                                    </div>
                                    
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Target Niches</label>
                                        <div className="flex flex-wrap gap-2">
                                            {NICHE_OPTIONS.map(niche => (
                                                <button key={niche} onClick={() => toggleNiche(niche)} className={`px-4 py-2 rounded-full text-sm border transition-all ${form.targetNiches?.includes(niche) ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300'}`}>
                                                    {niche}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Target Cities</label>
                                        <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-2 border rounded-lg bg-white">
                                            {CITY_OPTIONS.map(city => (
                                                <button key={city} onClick={() => toggleCity(city)} className={`px-3 py-1.5 rounded text-xs border transition-all ${form.targetCities?.includes(city) ? 'bg-blue-600 text-white border-blue-600' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                                                    {city}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {currentStep === 3 && (
                                <div className="space-y-4 animate-fade-in">
                                    <h4 className="font-bold text-lg text-gray-900 mb-4">3. Guidelines</h4>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Content Guidelines</label>
                                        <textarea rows={4} className="w-full border p-3 rounded-lg focus:ring-indigo-500 outline-none" placeholder="Specific instructions for content creation..." value={form.guidelines} onChange={e => setForm({...form, guidelines: e.target.value})} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-green-50 p-3 rounded-lg border border-green-100">
                                            <p className="text-xs font-bold text-green-800 uppercase mb-2">Do's</p>
                                            <div className="flex gap-1 mb-2">
                                                <input className="flex-1 border p-1 text-xs rounded" value={tempDo} onChange={e => setTempDo(e.target.value)} placeholder="Add point" />
                                                <button onClick={addDo} className="bg-green-600 text-white px-2 rounded text-xs font-bold">+</button>
                                            </div>
                                            <ul className="list-disc pl-4 text-xs text-green-700 space-y-1">
                                                {form.dos?.map((d, i) => <li key={i} className="flex justify-between">{d} <X className="w-3 h-3 cursor-pointer" onClick={() => removeDo(i)}/></li>)}
                                            </ul>
                                        </div>
                                        <div className="bg-red-50 p-3 rounded-lg border border-red-100">
                                            <p className="text-xs font-bold text-red-800 uppercase mb-2">Dont's</p>
                                            <div className="flex gap-1 mb-2">
                                                <input className="flex-1 border p-1 text-xs rounded" value={tempDont} onChange={e => setTempDont(e.target.value)} placeholder="Add point" />
                                                <button onClick={addDont} className="bg-red-600 text-white px-2 rounded text-xs font-bold">+</button>
                                            </div>
                                            <ul className="list-disc pl-4 text-xs text-red-700 space-y-1">
                                                {form.donts?.map((d, i) => <li key={i} className="flex justify-between">{d} <X className="w-3 h-3 cursor-pointer" onClick={() => removeDont(i)}/></li>)}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {currentStep === 4 && (
                                <div className="space-y-4 animate-fade-in">
                                    <h4 className="font-bold text-lg text-gray-900 mb-4">4. Budget & Launch</h4>
                                    <div className="bg-white p-6 rounded-xl border shadow-sm">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Total Budget (₹)</label>
                                                <input type="number" className="w-full border p-3 rounded-lg text-lg font-bold text-gray-900 focus:ring-indigo-500 outline-none" placeholder="e.g. 50000" value={form.budget} onChange={e => {
                                                    setForm({...form, budget: parseInt(e.target.value)});
                                                }} onBlur={calculatePayout} />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Influencers Count</label>
                                                <input type="number" className="w-full border p-3 rounded-lg text-lg font-bold text-gray-900 bg-gray-100" value={form.targetInfluencerCount} readOnly />
                                            </div>
                                        </div>
                                        
                                        <div className="mt-6 p-4 bg-indigo-50 rounded-lg border border-indigo-200 text-center">
                                            <p className="text-sm text-indigo-800 font-medium">Estimated Payout Per Influencer</p>
                                            <p className="text-3xl font-extrabold text-indigo-600 mt-1">{formatPrice(form.payoutPerInfluencer)}</p>
                                            <p className="text-xs text-indigo-700/70 mt-1">*Funds are handled offline/directly. FameUp does not process payments.</p>
                                        </div>
                                    </div>
                                    
                                    <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 text-sm text-yellow-800">
                                        <p className="font-bold mb-1">Ready to go?</p>
                                        <p>Click Launch Campaign to make it LIVE immediately.</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="p-5 border-t bg-white flex justify-between items-center">
                            {currentStep > 1 ? (
                                <button onClick={prevStep} className="px-6 py-2.5 rounded-lg border font-bold text-gray-600 hover:bg-gray-50">Back</button>
                            ) : <div></div>}
                            
                            {currentStep < totalSteps ? (
                                <button onClick={nextStep} className="bg-gray-900 text-white px-8 py-2.5 rounded-lg font-bold hover:bg-black transition-transform transform hover:-translate-y-0.5">Next Step</button>
                            ) : (
                                <button onClick={handleCreateCampaign} disabled={isCreating} className="bg-indigo-600 text-white px-8 py-2.5 rounded-lg font-bold hover:bg-indigo-700 shadow-lg transition-transform transform hover:-translate-y-0.5 disabled:opacity-70">
                                    {isCreating ? 'Creating...' : 'Launch Campaign'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* INFLUENCER PROFILE MODAL (PRIVACY FILTERED) */}
            {selectedInfluencer && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
                        <div className="bg-gradient-to-r from-gray-900 to-gray-800 p-6 text-white relative">
                            <button onClick={() => setSelectedInfluencer(null)} className="absolute top-4 right-4 text-white/70 hover:text-white"><X className="w-5 h-5"/></button>
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 bg-indigo-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                                    {selectedInfluencer.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold flex items-center">
                                        {selectedInfluencer.name}
                                        {selectedInfluencer.isVerified && <VerificationBadge className="w-4 h-4 ml-1" />}
                                    </h3>
                                    <p className="text-indigo-200 text-sm font-medium">{selectedInfluencer.niche} Influencer</p>
                                    <div className="flex items-center gap-1 text-xs text-gray-300 mt-1">
                                        <MapPin className="w-3 h-3"/> {selectedInfluencer.city}, {selectedInfluencer.state}
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="p-6 space-y-6">
                             {/* Stats */}
                             <div className="flex justify-between text-center divide-x">
                                 <div className="flex-1">
                                     <p className="text-lg font-bold text-gray-900">{selectedInfluencer.followers || 'N/A'}</p>
                                     <p className="text-xs text-gray-500 uppercase">Followers</p>
                                 </div>
                                 <div className="flex-1">
                                     <p className="text-lg font-bold text-gray-900">{influencerStats.completed}</p>
                                     <p className="text-xs text-gray-500 uppercase">Jobs Done</p>
                                 </div>
                                 <div className="flex-1">
                                     <p className="text-lg font-bold text-green-600">{influencerStats.approved}</p>
                                     <p className="text-xs text-gray-500 uppercase">Approved</p>
                                 </div>
                             </div>

                             {/* Socials */}
                             <div className="space-y-3">
                                 <h4 className="font-bold text-sm text-gray-400 uppercase">Social Profiles</h4>
                                 {selectedInfluencer.instagramLink && (
                                     <a href={selectedInfluencer.instagramLink} target="_blank" className="flex items-center p-3 bg-pink-50 rounded-lg border border-pink-100 text-pink-700 hover:bg-pink-100 transition-colors">
                                         <Instagram className="w-5 h-5 mr-3"/>
                                         <span className="font-bold text-sm flex-1">Instagram</span>
                                         <ExternalLink className="w-4 h-4 opacity-50"/>
                                     </a>
                                 )}
                                 {selectedInfluencer.youtubeLink && (
                                     <a href={selectedInfluencer.youtubeLink} target="_blank" className="flex items-center p-3 bg-red-50 rounded-lg border border-red-100 text-red-700 hover:bg-red-100 transition-colors">
                                         <Youtube className="w-5 h-5 mr-3"/>
                                         <span className="font-bold text-sm flex-1">YouTube</span>
                                         <ExternalLink className="w-4 h-4 opacity-50"/>
                                     </a>
                                 )}
                             </div>

                             {/* Content Types */}
                             <div>
                                 <h4 className="font-bold text-sm text-gray-400 uppercase mb-2">Content Expertise</h4>
                                 <div className="flex flex-wrap gap-2">
                                     {(selectedInfluencer.contentTypes || ['N/A']).map(t => (
                                         <span key={t} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs border">{t}</span>
                                     ))}
                                 </div>
                             </div>

                             {/* Privacy Note */}
                             <div className="text-center pt-2">
                                 <p className="text-xs text-gray-400 italic flex items-center justify-center">
                                     <AlertTriangle className="w-3 h-3 mr-1"/> Contact details hidden for privacy.
                                 </p>
                             </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    </div>
  );
}
