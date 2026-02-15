
import React, { useEffect, useState } from 'react';
import { db } from '../../services/database';
import { UserRole, Campaign, CampaignStatus, User, VerificationRequest, PartnerRequest } from '../../types';
import { Users, Briefcase, Activity, BadgeCheck, ShieldAlert, Ban, Network, Award } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard() {
  const { formatPrice } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [verifications, setVerifications] = useState<VerificationRequest[]>([]);
  const [partnerRequests, setPartnerRequests] = useState<PartnerRequest[]>([]);

  useEffect(() => {
    const unsubUsers = db.subscribeToUsers(setUsers);
    const unsubCampaigns = db.subscribeToCampaigns(setCampaigns);
    const unsubVerifications = db.subscribeToVerificationRequests(setVerifications);
    const unsubPartner = db.subscribeToPartnerRequests(setPartnerRequests);

    return () => {
      unsubUsers();
      unsubCampaigns();
      unsubVerifications();
      unsubPartner();
    };
  }, []);

  const totalInfluencers = users.filter(u => u.role === UserRole.INFLUENCER).length;
  const totalBrands = users.filter(u => u.role === UserRole.BRAND).length;
  const totalMediators = users.filter(u => u.role === UserRole.MEDIATOR).length;
  const blockedUsers = users.filter(u => u.status === 'blocked').length;
  
  const pendingCampaigns = campaigns.filter(c => c.status === CampaignStatus.PENDING).length;
  const activeCampaigns = campaigns.filter(c => c.status === CampaignStatus.APPROVED).length;
  const pendingVerifications = verifications.filter(v => v.status === 'PENDING').length;
  const pendingPartners = partnerRequests.filter(p => p.status === 'PENDING').length;

  const StatCard = ({ title, value, icon: Icon, color, link, subtext }: any) => (
    <Link to={link} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow relative overflow-hidden group">
      <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity`}>
          <Icon className={`w-16 h-16 ${color.replace('bg-', 'text-')}`} />
      </div>
      <div className="flex items-center justify-between mb-4 relative z-10">
        <h3 className="text-gray-500 text-sm font-semibold uppercase tracking-wider">{title}</h3>
        <div className={`p-2 rounded-full ${color} bg-opacity-10`}>
          <Icon className={`w-5 h-5 ${color.replace('bg-', 'text-')}`} />
        </div>
      </div>
      <p className="text-3xl font-extrabold text-gray-800 relative z-10">{value}</p>
      {subtext && <p className="text-xs text-gray-400 mt-1 relative z-10">{subtext}</p>}
    </Link>
  );

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
           <h2 className="text-2xl font-bold text-gray-800">Super Admin Dashboard</h2>
           <p className="text-gray-500">Platform Overview & Control Center</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Users" value={users.length} icon={Users} color="text-blue-600" link="/admin/users" subtext={`${blockedUsers} Blocked`} />
        <StatCard title="Influencers" value={totalInfluencers} icon={Activity} color="text-pink-600" link="/admin/users" />
        <StatCard title="Brands" value={totalBrands} icon={Briefcase} color="text-purple-600" link="/admin/users" />
        <StatCard title="Mediators" value={totalMediators} icon={Network} color="text-orange-600" link="/admin/users" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Active Campaigns" value={activeCampaigns} icon={Briefcase} color="text-green-600" link="/admin/campaigns" />
        <StatCard title="Pending Review" value={pendingCampaigns} icon={ShieldAlert} color="text-yellow-600" link="/admin/campaigns" />
        <StatCard title="Pending Verify" value={pendingVerifications} icon={BadgeCheck} color="text-indigo-600" link="/admin/verification" />
        <StatCard title="Partner Requests" value={pendingPartners} icon={Award} color="text-yellow-500" link="/admin/partner-requests" subtext="Pending Approval" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 h-full">
            <h3 className="font-bold text-lg mb-4 flex items-center">
                <ShieldAlert className="w-5 h-5 mr-2 text-indigo-600"/>
                Action Required
            </h3>
            <div className="space-y-3">
                {pendingCampaigns > 0 ? (
                    <Link to="/admin/campaigns" className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg border border-yellow-200 hover:bg-yellow-100 transition-colors">
                        <div className="flex items-center">
                            <div className="w-2 h-2 bg-yellow-500 rounded-full mr-3"></div>
                            <span className="font-medium text-yellow-800">Campaigns pending approval</span>
                        </div>
                        <span className="bg-white text-yellow-800 text-xs font-bold px-3 py-1 rounded-full border border-yellow-100">{pendingCampaigns}</span>
                    </Link>
                ) : null}
                
                {pendingVerifications > 0 ? (
                    <Link to="/admin/verification" className="flex items-center justify-between p-4 bg-indigo-50 rounded-lg border border-indigo-200 hover:bg-indigo-100 transition-colors">
                        <div className="flex items-center">
                            <div className="w-2 h-2 bg-indigo-500 rounded-full mr-3"></div>
                            <span className="font-medium text-indigo-800">Verification requests pending</span>
                        </div>
                        <span className="bg-white text-indigo-800 text-xs font-bold px-3 py-1 rounded-full border border-indigo-100">{pendingVerifications}</span>
                    </Link>
                ) : null}

                {pendingPartners > 0 ? (
                    <Link to="/admin/partner-requests" className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg border border-yellow-200 hover:bg-yellow-100 transition-colors">
                        <div className="flex items-center">
                            <div className="w-2 h-2 bg-yellow-500 rounded-full mr-3"></div>
                            <span className="font-medium text-yellow-800">Partner requests pending</span>
                        </div>
                        <span className="bg-white text-yellow-800 text-xs font-bold px-3 py-1 rounded-full border border-yellow-100">{pendingPartners}</span>
                    </Link>
                ) : null}

                {pendingCampaigns === 0 && pendingVerifications === 0 && pendingPartners === 0 && (
                    <div className="p-8 text-center text-gray-400 bg-gray-50 rounded-xl border border-dashed">
                        <p>All caught up! No pending actions.</p>
                    </div>
                )}
            </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 h-full">
            <h3 className="font-bold text-lg mb-4">Platform Health</h3>
            <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-600">Total User Base</span>
                    <span className="font-bold text-gray-900">{users.length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-600">Active Campaigns</span>
                    <span className="font-bold text-green-600">{activeCampaigns}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-600">Verification Rate</span>
                    <span className="font-bold text-blue-600">
                        {users.length > 0 ? Math.round((users.filter(u => u.isVerified).length / users.length) * 100) : 0}%
                    </span>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
