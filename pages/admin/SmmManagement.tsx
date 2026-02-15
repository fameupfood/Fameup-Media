import React, { useEffect, useState } from 'react';
import { db } from '../../services/database';
import { SmmOrder, OrderStatus, SmmService } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { Clock, CheckCircle, XCircle, Edit, Save, List, Plus, Zap, ToggleLeft, ToggleRight, RotateCcw } from 'lucide-react';

export default function SmmManagement() {
  const { formatPrice } = useAuth();
  const [orders, setOrders] = useState<SmmOrder[]>([]);
  const [services, setServices] = useState<SmmService[]>([]);
  
  // Add Service State
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceCategory, setNewServiceCategory] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  // Edit Order State
  const [editingOrder, setEditingOrder] = useState<string | null>(null);
  const [editQty, setEditQty] = useState<number | ''>(0);

  useEffect(() => {
    const unsubOrders = db.subscribeToOrders(setOrders);
    const unsubServices = db.subscribeToServices(setServices);
    return () => {
        unsubOrders();
        unsubServices();
    };
  }, []);

  const handleStatusUpdate = async (order: SmmOrder, status: OrderStatus) => {
    if (status === OrderStatus.CANCELLED) {
        if(window.confirm(`Cancel order for ${order.userEmail}? \n\nThis will simply mark the order as Cancelled.`)) {
            await db.cancelAndRefundOrder(order.id, order.userId, order.cost);
            alert("Order marked as Cancelled.");
            return;
        }
    }
    await db.updateOrderStatus(order.id, status);
  };

  const startEdit = (order: SmmOrder) => {
      setEditingOrder(order.id);
      setEditQty(order.quantity);
  };

  const saveEdit = async (order: SmmOrder) => {
      // Recalculate cost based on new qty
      const qty = Number(editQty) || 0;
      const service = services.find(s => s.id === order.serviceId);
      if(service) {
          const newCost = (service.pricePer1k * qty) / 1000;
          await db.updateOrderDetails(order.id, { quantity: qty, cost: newCost });
          setEditingOrder(null);
      }
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    try {
      await db.addService(newServiceName, newServiceCategory, Number(newServicePrice));
      setMsg('Service added!');
      setNewServiceName('');
      setNewServiceCategory('');
      setNewServicePrice('');
    } catch (err: any) {
      setMsg('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleService = async (service: SmmService) => {
      const newState = service.isActive === false ? true : false;
      await db.toggleServiceStatus(service.id, newState);
  };

  const handleQuickAdd = async () => {
      setLoading(true);
      await db.addService('Facebook Likes (Page)', 'Facebook', 250);
      setLoading(false);
  };

  return (
    <div className="space-y-8 animate-fade-in">
        <h2 className="text-2xl font-bold text-gray-800">SMM Panel Control</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Add Service */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-gray-800">Add New Service</h3>
                    <button onClick={handleQuickAdd} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded flex items-center border border-indigo-200">
                        <Zap className="w-3 h-3 mr-1"/> Quick Add FB Likes
                    </button>
                </div>
                <form onSubmit={handleAddService} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input className="border p-2 rounded w-full" placeholder="Service Name" value={newServiceName} onChange={e=>setNewServiceName(e.target.value)} required />
                        <input className="border p-2 rounded w-full" placeholder="Category" value={newServiceCategory} onChange={e=>setNewServiceCategory(e.target.value)} required />
                    </div>
                    <div className="flex flex-col md:flex-row gap-4">
                        <input className="border p-2 rounded flex-1 w-full" type="number" step="0.01" placeholder="Price per 1k (₹)" value={newServicePrice} onChange={e=>setNewServicePrice(e.target.value)} required />
                        <button disabled={loading} className="bg-indigo-600 text-white px-4 py-2 md:py-0 rounded font-medium hover:bg-indigo-700 w-full md:w-auto">Add</button>
                    </div>
                    {msg && <p className="text-green-600 text-sm">{msg}</p>}
                </form>
            </div>

            {/* Service List Summary */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col h-64">
                <h3 className="font-bold text-gray-800 mb-2">Active Services ({services.length})</h3>
                <div className="flex-1 overflow-y-auto">
                    <ul className="space-y-2">
                        {services.map(s => (
                            <li key={s.id} className={`text-sm flex justify-between items-center p-2 rounded ${s.isActive === false ? 'bg-gray-100 opacity-60' : 'bg-gray-50'}`}>
                                <div>
                                    <span className="font-medium">{s.category} - {s.name}</span>
                                    {s.isActive === false && <span className="ml-2 text-xs text-red-500 font-bold">(Inactive)</span>}
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="font-bold text-green-700">{formatPrice(s.pricePer1k)}</span>
                                    <button onClick={() => toggleService(s)} className="text-gray-500 hover:text-indigo-600">
                                        {s.isActive === false ? <ToggleLeft className="w-6 h-6 text-gray-400"/> : <ToggleRight className="w-6 h-6 text-green-500"/>}
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
             <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase whitespace-nowrap">User</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase whitespace-nowrap">Service</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase whitespace-nowrap">Link</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase whitespace-nowrap">Qty / Cost</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase whitespace-nowrap">Status</th>
                            <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase whitespace-nowrap">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {orders.map(order => (
                            <tr key={order.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 text-xs text-gray-500 whitespace-nowrap">{order.userEmail}</td>
                                <td className="px-6 py-4 text-sm font-medium min-w-[150px]">{order.serviceName}</td>
                                <td className="px-6 py-4 text-xs text-blue-500 max-w-[150px] truncate">{order.link}</td>
                                <td className="px-6 py-4 text-sm whitespace-nowrap">
                                    {editingOrder === order.id ? (
                                        <div className="flex items-center gap-1">
                                            <input type="number" className="w-16 border rounded p-1 text-xs" value={editQty} onChange={e=>setEditQty(e.target.value === '' ? '' : Number(e.target.value))} />
                                            <button onClick={() => saveEdit(order)} className="text-green-600"><Save size={16}/></button>
                                        </div>
                                    ) : (
                                        <span>
                                            <span className="font-bold">{order.quantity}</span> <span className="text-gray-400">/</span> {formatPrice(order.cost)}
                                        </span>
                                    )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 py-1 text-xs font-bold rounded-full border ${
                                        order.status === 'COMPLETED' ? 'bg-green-50 text-green-700 border-green-200' :
                                        order.status === 'PROCESSING' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                        order.status === 'CANCELLED' ? 'bg-red-50 text-red-700 border-red-200' :
                                        'bg-yellow-50 text-yellow-700 border-yellow-200'
                                    }`}>{order.status}</span>
                                </td>
                                <td className="px-6 py-4 text-right space-x-1 flex justify-end whitespace-nowrap">
                                    {order.status !== 'CANCELLED' && order.status !== 'COMPLETED' && (
                                        <button onClick={() => startEdit(order)} className="text-gray-500 hover:text-indigo-600 p-1" title="Edit Qty"><Edit size={16}/></button>
                                    )}
                                    <button onClick={() => handleStatusUpdate(order, OrderStatus.PROCESSING)} className="text-blue-600 hover:bg-blue-50 p-1 rounded" title="Mark Processing"><Clock size={16}/></button>
                                    <button onClick={() => handleStatusUpdate(order, OrderStatus.COMPLETED)} className="text-green-600 hover:bg-green-50 p-1 rounded" title="Mark Completed"><CheckCircle size={16}/></button>
                                    {order.status !== OrderStatus.CANCELLED && (
                                        <button onClick={() => handleStatusUpdate(order, OrderStatus.CANCELLED)} className="text-red-600 hover:bg-red-50 p-1 rounded" title="Cancel Order"><RotateCcw size={16}/></button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
             </div>
        </div>
    </div>
  );
}