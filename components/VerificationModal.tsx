
import React, { useState } from 'react';
import { db } from '../services/database';
import { uploadScreenshot } from '../services/imgbb';
import { X, BadgeCheck, Copy, ShieldCheck, ArrowLeft, Upload, Image as ImageIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface VerificationModalProps {
  onClose: () => void;
}

const VerificationModal: React.FC<VerificationModalProps> = ({ onClose }) => {
  const { user } = useAuth();
  const [txnId, setTxnId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [screenshot, setScreenshot] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (txnId.length < 6) {
        setError("Please enter a valid Transaction ID.");
        return;
    }
    
    setLoading(true);
    setError('');
    
    try {
        let screenshotUrl = '';
        if (screenshot) {
            screenshotUrl = await uploadScreenshot(screenshot);
        }

        await db.submitVerificationRequest(user.id, txnId, screenshotUrl);
        setSuccess(true);
    } catch (err: any) {
        setError(err.message || "Failed to submit request.");
    } finally {
        setLoading(false);
    }
  };

  const copyUPI = () => {
    navigator.clipboard.writeText('fameupmedia@axl');
    alert('UPI ID copied to clipboard!');
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden relative flex flex-col max-h-[90vh]">
        
        {/* Navigation Buttons (Absolute to sit on top of header) */}
        <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-center z-10">
            {!success && (
                <button 
                    onClick={onClose} 
                    className="p-2 rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors backdrop-blur-sm"
                    aria-label="Back"
                    title="Go Back"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
            )}
            <button 
                onClick={onClose} 
                className={`p-2 rounded-full transition-colors backdrop-blur-sm ${success ? 'bg-gray-100 text-gray-500 hover:bg-gray-200 ml-auto' : 'bg-white/20 text-white hover:bg-white/30'}`}
                aria-label="Close"
                title="Close"
            >
                <X className="w-5 h-5" />
            </button>
        </div>

        <div className="overflow-y-auto">
            {success ? (
                 <div className="p-8 text-center pt-16">
                     <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                         <ShieldCheck className="w-8 h-8 text-green-600"/>
                     </div>
                     <h2 className="text-2xl font-bold text-gray-900 mb-2">Request Submitted!</h2>
                     <p className="text-gray-500 mb-6">Your payment is under review. You will receive the verification badge once approved by Admin.</p>
                     <button onClick={onClose} className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-indigo-700 w-full">Close</button>
                 </div>
            ) : (
                <>
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 pt-16 text-white text-center">
                        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3 backdrop-blur-sm">
                            <BadgeCheck className="w-6 h-6 text-white"/>
                        </div>
                        <h2 className="text-xl font-bold">Get Verified</h2>
                        <p className="text-indigo-100 text-sm">Stand out with a Blue Tick badge</p>
                    </div>

                    <div className="p-6">
                        <div className="space-y-4 mb-6">
                            <div className="bg-blue-50 p-3 rounded-lg flex items-center justify-between border border-blue-100">
                                <div>
                                    <p className="text-xs text-blue-800 font-bold uppercase">Verification Fee</p>
                                    <p className="text-xl font-extrabold text-blue-600">₹99 <span className="text-xs font-normal text-gray-500">/ One-time</span></p>
                                </div>
                            </div>

                            <div className="border rounded-lg p-3">
                                <p className="text-xs text-gray-500 font-bold uppercase mb-1">Pay via UPI to:</p>
                                <div className="flex items-center justify-between bg-gray-50 p-2 rounded border border-dashed border-gray-300">
                                    <span className="font-mono font-bold text-gray-800 select-all">fameupmedia@axl</span>
                                    <button onClick={copyUPI} className="text-indigo-600 hover:text-indigo-800 p-1" title="Copy UPI ID">
                                        <Copy className="w-4 h-4"/>
                                    </button>
                                </div>
                                <p className="text-xs text-gray-400 mt-2">Open GPay, PhonePe, or Paytm and send ₹99 to this UPI ID.</p>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <label className="block text-sm font-bold text-gray-700 mb-1">Enter UPI Transaction ID</label>
                                <input 
                                    required
                                    className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-sm"
                                    placeholder="e.g. 3284XXXXXXXX"
                                    value={txnId}
                                    onChange={e => setTxnId(e.target.value)}
                                />
                            </div>

                            <div className="mb-4">
                                <label className="block text-sm font-bold text-gray-700 mb-1">Upload Payment Screenshot</label>
                                <div className="border border-dashed border-gray-300 rounded-lg p-4 bg-gray-50 text-center hover:bg-gray-100 transition-colors relative">
                                    <input 
                                        type="file" 
                                        accept="image/*"
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        onChange={e => e.target.files && setScreenshot(e.target.files[0])}
                                    />
                                    {screenshot ? (
                                        <div className="flex items-center justify-center text-green-600 font-bold text-sm">
                                            <ImageIcon className="w-5 h-5 mr-2" />
                                            {screenshot.name}
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center text-gray-400 text-sm">
                                            <Upload className="w-6 h-6 mb-2" />
                                            <span>Click to upload screenshot</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {error && <p className="text-red-600 text-xs font-bold mb-3 text-center bg-red-50 p-2 rounded">{error}</p>}

                            <div className="space-y-3">
                                <button 
                                    type="submit" 
                                    disabled={loading} 
                                    className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 disabled:opacity-70 flex justify-center items-center shadow-md hover:shadow-lg transition-all"
                                >
                                    {loading ? 'Submitting...' : 'Submit Payment Proof'}
                                </button>
                                
                                <button 
                                    type="button"
                                    onClick={onClose}
                                    className="w-full bg-gray-100 text-gray-600 py-3 rounded-lg font-bold hover:bg-gray-200 transition-colors"
                                >
                                    Cancel Verification
                                </button>
                            </div>
                        </form>
                    </div>
                </>
            )}
        </div>
      </div>
    </div>
  );
};

export default VerificationModal;
