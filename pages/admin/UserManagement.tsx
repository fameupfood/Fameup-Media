
import React, { useEffect, useState } from 'react';
import { db } from '../../services/database';
import { User, UserRole, VerificationStatus } from '../../types';
import { Search, Shield, AlertTriangle, CheckCircle, Trash2, Calendar, Phone, Eye, X, MapPin, Instagram, BadgeCheck, Edit, Save, Ban, Download, ExternalLink, Gift, Award } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import VerificationBadge from '../../components/VerificationBadge';
import PartnerBadge from '../../components/PartnerBadge';

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<string>('ALL');
  
  // Edit State
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<User>>({});

  useEffect(() => {
    const unsub = db.subscribeToUsers((data) => {
        setUsers(data);
        setFilteredUsers(data);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    let result = users;
    if (filterRole !== 'ALL') {
        result = result.filter(u => u.role === filterRole);
    }
    if (search) {
        const lower = search.toLowerCase();
        result = result.filter(u => u.name.toLowerCase().includes(lower) || u.email.toLowerCase().includes(lower));
    }
    setFilteredUsers(result);
  }, [search, filterRole, users]);

  const toggleStatus = async (user: User) => {
    const newStatus = user.status === 'approved' ? 'blocked' : 'approved';
    const action = newStatus === 'blocked' ? 'BLOCK' : 'UNBLOCK';
    if (window.confirm(`${action} user ${user.name}? They will ${newStatus === 'blocked' ? 'lose access immediately' : 'regain access'}.`)) {
        await db.updateUserStatus(user.id, newStatus);
        if(selectedUser?.id === user.id) {
            setSelectedUser({...selectedUser, status: newStatus});
        }
    }
  };

  const changeRole = async (userId: string, newRole: string) => {
    if(window.confirm(`Change user role to ${newRole}?`)) {
        await db.updateUserRole(userId, newRole as UserRole);
    }
  };

  const handleDelete = async (user: User) => {
      const confirmStr = prompt(`Type "DELETE" to permanently delete user ${user.email}. This cannot be undone.`);
      if (confirmStr === "DELETE") {
          await db.deleteUser(user.id);
          setSelectedUser(null);
      }
  };

  const openUserModal = (user: User) => {
      setSelectedUser(user);
      setEditForm(user);
      setIsEditing(false);
  };

  const handleSaveEdit = async () => {
      if(!selectedUser) return;
      try {
          await db.updateUserProfile(selectedUser.id, editForm);
          alert("User profile updated successfully!");
          setIsEditing(false);
          // Update local state temporarily until subscription updates
          setSelectedUser({ ...selectedUser, ...editForm } as User);
      } catch (err: any) {
          alert("Failed to update user: " + err.message);
      }
  };

  const toggleVerification = async (user: User) => {
      if(!user) return;
      const newState = !user.isVerified;
      const confirmMsg = newState 
        ? `Manually VERIFY ${user.name}? This will give them the Blue Tick.` 
        : `Remove Verification from ${user.name}?`;
        
      if(confirm(confirmMsg)) {
          const status: VerificationStatus = newState ? 'APPROVED' : 'IDLE';
          await db.updateUserProfile(user.id, { isVerified: newState, verificationStatus: status, verificationSource: 'MANUAL' });
          if(selectedUser) setSelectedUser({...selectedUser, isVerified: newState, verificationStatus: status, verificationSource: 'MANUAL'});
      }
  };

  const handleRevokePartnerBadge = async (user: User) => {
      if(!user) return;
      if(confirm(`REVOKE Partner Badge from ${user.name}?\n\nThey will need to re-apply if eligible.`)) {
          await db.revokePartnerBadge(user.id);
          // Local update until sub refreshes
          if(selectedUser) setSelectedUser({...selectedUser, partnerStatus: 'REVOKED', partnerBadge: false, partnerRevoked: true});
          alert("Partner Badge revoked.");
      }
  };

  const handleExport = () => {
      const data = filteredUsers.map(u => ({
          Name: u.name,
          Email: u.email,
          Role: u.role,
          Phone: u.whatsapp,
          Instagram: u.instagram,
          Followers: u.followers,
          Verified: u.isVerified ? 'Yes' : 'No',
          Partner: u.partnerBadge ? 'Yes' : 'No',
          Referrals: u.referralCount || 0,
          Status: u.status
      }));
      db.exportToCSV(data, 'fameup_users_export');
  };

  return (
    <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <h2 className="text-2xl font-bold text-gray-800">User Management</h2>
            <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                <button onClick={handleExport} className="flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700">
                    <Download className="w-4 h-4 mr-2"/> Export CSV
                </button>
                <div className="relative flex-1 md:w-64">
                    <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4"/>
                    <input 
                        type="text" 
                        placeholder="Search name or email..." 
                        className="w-full pl-9 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
                <select 
                    className="border rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-indigo-500 outline-none w-full sm:w-auto"
                    value={filterRole}
                    onChange={e => setFilterRole(e.target.value)}
                >
                    <option value="ALL">All Roles</option>
                    <option value={UserRole.BRAND}>Brands</option>
                    <option value={UserRole.INFLUENCER}>Influencers</option>
                    <option value={UserRole.MEDIATOR}>Mediators</option>
                    <option value={UserRole.ADMIN}>Admin</option>
                </select>
            </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">User</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Role</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Referrals</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Contact</th>
                            <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredUsers.map(user => (
                            <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0 h-10 w-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold">
                                            {user.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="ml-4">
                                            <div className="text-sm font-medium text-gray-900 flex items-center">
                                                {user.name}
                                                {user.isVerified && <VerificationBadge className="w-4 h-4 ml-1" />}
                                                {user.partnerBadge && <PartnerBadge className="w-4 h-4 ml-1" />}
                                            </div>
                                            <div className="text-sm text-gray-500">{user.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                                        user.role === UserRole.ADMIN ? 'bg-red-100 text-red-700' :
                                        user.role === UserRole.INFLUENCER ? 'bg-pink-100 text-pink-700' :
                                        user.role === UserRole.BRAND ? 'bg-blue-100 text-blue-700' :
                                        'bg-orange-100 text-orange-700'
                                    }`}>
                                        {user.role}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-bold">
                                    {user.role === UserRole.INFLUENCER ? (
                                        <div className="flex items-center">
                                            <Gift className="w-4 h-4 mr-1 text-yellow-500"/>
                                            {user.referralCount || 0}
                                        </div>
                                    ) : '-'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                        user.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                    }`}>
                                        {user.status === 'approved' ? <CheckCircle className="w-3 h-3 mr-1"/> : <AlertTriangle className="w-3 h-3 mr-1"/>}
                                        {user.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                    {user.whatsapp ? (
                                        <div className="flex items-center"><Phone className="w-3 h-3 mr-1 text-green-600"/>{user.whatsapp}</div>
                                    ) : (
                                        <span className="text-gray-400 italic text-xs">Not Added</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                    <button 
                                        onClick={() => openUserModal(user)}
                                        className="text-blue-600 hover:bg-blue-50 p-1 rounded"
                                        title="Edit User"
                                    >
                                        <Edit className="w-4 h-4" />
                                    </button>
                                    <button 
                                        onClick={() => toggleStatus(user)}
                                        className={`p-1 rounded transition-colors ${
                                            user.status === 'approved' 
                                            ? 'text-red-600 hover:bg-red-50' 
                                            : 'text-green-600 hover:bg-green-50'
                                        }`}
                                        title={user.status === 'approved' ? 'Block User' : 'Unblock User'}
                                    >
                                        {user.status === 'approved' ? <Ban className="w-4 h-4"/> : <CheckCircle className="w-4 h-4"/>}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

        {/* SUPER ADMIN EDIT MODAL */}
        {selectedUser && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
                <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
                    <div className="p-5 border-b flex justify-between items-center bg-gray-900 text-white">
                        <div>
                            <h3 className="font-bold text-lg flex items-center">
                                {isEditing ? 'Edit User' : 'User Details'}
                                {selectedUser.isVerified && <VerificationBadge className="w-5 h-5 ml-2" />}
                                {selectedUser.partnerBadge && <PartnerBadge className="w-5 h-5 ml-2" />}
                            </h3>
                            <p className="text-xs text-gray-400 uppercase tracking-widest">{selectedUser.role} ID: {selectedUser.id}</p>
                        </div>
                        <button onClick={() => setSelectedUser(null)} className="p-1 hover:bg-white/20 rounded-full"><X className="w-5 h-5"/></button>
                    </div>
                    
                    <div className="p-6 overflow-y-auto space-y-6 flex-1">
                        
                        {/* Control Actions */}
                        {!isEditing && (
                            <div className="flex flex-col gap-2 mb-4">
                                <div className="grid grid-cols-2 gap-3">
                                    <button 
                                        onClick={() => toggleVerification(selectedUser)}
                                        className={`flex items-center justify-center p-2 rounded-lg text-sm font-bold border transition-colors ${
                                            selectedUser.isVerified 
                                            ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100' 
                                            : 'bg-green-50 text-green-600 border-green-200 hover:bg-green-100'
                                        }`}
                                    >
                                        <BadgeCheck className="w-4 h-4 mr-2"/>
                                        {selectedUser.isVerified ? 'Revoke Blue Tick' : 'Grant Blue Tick'}
                                    </button>
                                    
                                    <button 
                                        onClick={() => toggleStatus(selectedUser)}
                                        className={`flex items-center justify-center p-2 rounded-lg text-sm font-bold border transition-colors ${
                                            selectedUser.status === 'approved' 
                                            ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100' 
                                            : 'bg-green-50 text-green-600 border-green-200 hover:bg-green-100'
                                        }`}
                                    >
                                        <Ban className="w-4 h-4 mr-2"/>
                                        {selectedUser.status === 'approved' ? 'Block Account' : 'Unblock Account'}
                                    </button>
                                </div>
                                {selectedUser.partnerBadge && (
                                    <button 
                                        onClick={() => handleRevokePartnerBadge(selectedUser)}
                                        className="flex items-center justify-center p-2 rounded-lg text-sm font-bold border bg-red-50 text-red-700 border-red-200 hover:bg-red-100"
                                    >
                                        <Award className="w-4 h-4 mr-2"/> Revoke Partner Badge
                                    </button>
                                )}
                            </div>
                        )}

                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Full Name</label>
                                    {isEditing ? (
                                        <input className="w-full border p-2 rounded" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} />
                                    ) : (
                                        <p className="font-bold text-gray-900 bg-gray-50 p-2 rounded">{selectedUser.name}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Role</label>
                                    {isEditing ? (
                                        <select className="w-full border p-2 rounded" value={editForm.role} onChange={e => setEditForm({...editForm, role: e.target.value as UserRole})}>
                                            <option value={UserRole.INFLUENCER}>Influencer</option>
                                            <option value={UserRole.BRAND}>Brand</option>
                                            <option value={UserRole.MEDIATOR}>Mediator</option>
                                            <option value={UserRole.ADMIN}>Admin</option>
                                        </select>
                                    ) : (
                                        <p className="font-bold text-gray-900 bg-gray-50 p-2 rounded">{selectedUser.role}</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email</label>
                                {isEditing ? (
                                    <input className="w-full border p-2 rounded" value={editForm.email} onChange={e => setEditForm({...editForm, email: e.target.value})} />
                                ) : (
                                    <p className="font-mono text-sm bg-gray-50 p-2 rounded break-all">{selectedUser.email}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">WhatsApp</label>
                                    {isEditing ? (
                                        <input className="w-full border p-2 rounded" value={editForm.whatsapp} onChange={e => setEditForm({...editForm, whatsapp: e.target.value})} />
                                    ) : (
                                        <p className="font-mono text-sm bg-gray-50 p-2 rounded">{selectedUser.whatsapp || 'N/A'}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Instagram</label>
                                    {isEditing ? (
                                        <input className="w-full border p-2 rounded" value={editForm.instagram} onChange={e => setEditForm({...editForm, instagram: e.target.value})} />
                                    ) : selectedUser.instagram ? (
                                        <a 
                                            href={`https://www.instagram.com/${selectedUser.instagram}`} 
                                            target="_blank" 
                                            rel="noreferrer" 
                                            className="font-mono text-sm bg-gray-50 p-2 rounded block text-indigo-600 hover:bg-indigo-50 hover:underline flex items-center"
                                        >
                                            <Instagram className="w-3 h-3 mr-2 text-pink-600"/>
                                            @{selectedUser.instagram}
                                            <ExternalLink className="w-3 h-3 ml-auto text-gray-400"/>
                                        </a>
                                    ) : (
                                        <p className="font-mono text-sm bg-gray-50 p-2 rounded text-gray-400 italic">Not Provided</p>
                                    )}
                                </div>
                            </div>

                            {(selectedUser.role === UserRole.INFLUENCER || editForm.role === UserRole.INFLUENCER) && (
                                <div className="bg-pink-50 p-4 rounded-lg border border-pink-100">
                                    <h4 className="font-bold text-sm text-pink-900 mb-2">Influencer Data</h4>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="text-xs font-bold text-pink-700">Followers</label>
                                            {isEditing ? (
                                                <input type="number" className="w-full border p-1 rounded text-sm" value={editForm.followers} onChange={e => setEditForm({...editForm, followers: Number(e.target.value)})} />
                                            ) : (
                                                <p className="text-sm">{selectedUser.followers}</p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-pink-700">Referrals</label>
                                            {isEditing ? (
                                                <input type="number" className="w-full border p-1 rounded text-sm" value={editForm.referralCount} onChange={e => setEditForm({...editForm, referralCount: Number(e.target.value)})} />
                                            ) : (
                                                <p className="text-sm font-bold">{selectedUser.referralCount || 0}</p>
                                            )}
                                        </div>
                                    </div>
                                    {selectedUser.referredBy && (
                                        <p className="text-xs text-pink-500 mt-2">Referred By: {selectedUser.referredBy}</p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="p-4 border-t bg-gray-50 flex justify-between items-center">
                        <button onClick={() => handleDelete(selectedUser)} className="text-red-600 hover:text-red-800 text-sm font-bold flex items-center">
                            <Trash2 className="w-4 h-4 mr-1"/> Delete User
                        </button>
                        
                        <div className="flex gap-2">
                            {isEditing ? (
                                <>
                                    <button onClick={() => setIsEditing(false)} className="px-4 py-2 rounded text-gray-600 hover:bg-gray-200 font-bold text-sm">Cancel</button>
                                    <button onClick={handleSaveEdit} className="bg-indigo-600 text-white px-4 py-2 rounded font-bold text-sm hover:bg-indigo-700 flex items-center">
                                        <Save className="w-4 h-4 mr-2"/> Save Changes
                                    </button>
                                </>
                            ) : (
                                <button onClick={() => setIsEditing(true)} className="bg-gray-900 text-white px-4 py-2 rounded font-bold text-sm hover:bg-black flex items-center">
                                    <Edit className="w-4 h-4 mr-2"/> Edit Profile
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
}
