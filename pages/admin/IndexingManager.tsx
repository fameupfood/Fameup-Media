
import React, { useEffect, useState } from 'react';
import { db } from '../../services/database';
import { IndexingRequest, PlatformSettings } from '../../types';
import { Globe, RefreshCw, CheckCircle, XCircle, Clock, Play, Trash2, Power } from 'lucide-react';

export default function IndexingManager() {
  const [requests, setRequests] = useState<IndexingRequest[]>([]);
  const [settings, setSettings] = useState<PlatformSettings>({ allowRegistration: true, maintenanceMode: false, autoIndexing: true });
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);

  useEffect(() => {
    const unsubQueue = db.subscribeToIndexingQueue(setRequests);
    const unsubSettings = db.subscribeToSettings(setSettings);
    setLoading(false);
    return () => { unsubQueue(); unsubSettings(); };
  }, []);

  const pending = requests.filter(r => r.status === 'PENDING');
  const submitted = requests.filter(r => r.status === 'SUBMITTED');
  const failed = requests.filter(r => r.status === 'FAILED');

  const toggleAutoIndex = async () => {
      await db.updateSettings({ ...settings, autoIndexing: !settings.autoIndexing });
  };

  const handleClear = async () => {
      if(confirm("Clear all indexing logs? Pending requests will be lost.")) {
          await db.clearIndexingQueue();
      }
  };

  const handleRetry = async (id: string) => {
      await db.retryIndexingRequest(id);
  };

  const handleSeed = async () => {
      if(confirm("Queue standard pages (Home, About, etc.) for indexing?")) {
          const pages = [
              'https://fameupmedia.com/',
              'https://fameupmedia.com/about',
              'https://fameupmedia.com/verified-creators',
              'https://fameupmedia.com/blog',
              'https://fameupmedia.com/contact'
          ];
          for(const p of pages) {
              await db.queueIndexingRequest(p, 'PAGE');
          }
      }
  };

  // Simulation Logic for Demo Purposes (Since actual Google API requires Backend)
  const simulateProcessing = async () => {
      setSimulating(true);
      const batch = pending.slice(0, 5); // Process 5 at a time
      
      for(const req of batch) {
          // Fake delay
          await new Promise(r => setTimeout(r, 800));
          // Mock success
          await db.markIndexingComplete(req.id, true, 200);
      }
      setSimulating(false);
      alert(`Processed ${batch.length} requests (Simulation). \nTo run real indexing, please start the Node.js backend worker.`);
  };

  return (
    <div className="space-y-8 animate-fade-in">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
                <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                    <Globe className="w-6 h-6 mr-2 text-indigo-600"/>
                    Google Indexing Manager
                </h2>
                <p className="text-gray-500 text-sm">Automated URL submission to Google Search Console.</p>
            </div>
            <div className="flex gap-2">
                <button 
                    onClick={toggleAutoIndex}
                    className={`flex items-center px-4 py-2 rounded-lg font-bold text-sm border transition-colors ${settings.autoIndexing ? 'bg-green-100 text-green-700 border-green-200' : 'bg-gray-100 text-gray-600 border-gray-200'}`}
                >
                    <Power className="w-4 h-4 mr-2"/>
                    Auto-Index: {settings.autoIndexing ? 'ON' : 'OFF'}
                </button>
                <button onClick={handleSeed} className="flex items-center bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-bold text-sm hover:bg-gray-50">
                    Seed Pages
                </button>
            </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl border border-blue-100 shadow-sm flex justify-between items-center">
                <div>
                    <p className="text-xs text-blue-500 font-bold uppercase">Queue Pending</p>
                    <p className="text-3xl font-extrabold text-gray-900">{pending.length}</p>
                </div>
                <div className="bg-blue-50 p-3 rounded-full"><Clock className="w-6 h-6 text-blue-500"/></div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-green-100 shadow-sm flex justify-between items-center">
                <div>
                    <p className="text-xs text-green-600 font-bold uppercase">Submitted Today</p>
                    <p className="text-3xl font-extrabold text-gray-900">{submitted.length}</p>
                </div>
                <div className="bg-green-50 p-3 rounded-full"><CheckCircle className="w-6 h-6 text-green-600"/></div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-red-100 shadow-sm flex justify-between items-center">
                <div>
                    <p className="text-xs text-red-500 font-bold uppercase">Failed / Error</p>
                    <p className="text-3xl font-extrabold text-gray-900">{failed.length}</p>
                </div>
                <div className="bg-red-50 p-3 rounded-full"><XCircle className="w-6 h-6 text-red-500"/></div>
            </div>
        </div>

        {/* Main Interface */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
                <h3 className="font-bold text-gray-800">Request Queue</h3>
                <div className="flex gap-2">
                    <button 
                        onClick={simulateProcessing} 
                        disabled={simulating || pending.length === 0}
                        className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-indigo-700 disabled:opacity-50 flex items-center"
                    >
                        {simulating ? <RefreshCw className="w-3 h-3 mr-1 animate-spin"/> : <Play className="w-3 h-3 mr-1"/>}
                        {simulating ? 'Processing...' : 'Run Processor (Sim)'}
                    </button>
                    <button onClick={handleClear} className="bg-white border border-red-200 text-red-600 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-red-50 flex items-center">
                        <Trash2 className="w-3 h-3 mr-1"/> Clear
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">URL</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Type</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Requested</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Response</th>
                            <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase">Action</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {requests.map(req => (
                            <tr key={req.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 max-w-xs truncate font-mono text-xs text-indigo-600">
                                    <a href={req.url} target="_blank" rel="noreferrer" className="hover:underline">{req.url}</a>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs font-bold">{req.type}</span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                                        req.status === 'SUBMITTED' ? 'bg-green-100 text-green-700' :
                                        req.status === 'FAILED' ? 'bg-red-100 text-red-700' :
                                        'bg-blue-100 text-blue-700'
                                    }`}>
                                        {req.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-gray-500 text-xs">
                                    {new Date(req.requestedAt).toLocaleString()}
                                </td>
                                <td className="px-6 py-4 text-xs">
                                    {req.responseCode ? (
                                        <span className={req.responseCode === 200 ? 'text-green-600 font-bold' : 'text-red-500 font-bold'}>
                                            HTTP {req.responseCode}
                                        </span>
                                    ) : '-'}
                                    {req.error && <div className="text-red-500 truncate max-w-[100px]" title={req.error}>{req.error}</div>}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    {req.status === 'FAILED' && (
                                        <button onClick={() => handleRetry(req.id)} className="text-indigo-600 hover:underline font-bold text-xs">Retry</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {requests.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-gray-400">Queue is empty.</td></tr>}
                    </tbody>
                </table>
            </div>
        </div>
        
        <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg text-sm text-yellow-800">
            <strong>Note:</strong> The "Run Processor" button above is a simulation for demo purposes. 
            To enable actual Google Indexing, you must run the <code className="bg-yellow-100 px-1 rounded">backend/indexing-worker.js</code> Node.js script provided in the codebase using your Service Account credentials.
        </div>
    </div>
  );
}
