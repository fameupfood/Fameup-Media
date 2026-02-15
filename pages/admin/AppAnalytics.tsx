import React, { useEffect, useState } from 'react';
import { db } from '../../services/database';
import { AppInstall } from '../../types';
import { Smartphone, Activity, Clock, Download, RefreshCw, AlertTriangle } from 'lucide-react';

export default function AppAnalytics() {
  const [installs, setInstalls] = useState<AppInstall[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = db.subscribeToAppAnalytics(setInstalls);
    setLoading(false);
    return () => unsub();
  }, []);

  const onlineCount = installs.filter(i => i.status === 'Online').length;
  const activeCount = installs.filter(i => {
      const diff = Date.now() - i.lastActiveTimestamp;
      return diff < 24 * 60 * 60 * 1000;
  }).length;
  const churnedCount = installs.filter(i => i.status === 'Churned').length;

  const handleExport = () => {
      const data = installs.map(i => ({
          DeviceId: i.deviceId,
          Platform: i.platform,
          Version: i.appVersion,
          InstalledOn: new Date(i.installDate).toLocaleString(),
          LastActive: new Date(i.lastActive).toLocaleString(),
          Status: i.status
      }));
      db.exportToCSV(data, 'fameup_app_analytics');
  };

  const StatCard = ({ title, value, color, icon: Icon }: any) => (
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between">
          <div>
              <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">{title}</p>
              <p className={`text-3xl font-extrabold mt-1 ${color}`}>{value}</p>
          </div>
          <div className={`p-3 rounded-full bg-opacity-10 ${color.replace('text-', 'bg-')}`}>
              <Icon className={`w-6 h-6 ${color}`} />
          </div>
      </div>
  );

  return (
    <div className="space-y-8 animate-fade-in">
        <div className="flex justify-between items-center">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">App Analytics (Real-Time)</h2>
                <p className="text-gray-500 text-sm">Track Android installs and user activity.</p>
            </div>
            <button onClick={handleExport} className="flex items-center bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-indigo-700 shadow-sm">
                <Download className="w-4 h-4 mr-2"/> Export Data
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="Total Installs" value={installs.length} color="text-indigo-600" icon={Smartphone} />
            <StatCard title="Online Now" value={onlineCount} color="text-green-600" icon={Activity} />
            <StatCard title="Active (24h)" value={activeCount} color="text-blue-600" icon={Clock} />
            <StatCard title="Churned (>30d)" value={churnedCount} color="text-red-500" icon={AlertTriangle} />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
                <h3 className="font-bold text-gray-800">Device List</h3>
                <div className="text-xs text-gray-500 flex items-center">
                    <span className="w-2 h-2 rounded-full bg-green-500 mr-1"></span> Online (5m)
                    <span className="w-2 h-2 rounded-full bg-gray-400 mx-1 ml-3"></span> Active
                    <span className="w-2 h-2 rounded-full bg-red-400 mx-1 ml-3"></span> Churned
                </div>
            </div>
            
            {loading ? (
                <div className="p-10 text-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div></div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Device ID</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Installed</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Last Active</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Version</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200 text-sm">
                            {installs.map(item => (
                                <tr key={item.deviceId} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 font-mono text-gray-600 text-xs">
                                        {item.deviceId}
                                        <div className="text-[10px] text-gray-400 uppercase">{item.platform}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded text-xs font-bold flex w-fit items-center ${
                                            item.status === 'Online' ? 'bg-green-100 text-green-700' :
                                            item.status === 'Churned' ? 'bg-red-100 text-red-700' :
                                            'bg-gray-100 text-gray-700'
                                        }`}>
                                            <span className={`w-1.5 h-1.5 rounded-full mr-2 ${
                                                item.status === 'Online' ? 'bg-green-500' :
                                                item.status === 'Churned' ? 'bg-red-500' : 'bg-gray-500'
                                            }`}></span>
                                            {item.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-500">
                                        {new Date(item.installDate).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 font-medium text-gray-900">
                                        {new Date(item.lastActive).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4 text-gray-500">
                                        v{item.appVersion}
                                    </td>
                                </tr>
                            ))}
                            {installs.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-gray-400">No app installs detected yet.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    </div>
  );
}