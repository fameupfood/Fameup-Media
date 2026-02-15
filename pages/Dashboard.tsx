
import React from 'react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import AdminDashboard from './admin/AdminDashboard';
import BrandDashboard from './brand/BrandDashboard';
import InfluencerDashboard from './influencer/InfluencerDashboard';
import MediatorDashboard from './mediator/MediatorDashboard';

export default function Dashboard() {
  const { user } = useAuth();

  if (!user) return null;

  if (user.role === UserRole.ADMIN) return <AdminDashboard />;
  if (user.role === UserRole.BRAND) return <BrandDashboard />;
  if (user.role === UserRole.INFLUENCER) return <InfluencerDashboard />;
  if (user.role === UserRole.MEDIATOR) return <MediatorDashboard />;
  
  // Fallback
  return <div className="text-center p-10">Unknown Role</div>;
}
