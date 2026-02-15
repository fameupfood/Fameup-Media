import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../services/database';
import { SmmService, SmmOrder, OrderStatus, UserRole } from '../types';
import { ShoppingCart, Clock, CheckCircle, XCircle, Settings, List, Plus } from 'lucide-react';

export default function SMMPanel() {
  const { user, formatPrice } = useAuth();
  const [services, setServices] = useState<SmmService[]>([]);
  const [orders, setOrders] = useState<SmmOrder[]>([]);
  const [selectedService, setSelectedService] = useState('');
  const [link, setLink] = useState('');
  const [quantity, setQuantity] = useState<number | ''>('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  // Admin
  const [newSvcName, setNewSvcName] = useState('');
  const [newSvcCat, setNewSvcCat] = useState('');
  const [newSvcPrice, setNewSvcPrice] = useState('');

  const isAdmin = user?.role === UserRole.ADMIN;

  useEffect(() => {
    const unsubSvc = db.subscribeToServices(setServices);
    const unsubOrd = db.subscribeToOrders((all) => setOrders(isAdmin ? all : all.filter(o => o.userId === user?.id)));
    return () => { unsubSvc(); unsubOrd(); };
  }, [user, isAdmin]);

  const handleOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (quantity === '' || quantity <= 0) {
        setMessage('Please enter a valid quantity.');
        return;
    }
    setLoading(true);
    setMessage('');
    try {
      await db.placeOrder(user.id, selectedService, Number(quantity), link);
      setMessage('Order submitted! Please make payment manually to Admin to process.');
      setLink('');
      setQuantity('');
    } catch (err: any) { setMessage(err.message); } 
    finally { setLoading(false); }
  };

  const handleAddService = async (e: React.FormEvent) => {
      e.preventDefault();
      if(!isAdmin) return;
      await db.addService(newSvcName, newSvcCat, Number(newSvcPrice));
      setNewSvcName(''); setNewSvcCat(''); setNewSvcPrice('');
  };

  const handleStatus = async (id: string, st: OrderStatus) => {
      await db.updateOrderStatus(id, st);
  };

  const selectedSrvDetails = services.find(s => s.id === selectedService);
  const cost = selectedSrvDetails && quantity !== '' ? ((selectedSrvDetails.pricePer1k * quantity) / 1000) : 0;

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-800">SMM Panel</h2>

        {isAdmin && (
            <div className="bg-white p-6 rounded-xl border">
                <h3 className="font-bold mb-4">Add Service</h3>
                <form onSubmit={handleAddService} className="flex flex-col md:flex-row gap-2">
                    <input className="border p-2 rounded flex-1" placeholder="Name" value={newSvcName} onChange={e=>setNewSvcName(e.target.value)}/>
                    <input className="border p-2 rounded w-full md:w-32" placeholder="Cat" value={newSvcCat} onChange={e=>setNewSvcCat(e.target.value)}/>
                    <input className="border p-2 rounded w-full md:w-24" placeholder="₹ Price" value={newSvcPrice} onChange={e=>setNewSvcPrice(e.target.value)}/>
                    <button className="bg-indigo-600 text-white px-4 py-2 rounded font-bold"><Plus/></button>
                </form>
            </div>
        )}

        {!isAdmin && (
            <div className="bg-white p-6 rounded-xl border shadow-sm">
                <h3 className="font-bold text-lg mb-4 flex items-center"><ShoppingCart className="w-5 h-5 mr-2"/> New Order</h3>
                <form onSubmit={handleOrder} className="space-y-4">
                    <select required className="w-full border p-2 rounded" value={selectedService} onChange={e=>setSelectedService(e.target.value)}>
                        <option value="">-- Select Service --</option>
                        {services.map(s => <option key={s.id} value={s.id}>{s.category} | {s.name} - {formatPrice(s.pricePer1k)}/1k</option>)}
                    </select>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input required className="border p-2 rounded w-full" placeholder="Link" value={link} onChange={e=>setLink(e.target.value)}/>
                        <input 
                            required 
                            type="number" 
                            className="border p-2 rounded placeholder-gray-400 text-gray-900 w-full" 
                            placeholder="Enter quantity"
                            value={quantity} 
                            onChange={e => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                        />
                    </div>
                    <div className="flex flex-col md:flex-row justify-between items-center pt-4 gap-4">
                        <span className="font-bold text-xl text-indigo-600">Total: {formatPrice(cost)}</span>
                        <button disabled={loading} className="bg-indigo-600 text-white px-8 py-2 rounded font-bold w-full md:w-auto">Submit</button>
                    </div>
                    {message && <p className="text-center text-sm font-bold text-green-600">{message}</p>}
                </form>
            </div>
        )}

        <div className="bg-white rounded-xl border overflow-hidden">
            <div className="p-4 bg-gray-50 border-b font-bold">Recent Orders</div>
            <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                    <thead className="bg-white text-left"><tr><th className="p-3 whitespace-nowrap">Service</th><th className="p-3 whitespace-nowrap">Link</th><th className="p-3 whitespace-nowrap">Cost</th><th className="p-3 whitespace-nowrap">Status</th>{isAdmin && <th className="p-3 whitespace-nowrap">Action</th>}</tr></thead>
                    <tbody className="divide-y">
                        {orders.map(o => (
                            <tr key={o.id}>
                                <td className="p-3 min-w-[150px]">{o.serviceName}</td>
                                <td className="p-3 text-blue-500 truncate max-w-[150px]">{o.link}</td>
                                <td className="p-3 font-bold">{formatPrice(o.cost)}</td>
                                <td className="p-3"><span className={`px-2 py-1 rounded text-xs font-bold ${o.status==='COMPLETED'?'bg-green-100 text-green-700':'bg-yellow-100 text-yellow-700'}`}>{o.status}</span></td>
                                {isAdmin && (
                                    <td className="p-3 flex gap-1">
                                        <button onClick={()=>handleStatus(o.id, OrderStatus.PROCESSING)} className="p-1 text-blue-600"><Clock size={16}/></button>
                                        <button onClick={()=>handleStatus(o.id, OrderStatus.COMPLETED)} className="p-1 text-green-600"><CheckCircle size={16}/></button>
                                        <button onClick={()=>handleStatus(o.id, OrderStatus.CANCELLED)} className="p-1 text-red-600"><XCircle size={16}/></button>
                                    </td>
                                )}
                            </tr>
                        ))}
                        {orders.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-gray-400">No orders.</td></tr>}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
  );
}