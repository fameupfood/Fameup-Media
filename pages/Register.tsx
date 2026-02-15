
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { User, Store, Mail, UserPlus, Lock, Phone, Network, Instagram, AlertCircle, Gift } from 'lucide-react';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [instagram, setInstagram] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.INFLUENCER);
  
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const referralCode = searchParams.get('ref');

  // Validate Form on every change
  useEffect(() => {
    const validate = () => {
        if (!name.trim()) return false;
        if (!email.trim() || !email.includes('@')) return false;
        if (password.length < 6) return false;
        
        // Strict: WhatsApp is required for everyone
        if (!whatsapp || !/^\d{10}$/.test(whatsapp)) return false;

        // Strict: Influencer MUST have Instagram
        if (role === UserRole.INFLUENCER) {
            if (!instagram.trim()) return false;
            // Validate Instagram chars (letters, numbers, underscores, dots)
            if (!/^[a-zA-Z0-9._]+$/.test(instagram)) return false;
        }

        return true;
    };
    setIsFormValid(validate());
  }, [name, email, password, whatsapp, instagram, role]);

  const handleInstagramChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      // Sanitize: Remove @ and spaces immediately
      const val = e.target.value.replace(/[@\s]/g, '');
      setInstagram(val);
  };

  const handleWhatsappChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value.replace(/\D/g, ''); // Remove non-digits
      if (val.length <= 10) setWhatsapp(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isFormValid) return;

    setIsSubmitting(true);
    try {
      await register(name, email, password, role, whatsapp, instagram, referralCode || undefined);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-8 animate-fade-in">
        <Link to="/" className="text-sm text-gray-500 hover:text-indigo-600 mb-6 block">&larr; Back to Home</Link>
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-indigo-600">Join FameUp</h1>
          <p className="text-gray-500 mt-2">Start your journey today</p>
          {referralCode && (
              <div className="mt-3 inline-flex items-center px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full border border-green-200">
                  <Gift className="w-3 h-3 mr-1" /> Referred by a Creator
              </div>
          )}
        </div>

        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm text-center border border-red-100 font-medium">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-2 justify-center mb-6">
             <button type="button" onClick={() => setRole(UserRole.INFLUENCER)} className={`flex-1 p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${role === UserRole.INFLUENCER ? 'border-indigo-600 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600 shadow-sm' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
               <User className="w-6 h-6"/>
               <span className="text-sm font-semibold">Influencer</span>
             </button>
             <button type="button" onClick={() => setRole(UserRole.BRAND)} className={`flex-1 p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${role === UserRole.BRAND ? 'border-indigo-600 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600 shadow-sm' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
               <Store className="w-6 h-6"/>
               <span className="text-sm font-semibold">Brand</span>
             </button>
             <button type="button" onClick={() => setRole(UserRole.MEDIATOR)} className={`flex-1 p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${role === UserRole.MEDIATOR ? 'border-indigo-600 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600 shadow-sm' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
               <Network className="w-6 h-6"/>
               <span className="text-sm font-semibold">Mediator</span>
             </button>
          </div>

          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Full Name <span className="text-red-500">*</span></label>
             <div className="relative">
               <UserPlus className="absolute left-3 top-3 text-gray-400 w-5 h-5"/>
               <input type="text" required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="John Doe" value={name} onChange={e => setName(e.target.value)} />
             </div>
          </div>
          
          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp Number <span className="text-red-500">*</span></label>
             <div className="relative">
               <Phone className="absolute left-3 top-3 text-green-600 w-5 h-5"/>
               <input 
                  type="tel" 
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
                  placeholder="9876543210" 
                  value={whatsapp} 
                  onChange={handleWhatsappChange} 
               />
             </div>
             {whatsapp.length > 0 && whatsapp.length < 10 && <p className="text-xs text-red-500 mt-1">Must be 10 digits</p>}
          </div>

          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">
                 Instagram Username 
                 {role === UserRole.INFLUENCER ? <span className="text-red-500">*</span> : <span className="text-gray-400 font-normal ml-1">(Optional)</span>}
             </label>
             <div className="relative">
               <Instagram className="absolute left-3 top-3 text-pink-600 w-5 h-5"/>
               <input 
                  type="text" 
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none ${role === UserRole.INFLUENCER && !instagram ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
                  placeholder="username (no @)" 
                  value={instagram} 
                  onChange={handleInstagramChange} 
               />
             </div>
             {role === UserRole.INFLUENCER && !instagram && <p className="text-xs text-red-500 mt-1 flex items-center"><AlertCircle className="w-3 h-3 mr-1"/> Required for verification</p>}
          </div>

          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Email Address <span className="text-red-500">*</span></label>
             <div className="relative">
               <Mail className="absolute left-3 top-3 text-gray-400 w-5 h-5"/>
               <input type="email" required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
             </div>
          </div>
          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Password <span className="text-red-500">*</span></label>
             <div className="relative">
               <Lock className="absolute left-3 top-3 text-gray-400 w-5 h-5"/>
               <input type="password" required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Min. 6 characters" value={password} onChange={e => setPassword(e.target.value)} />
             </div>
          </div>

          <button 
            type="submit" 
            disabled={!isFormValid || isSubmitting} 
            className={`w-full text-white py-3 rounded-lg font-semibold transition-colors mt-4 flex justify-center items-center ${!isFormValid || isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}`}
          >
            {isSubmitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
         <div className="mt-6 text-center text-sm text-gray-600">
          Already have an account? <Link to="/login" className="text-indigo-600 hover:underline font-medium">Login</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
