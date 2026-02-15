
import React, { useEffect, useState } from 'react';
import { db } from '../../services/database';
import { Transaction, InfluencerPayout } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle, XCircle, History, DollarSign, UserCheck, Eye } from 'lucide-react';

export default function Finance() {
  const { formatPrice } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [payouts, setPayouts] = useState<InfluencerPayout[]>([]);

  useEffect(() => {
    const unsubTxn = db.subscribeToTransactions(setTransactions);
    const unsubPayouts = db.subscribeToPayouts(setPayouts);
    return () => { unsubTxn(); unsubPayouts(); };
  }, []);

  const pendingPayments = transactions.filter(t => t.status === 'PENDING');
  const pendingPayouts = payouts.filter(p => p.paymentStatus === 'UNPAID');

  const verifyPayment = async (txn: Transaction) => {
      if(confirm(`Verify receipt of ${formatPrice(txn.amount)} (UTR: ${txn.utr})?`)) {
          await db.verifyBrandPayment(txn.id);
      }
  };

  const rejectPayment = async (txn: Transaction) => {
      if(confirm("Reject this payment record?")) {
          await db.rejectBrandPayment(txn.id);
      }
  };

  const markPaid = async (payout: InfluencerPayout) => {
      if(confirm(`Mark ${payout.influencerName} as PAID ${formatPrice(payout.amount)}? \nEnsure you have manually transferred the funds.`)) {
          await db.markInfluencerPaid(payout.id);
      }
  };

  return (
    <div className="space-y-8 animate-fade-in">
        <h2 className="text-2xl font-bold text-gray-800">Financial Control Center</h2>

        {/* Brand Payments */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 bg-indigo-50 border-b border-indigo-100 flex justify-between items-center">
                <h3 className="font-bold text-indigo-900 flex items-center"><DollarSign className="w-5 h-5 mr-2"/> Pending Brand Payments</h3>
                <span className="bg-indigo-600 text-white px-2 py-1 rounded text-xs font-bold">{pendingPayments.length}</span>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Brand</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Amount</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">UTR / Ref</th>
                            <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase">Verify</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {pendingPayments.map(t => (
                            <tr key={t.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 text-sm font-bold text-gray-900">{t.brandName}</td>
                                <td className="px-6 py-4 text-sm font-bold text-green-600">{formatPrice(t.amount)}</td>
                                <td className="px-6 py-4 text-sm font-mono text-gray-600">
                                    {t.utr}
                                </td>
                                <td className="px-6 py-4 text-right space-x-2">
                                    <button onClick={() => verifyPayment(t)} className="bg-green-100 text-green-700 px-3 py-1 rounded text-xs font-bold hover:bg-green-200">Verify</button>
                                    <button onClick={() => rejectPayment(t)} className="bg-red-100 text-red-700 px-3 py-1 rounded text-xs font-bold hover:bg-red-200">Reject</button>
                                </td>
                            </tr>
                        ))}
                        {pendingPayments.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-gray-400">No pending payments.</td></tr>}
                    </tbody>
                </table>
            </div>
        </div>

        {/* Influencer Payouts */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 bg-orange-50 border-b border-orange-100 flex justify-between items-center">
                <h3 className="font-bold text-orange-900 flex items-center"><UserCheck className="w-5 h-5 mr-2"/> Pending Influencer Payouts</h3>
                <span className="bg-orange-600 text-white px-2 py-1 rounded text-xs font-bold">{pendingPayouts.length}</span>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Influencer</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Campaign</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Amount</th>
                            <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase">Action</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {pendingPayouts.map(p => (
                            <tr key={p.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 text-sm font-bold text-gray-900">{p.influencerName}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{p.campaignTitle}</td>
                                <td className="px-6 py-4 text-sm font-bold text-indigo-600">{formatPrice(p.amount)}</td>
                                <td className="px-6 py-4 text-right">
                                    <button onClick={() => markPaid(p)} className="bg-indigo-600 text-white px-4 py-2 rounded text-xs font-bold hover:bg-indigo-700 shadow-sm">
                                        Mark as Paid
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {pendingPayouts.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-gray-400">No pending payouts.</td></tr>}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
  );
}
