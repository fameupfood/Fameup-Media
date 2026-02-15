
import React, { useEffect, useState } from 'react';
import { db } from '../../services/database';
import { PlatformSettings } from '../../types';
import { Save, AlertTriangle } from 'lucide-react';

export default function Settings() {
  const [settings, setSettings] = useState<PlatformSettings>({
      allowRegistration: true,
      maintenanceMode: false
  });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const unsub = db.subscribeToSettings((data) => {
        if(data) setSettings(data);
    });
    return () => unsub();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      try {
          await db.updateSettings(settings);
          setMsg('Settings saved successfully!');
          setTimeout(() => setMsg(''), 3000);
      } catch (err) {
          console.error(err);
      } finally {
          setLoading(false);
      }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <h2 className="text-2xl font-bold text-gray-800">Platform Settings</h2>

        <form onSubmit={handleSave} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-6">
            
            <div className="flex items-center justify-between pb-4 border-b">
                <div>
                    <h3 className="font-medium text-gray-900">Registration</h3>
                    <p className="text-sm text-gray-500">Allow new users to sign up.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={settings.allowRegistration} onChange={e => setSettings({...settings, allowRegistration: e.target.checked})} />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                </label>
            </div>

            <div className="flex items-center justify-between pb-4 border-b">
                <div>
                    <h3 className="font-medium text-gray-900 flex items-center">
                        Maintenance Mode
                        {settings.maintenanceMode && <AlertTriangle className="w-4 h-4 text-orange-500 ml-2"/>}
                    </h3>
                    <p className="text-sm text-gray-500">Disable platform access for non-admins.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={settings.maintenanceMode} onChange={e => setSettings({...settings, maintenanceMode: e.target.checked})} />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                </label>
            </div>

            <div className="pt-4 flex items-center justify-between">
                <span className="text-green-600 text-sm font-medium">{msg}</span>
                <button 
                    type="submit" 
                    disabled={loading}
                    className="flex items-center bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                >
                    <Save className="w-4 h-4 mr-2"/>
                    Save Changes
                </button>
            </div>
        </form>
    </div>
  );
}
