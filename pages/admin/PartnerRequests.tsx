
import React, { useEffect, useState } from 'react';
import { db } from '../../services/database';
import { PartnerRequest } from '../../types';
import { CheckCircle, XCircle, ExternalLink, Award, Instagram, Loader2 } from 'lucide-react';

export default function PartnerRequests() {
  const [requests, setRequests] = useState<PartnerRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initial fetch and subscription
    const unsub = db.subscribeToPartnerRequests((data) => {
      setRequests(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleApprove = async (req: PartnerRequest) => {
    if (confirm(`Approve Partner Badge for ${req.userName}?\n\nEnsure you have checked their Instagram Bio for "Partner @FameUpMedia".`)) {
      try {
        await db.approvePartnerRequest(req.id, req.userId);
      } catch (error: any) {
        alert("Failed to approve: " + error.message);
      }
    }
  };

  const handleReject = async (req: PartnerRequest) => {
    if (confirm(`Reject Partner Badge for ${req.userName}?`)) {
      try {
        await db.rejectPartnerRequest(req.id, req.userId);
      } catch (error: any) {
        alert("Failed to reject: " + error.message);
      }
    }
  };

  const pendingRequests = requests.filter(r => r.status === 'PENDING');
  const historyRequests = requests.filter(r => r.status !== 'PENDING');

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center">
            <Award className="w-6 h-6 mr-2 text-yellow-500" />
            Partner Badge Requests
          </h2>
          <p className="text-gray-500 text-sm">Review influencers who have completed 10 referrals.</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-lg shadow-sm border text-sm font-bold text-gray-600">
          Pending: {pendingRequests.length}
        </div>
      </div>

      {/* Pending Requests */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 bg-yellow-50 border-b border-yellow-100 font-bold text-yellow-800">
          Pending Review
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">User</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Referrals</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Instagram Bio Check</th>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {pendingRequests.map(req => (
                <tr key={req.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-8 w-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold">
                        {req.userName.charAt(0)}
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-bold text-gray-900">{req.userName}</div>
                        <div className="text-xs text-gray-500">{req.userEmail}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-indigo-600">
                    {req.referralCount} / 10
                  </td>
                  <td className="px-6 py-4">
                    <a 
                      href={`https://www.instagram.com/${req.userInstagram}/`} 
                      target="_blank" 
                      rel="noreferrer"
                      className="inline-flex items-center px-3 py-1 bg-pink-50 text-pink-700 rounded-lg text-xs font-bold hover:bg-pink-100 border border-pink-200 transition-colors"
                    >
                      <Instagram className="w-3 h-3 mr-1" />
                      Check Bio
                      <ExternalLink className="w-3 h-3 ml-1" />
                    </a>
                    <p className="text-[10px] text-gray-400 mt-1">Look for "Partner @FameUpMedia"</p>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button onClick={() => handleApprove(req)} className="bg-green-600 text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-green-700 shadow-sm transition-colors flex items-center inline-flex">
                      <CheckCircle className="w-3 h-3 mr-1"/> Approve
                    </button>
                    <button onClick={() => handleReject(req)} className="bg-red-50 text-red-600 border border-red-200 px-3 py-1.5 rounded text-xs font-bold hover:bg-red-100 transition-colors flex items-center inline-flex">
                      <XCircle className="w-3 h-3 mr-1"/> Reject
                    </button>
                  </td>
                </tr>
              ))}
              {pendingRequests.length === 0 && (
                <tr><td colSpan={4} className="p-8 text-center text-gray-400">No pending requests.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* History */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden opacity-80">
        <div className="p-4 bg-gray-50 border-b border-gray-200 font-bold text-gray-600">
          History
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <tbody className="bg-white divide-y divide-gray-200">
              {historyRequests.map(req => (
                <tr key={req.id}>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{req.userName}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(req.submittedAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-right">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${req.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {req.status}
                    </span>
                  </td>
                </tr>
              ))}
              {historyRequests.length === 0 && (
                <tr><td colSpan={3} className="p-4 text-center text-sm text-gray-400">No history available.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
