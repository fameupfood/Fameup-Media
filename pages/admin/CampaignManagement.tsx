
import React, { useEffect, useState } from 'react';
import { db } from '../../services/database';
import { Campaign, CampaignStatus, Application, CampaignType } from '../../types';
import { Check, X, Trash2, Edit, Save, ArrowLeft, Users, Phone, Instagram, Mail, Download, FileText, ExternalLink, Image as ImageIcon, Link as LinkIcon, Smartphone, MapPin, Tag, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function CampaignManagement() {
  const { formatPrice, user } = useAuth();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [viewingApplicants, setViewingApplicants] = useState<string | null>(null);
  const [viewingDetails, setViewingDetails] = useState<Campaign | null>(null);
  
  // EDIT & CREATE STATE
  const [editingCampaign, setEditingCampaign] = useState<Partial<Campaign> | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    const unsubCamp = db.subscribeToCampaigns(setCampaigns);
    const unsubApp = db.subscribeToAllApplications(setApplications);
    return () => { unsubCamp(); unsubApp(); };
  }, []);

  const handleStatus = async (id: string, status: CampaignStatus) => {
    if(window.confirm(`Set campaign status to ${status}?`)) {
        await db.updateCampaignStatus(id, status);
    }
  };

  const handleDelete = async (id: string) => {
      if(window.confirm('Are you sure you want to delete this campaign?')) {
          await db.deleteCampaign(id);
      }
  };

  const handleSaveCampaign = async (e: React.FormEvent) => {
      e.preventDefault();
      if(!editingCampaign) return;
      
      try {
          if (editingCampaign.id) {
              // Update existing
              await db.updateCampaign(editingCampaign.id, editingCampaign);
              alert('Campaign updated successfully!');
          } else {
              // Create new
              const newCamp = {
                  ...editingCampaign,
                  createdAt: new Date().toISOString(),
                  status: CampaignStatus.APPROVED, // Admins create active campaigns by default
                  paymentStatus: 'PAID'
              };
              await db.createCampaign(newCamp);
              alert('Campaign created successfully!');
          }
          setEditingCampaign(null);
          setIsCreating(false);
      } catch (err: any) {
          alert('Error saving campaign: ' + err.message);
      }
  };

  const openCreateModal = () => {
      setEditingCampaign({
          title: '',
          brandName: 'Admin Created',
          brandId: user?.id,
          brandContactWhatsapp: user?.whatsapp || '',
          campaignType: 'PAID_COLLAB',
          status: CampaignStatus.APPROVED,
          budget: 0,
          payoutPerInfluencer: 0,
          targetInfluencerCount: 1,
          description: '',
          platform: ['Instagram'],
          targetCities: ['Pan India'],
          deliverables: []
      });
      setIsCreating(true);
  };

  // APPLICANTS VIEW MODE
  if (viewingApplicants) {
      const camp = campaigns.find(c => c.id === viewingApplicants);
      const selectedApps = applications.filter(a => a.campaignId === viewingApplicants);
      
      return (
          <div className="space-y-6 animate-fade-in">
             <div className="flex items-center justify-between">
                <button onClick={() => setViewingApplicants(null)} className="flex items-center text-gray-500 hover:text-indigo-600 font-bold">
                    <ArrowLeft className="w-4 h-4 mr-1"/> Back to Campaigns
                </button>
             </div>
             
             <div className="bg-white p-4 rounded-xl border mb-4 shadow-sm">
                 <h2 className="text-xl font-bold text-gray-800">{camp?.title}</h2>
                 <p className="text-sm text-gray-500">Brand Contact: {camp?.brandName} | {camp?.brandContactWhatsapp}</p>
                 <div className="mt-2 text-xs text-gray-400">Total Applicants: {selectedApps.length}</div>
             </div>

             <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase whitespace-nowrap">Influencer</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase whitespace-nowrap">Contact (Admin Only)</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase whitespace-nowrap w-1/3">Submissions</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase whitespace-nowrap">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {selectedApps.map(app => (
                                <tr key={app.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <p className="font-bold text-gray-900">{app.influencerName}</p>
                                        <div className="text-xs text-blue-600 mt-1">{app.influencerInstagram || 'No IG'}</div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600 space-y-1 bg-yellow-50/50 whitespace-nowrap">
                                        <div className="flex items-center font-mono text-xs"><Phone className="w-3 h-3 mr-2 text-green-500"/> {app.influencerWhatsapp || 'N/A'}</div>
                                        <div className="flex items-center font-mono text-xs"><Mail className="w-3 h-3 mr-2 text-gray-400"/> {app.influencerEmail}</div>
                                    </td>
                                    <td className="px-6 py-4 text-xs">
                                        {app.submissions && app.submissions.length > 0 ? (
                                            <div className="space-y-2 max-h-40 overflow-y-auto min-w-[200px]">
                                                {app.submissions.map(sub => (
                                                    <div key={sub.id} className="flex items-start gap-2 bg-gray-50 p-2 rounded border">
                                                        <LinkIcon className="w-3 h-3 text-blue-600 mt-1 flex-shrink-0"/>
                                                        <div className="overflow-hidden">
                                                            <span className="font-bold block text-gray-700">{sub.platform}</span>
                                                            <a href={sub.url} target="_blank" className="text-indigo-600 hover:underline truncate block w-40 flex items-center">Open Link <ExternalLink className="w-3 h-3 ml-1"/></a>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <span className="text-gray-300">No submissions</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                                            app.status === 'ACCEPTED' ? 'bg-blue-100 text-blue-700' : 
                                            app.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                                            app.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                                            'bg-gray-100 text-gray-700'
                                        }`}>
                                            {app.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
             </div>
          </div>
      );
  }

  return (
    <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-800">Campaign Management</h2>
            <button onClick={openCreateModal} className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold flex items-center hover:bg-indigo-700 shadow-sm">
                <Plus className="w-5 h-5 mr-2"/> Create Campaign
            </button>
        </div>
        
        <div className="grid gap-4">
            {campaigns.map(c => (
                <div key={c.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-lg font-bold text-gray-900">{c.title}</h3>
                            <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${c.status === 'APPROVED' ? 'bg-green-100 text-green-700' : c.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100'}`}>{c.status}</span>
                            {c.mediatorName && <span className="px-2 py-0.5 rounded text-xs font-bold uppercase bg-purple-100 text-purple-700">Mediator: {c.mediatorName}</span>}
                        </div>
                        <p className="text-sm text-gray-500">{c.brandName} • {formatPrice(c.budget)}</p>
                        <div className="flex gap-4 mt-2">
                            <button onClick={() => setViewingDetails(c)} className="text-indigo-600 text-xs font-bold hover:underline">View Details</button>
                            <span className="text-gray-300">|</span>
                            <span className="text-xs text-gray-500">Brand Contact: {c.brandContactWhatsapp}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto">
                        <button onClick={() => setViewingApplicants(c.id)} className="flex-1 md:flex-none flex items-center justify-center bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-medium hover:bg-indigo-100 transition-colors">
                            <Users className="w-4 h-4 mr-2"/> Applicants ({c.applicants?.length || 0})
                        </button>
                        
                        <button onClick={() => setEditingCampaign(c)} className="bg-blue-50 text-blue-600 p-2 rounded-lg hover:bg-blue-100 border border-blue-200" title="Edit Campaign">
                            <Edit className="w-5 h-5"/>
                        </button>

                        {c.status === 'PENDING' && (
                            <button onClick={() => handleStatus(c.id, CampaignStatus.APPROVED)} className="bg-green-600 text-white p-2 rounded-lg hover:bg-green-700" title="Approve">
                                <Check className="w-5 h-5"/>
                            </button>
                        )}
                        
                        <button onClick={() => handleDelete(c.id)} className="bg-red-50 text-red-600 p-2 rounded-lg hover:bg-red-100 border border-red-200" title="Delete">
                            <Trash2 className="w-5 h-5"/>
                        </button>
                    </div>
                </div>
            ))}
        </div>

        {/* EDIT / CREATE MODAL */}
        {editingCampaign && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white w-full max-w-lg rounded-xl p-6 relative max-h-[90vh] overflow-y-auto">
                    <button onClick={() => setEditingCampaign(null)} className="absolute top-4 right-4 text-gray-400 hover:text-black"><X className="w-6 h-6"/></button>
                    <h2 className="text-xl font-bold mb-4">{isCreating ? 'Create Campaign' : 'Edit Campaign'}</h2>
                    
                    <form onSubmit={handleSaveCampaign} className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Title</label>
                            <input required className="w-full border p-2 rounded" value={editingCampaign.title} onChange={e => setEditingCampaign({...editingCampaign, title: e.target.value})} />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Brand Name</label>
                                <input className="w-full border p-2 rounded" value={editingCampaign.brandName} onChange={e => setEditingCampaign({...editingCampaign, brandName: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Status</label>
                                <select className="w-full border p-2 rounded" value={editingCampaign.status} onChange={e => setEditingCampaign({...editingCampaign, status: e.target.value as CampaignStatus})}>
                                    <option value="PENDING">Pending</option>
                                    <option value="APPROVED">Approved (Live)</option>
                                    <option value="PAUSED">Paused</option>
                                    <option value="COMPLETED">Completed</option>
                                    <option value="REJECTED">Rejected</option>
                                </select>
                            </div>
                        </div>

                        {/* Financial Editing */}
                        <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100 space-y-3">
                             <h4 className="font-bold text-indigo-900 text-sm">Financials</h4>
                             <div>
                                 <label className="block text-xs font-bold text-gray-600 mb-1">Total Budget (₹)</label>
                                 <input type="number" className="w-full border p-2 rounded bg-white" value={editingCampaign.budget} onChange={e => setEditingCampaign({...editingCampaign, budget: Number(e.target.value)})} />
                             </div>
                             <div>
                                 <label className="block text-xs font-bold text-gray-600 mb-1">Payout Per Influencer (₹)</label>
                                 <input type="number" className="w-full border p-2 rounded bg-white" value={editingCampaign.payoutPerInfluencer} onChange={e => setEditingCampaign({...editingCampaign, payoutPerInfluencer: Number(e.target.value)})} />
                             </div>
                             
                             <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Influencer Count</label>
                                <input type="number" className="w-full border p-2 rounded bg-white" value={editingCampaign.targetInfluencerCount} onChange={e => setEditingCampaign({...editingCampaign, targetInfluencerCount: Number(e.target.value)})} />
                             </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Guidelines</label>
                            <textarea rows={4} className="w-full border p-2 rounded" value={editingCampaign.guidelines} onChange={e => setEditingCampaign({...editingCampaign, guidelines: e.target.value})} />
                        </div>
                        
                        <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded font-bold hover:bg-indigo-700">
                            {isCreating ? 'Create Campaign' : 'Save Changes'}
                        </button>
                    </form>
                </div>
            </div>
        )}
        
        {/* VIEW DETAILS MODAL */}
        {viewingDetails && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl p-6 relative">
                  <button onClick={() => setViewingDetails(null)} className="absolute top-4 right-4 text-gray-400 hover:text-black"><X className="w-6 h-6"/></button>
                  <h2 className="text-2xl font-bold mb-2 text-gray-800">{viewingDetails.title}</h2>
                  <div className="flex gap-2">
                    <span className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded text-xs font-bold uppercase">{viewingDetails.campaignType}</span>
                    {viewingDetails.mediatorName && <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs font-bold">Via Mediator</span>}
                  </div>
                  
                  <div className="mt-6 space-y-6 text-sm">
                      <div className="bg-gray-50 p-4 rounded-lg border">
                          <h3 className="font-bold text-gray-900 mb-2">Contacts</h3>
                          <div className="grid grid-cols-2 gap-4">
                             <div>
                                <p className="text-xs text-gray-500">Brand Name</p>
                                <p className="font-bold">{viewingDetails.brandName}</p>
                             </div>
                             <div>
                                <p className="text-xs text-gray-500">Contact WhatsApp</p>
                                <p className="font-bold text-green-600 flex items-center"><Smartphone className="w-3 h-3 mr-1"/> {viewingDetails.brandContactWhatsapp}</p>
                             </div>
                          </div>
                      </div>

                      <div className="border-t pt-4">
                          <h3 className="font-bold text-gray-900 mb-2">Guidelines</h3>
                          <p className="whitespace-pre-line">{viewingDetails.guidelines || viewingDetails.captionGuidelines || 'No specific guidelines.'}</p>
                      </div>
                  </div>
              </div>
          </div>
        )}
    </div>
  );
}
