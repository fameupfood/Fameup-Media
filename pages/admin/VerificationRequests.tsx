

import React, { useEffect, useState } from 'react';
import { db } from '../../services/database';
import { VerificationRequest } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle, XCircle, Clock, Image as ImageIcon } from 'lucide-react';
import VerificationBadge from '../../components/VerificationBadge';

export default function VerificationRequests() {
  const { formatPrice } = useAuth();
  const [requests, setRequests] = useState<VerificationRequest[]>([]);

  useEffect(() => {
    const unsub = db.subscribeToVerificationRequests(setRequests);
    return () => unsub();
  }, []);

  const handleApprove = async (req: VerificationRequest) => {
      if (confirm(`Approve verification for ${req.userName}?\n\nCheck Txn ID: ${req.transactionId}`)) {
          await db.approveVerification(req.id, req.userId);
      }
  };

  const handleReject = async (req: VerificationRequest) => {
      if (confirm(`Reject verification for ${req.userName}?`)) {
          await db.rejectVerification(req.id, req.userId);
      }
  };

  const getStatusColor = (status: string) => {
      switch(status) {
          case 'APPROVED': return 'bg-green-100 text-green-700';
          case 'REJECTED': return 'bg-red-100 text-red-700';
          case 'PENDING': return 'bg-yellow-100 text-yellow-700';
          default: return 'bg-gray-100 text-gray-700';
      }
  };

  return (
    <div className="space-y-8 animate-fade-in">
        <div className="flex justify-between items-center">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">Verification Requests</h2>
                <p className="text-gray-500 text-sm">Review manual payments for Blue Tick.</p>
            </div>
            <div className="bg-white px-4 py-2 rounded-lg shadow-sm border text-sm font-bold text-gray-600">
                Pending: {requests.filter(r => r.status === 'PENDING').length}
            </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">User</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Role</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Txn ID (UTR)</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Proof</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Amount</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Date</th>
                            <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase">Action</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {requests.map(req => (
                            <tr key={req.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-bold text-gray-900">{req.userName}</div>
                                    <div className="text-xs text-gray-500">{req.userEmail}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="text-xs font-semibold bg-gray-100 px-2 py-1 rounded">{req.userRole}</span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-indigo-600 font-bold select-all">
                                    {req.transactionId}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    {req.screenshotUrl ? (
                                        <a href={req.screenshotUrl} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline flex items-center font-bold text-xs">
                                            <ImageIcon className="w-4 h-4 mr-1"/> View
                                        </a>
                                    ) : (
                                        <span className="text-gray-400 text-xs italic">No Proof</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap font-bold text-green-600">
                                    {formatPrice(req.amount)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(req.status)}`}>
                                        {req.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-500">
                                    {new Date(req.submittedAt).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                    {req.status === 'PENDING' && (
                                        <div className="flex justify-end gap-2">
                                            <button onClick={() => handleApprove(req)} className="bg-green-600 text-white px-3 py-1 rounded text-xs font-bold hover:bg-green-700 flex items-center">
                                                <CheckCircle className="w-3 h-3 mr-1"/> Approve
                                            </button>
                                            <button onClick={() => handleReject(req)} className="bg-red-50 text-red-600 border border-red-200 px-3 py-1 rounded text-xs font-bold hover:bg-red-100 flex items-center">
                                                <XCircle className="w-3 h-3 mr-1"/> Reject
                                            </button>
                                        </div>
                                    )}
                                    {req.status === 'APPROVED' && <span className="text-green-600 text-xs font-bold flex items-center justify-end"><VerificationBadge className="w-4 h-4 mr-1" /> Verified</span>}
                                    {req.status === 'REJECTED' && <span className="text-red-500 text-xs font-bold">Rejected</span>}
                                </td>
                            </tr>
                        ))}
                        {requests.length === 0 && (
                            <tr><td colSpan={8} className="p-8 text-center text-gray-400">No verification requests found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
  );
}
