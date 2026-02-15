
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { Menu, LogOut, LayoutDashboard, Users, Briefcase, Settings, ShieldCheck, User, FileText, Network, BadgeCheck, Smartphone, Award } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import VerificationModal from './VerificationModal';
import VerificationBadge from './VerificationBadge';
import PartnerBadge from './PartnerBadge';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);

  if (!user) return <>{children}</>;

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  const getNavItems = () => {
    const common = [{ label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard }];
    
    if (user.role === UserRole.ADMIN) {
      return [
        { label: 'Overview', path: '/dashboard', icon: LayoutDashboard },
        { label: 'Users', path: '/admin/users', icon: Users },
        { label: 'Campaigns', path: '/admin/campaigns', icon: Briefcase },
        { label: 'Verification', path: '/admin/verification', icon: BadgeCheck },
        { label: 'Partner Requests', path: '/admin/partner-requests', icon: Award },
        { label: 'App Installs', path: '/admin/analytics', icon: Smartphone },
        { label: 'Blog', path: '/admin/blog', icon: FileText },
        { label: 'Settings', path: '/admin/settings', icon: Settings }
      ];
    } 
    
    if (user.role === UserRole.MEDIATOR) {
      return [
        { label: 'Mediator Panel', path: '/dashboard', icon: Network },
        { label: 'Blog', path: '/dashboard/blog', icon: FileText }
      ];
    }

    // Brand & Influencer
    return [
      ...common,
      { label: 'Blog', path: '/dashboard/blog', icon: FileText }
    ];
  };

  const items = getNavItems();

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-50">
      {/* Mobile Header */}
      <div className="md:hidden bg-indigo-600 text-white p-4 flex justify-between items-center sticky top-0 z-30 shadow-md">
        <h1 className="font-bold text-lg tracking-tight">FameUpMedia</h1>
        <div className="flex items-center gap-3">
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            <Menu className="w-6 h-6 text-white" />
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="bg-white w-64 h-full p-5 shadow-lg" onClick={e => e.stopPropagation()}>
            <div className="mb-6 border-b border-gray-100 pb-4">
              <p className="font-bold text-xl text-indigo-600">FameUp</p>
              <div className="flex items-center gap-1 mt-1">
                <p className="text-xs text-gray-500 truncate">{user.name || user.email}</p>
                 {user.isVerified && <VerificationBadge className="w-3 h-3 ml-1" />}
                 {user.partnerStatus === 'APPROVED' && <PartnerBadge className="w-3 h-3 ml-1" />}
              </div>
              <p className="text-xs font-semibold text-gray-400 mt-1 uppercase tracking-wide">{user.role}</p>

              {/* Mobile Verification Button */}
              {!user.isVerified && user.role !== UserRole.ADMIN && (
                <button 
                  onClick={() => {
                    setIsVerificationModalOpen(true);
                    setIsMobileMenuOpen(false);
                  }}
                  className="mt-3 w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold py-2 rounded-lg flex items-center justify-center shadow-md hover:shadow-lg transition-all"
                >
                  <BadgeCheck className="w-3 h-3 mr-1" /> Get Verified - ₹99
                </button>
              )}

              {user.verificationStatus === 'PENDING' && !user.isVerified && (
                 <div className="mt-2 text-center text-xs text-yellow-600 font-bold bg-yellow-50 p-1 rounded border border-yellow-200">
                    Verificaton Under Review
                 </div>
              )}
            </div>
            <nav className="space-y-2">
              {items.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center p-3 rounded-lg transition-all ${
                    isActive(item.path) 
                      ? 'bg-indigo-50 text-indigo-600 font-medium' 
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <item.icon className={`w-5 h-5 mr-3 ${isActive(item.path) ? 'text-indigo-600' : 'text-gray-400'}`} />
                  {item.label}
                </Link>
              ))}
              <button onClick={logout} className="w-full flex items-center p-3 text-red-600 hover:bg-red-50 rounded-lg mt-4 border-t">
                <LogOut className="w-5 h-5 mr-3" />
                Logout
              </button>
            </nav>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 h-screen sticky top-0 shadow-sm z-20">
        <div className="p-6 border-b border-gray-100">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-extrabold text-indigo-600 tracking-tight">FameUp<span className="text-gray-800">.</span></h2>
          </div>
          <div className="mt-6 p-3 bg-gray-50 rounded-lg border border-gray-100">
            <div className="flex items-center gap-1">
                <p className="text-sm font-bold text-gray-800 truncate">{user.name}</p>
                {user.isVerified && <VerificationBadge className="w-4 h-4 ml-1" />}
                {user.partnerStatus === 'APPROVED' && <PartnerBadge className="w-4 h-4 ml-1" />}
            </div>
            <p className="text-xs text-gray-500 uppercase mt-1 flex items-center font-medium">
                {user.role === UserRole.ADMIN && <ShieldCheck className="w-3 h-3 mr-1 text-indigo-500"/>}
                {user.role === UserRole.INFLUENCER && <User className="w-3 h-3 mr-1 text-indigo-500"/>}
                {user.role === UserRole.BRAND && <Briefcase className="w-3 h-3 mr-1 text-indigo-500"/>}
                {user.role === UserRole.MEDIATOR && <Network className="w-3 h-3 mr-1 text-indigo-500"/>}
                {user.role}
            </p>
          </div>
          
          {/* Verification CTA */}
          {!user.isVerified && user.role !== UserRole.ADMIN && (
              <button 
                onClick={() => setIsVerificationModalOpen(true)}
                className="mt-3 w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold py-2 rounded-lg flex items-center justify-center shadow-md hover:shadow-lg transition-all"
              >
                <BadgeCheck className="w-3 h-3 mr-1" /> Get Verified - ₹99
              </button>
          )}

          {user.verificationStatus === 'PENDING' && !user.isVerified && (
             <div className="mt-2 text-center text-xs text-yellow-600 font-bold bg-yellow-50 p-1 rounded border border-yellow-200">
                Verificaton Under Review
             </div>
          )}
        </div>
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {items.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center p-3 rounded-lg transition-all duration-200 group ${
                isActive(item.path) 
                  ? 'bg-indigo-50 text-indigo-600 border-l-4 border-indigo-600 font-medium shadow-sm' 
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <item.icon className={`w-5 h-5 mr-3 transition-colors ${isActive(item.path) ? 'text-indigo-600' : 'text-gray-400 group-hover:text-indigo-500'}`} />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-100">
          <button onClick={logout} className="flex items-center justify-center w-full p-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors">
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-full">
        <div className="max-w-6xl mx-auto pb-20 md:pb-0">
          {children}
        </div>
      </main>
      
      {/* Modals */}
      {isVerificationModalOpen && <VerificationModal onClose={() => setIsVerificationModalOpen(false)} />}
    </div>
  );
};

export default Layout;
