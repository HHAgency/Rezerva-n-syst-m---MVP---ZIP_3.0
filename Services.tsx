
import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/Admin/Layout';
import { getServices, addService, deleteService } from '../services/mockDb';
import { Service } from '../types';
import { Plus, Trash2, Edit2, DollarSign, Clock } from 'lucide-react';

export const ServicesPage = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [showModal, setShowModal] = useState(false);
  
  // New Service Form State
  const [newName, setNewName] = useState('');
  const [newDuration, setNewDuration] = useState(30);
  const [newPrice, setNewPrice] = useState(0);

  const fetchServices = () => getServices().then(setServices);

  useEffect(() => {
    fetchServices();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await addService({
      name: newName,
      durationMinutes: Number(newDuration),
      price: Number(newPrice),
      description: 'Popis služby...'
    });
    setShowModal(false);
    setNewName('');
    fetchServices();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Opravdu chcete smazat tuto službu?')) {
      await deleteService(id);
      fetchServices();
    }
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Správa služeb</h2>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} className="mr-2" />
          Nová služba
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-500 text-sm">
            <tr>
              <th className="px-6 py-4 font-medium">Název služby</th>
              <th className="px-6 py-4 font-medium">Délka</th>
              <th className="px-6 py-4 font-medium">Cena</th>
              <th className="px-6 py-4 font-medium text-right">Akce</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {services.map(s => (
              <tr key={s.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-800">{s.name}</td>
                <td className="px-6 py-4 text-gray-600 flex items-center">
                    <Clock size={16} className="mr-2 text-gray-400"/>
                    {s.durationMinutes} min
                </td>
                <td className="px-6 py-4 text-gray-600">
                    {s.price} Kč
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => handleDelete(s.id)} className="text-red-500 hover:text-red-700 p-2">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {services.length === 0 && (
          <div className="p-8 text-center text-gray-500">Zatím žádné služby. Přidejte první.</div>
        )}
      </div>

      {/* Simple Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-xl font-bold mb-4">Nová služba</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Název</label>
                <input 
                  autoFocus
                  type="text" 
                  required
                  className="w-full border rounded-lg p-2 bg-white" 
                  value={newName} 
                  onChange={e => setNewName(e.target.value)} 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Délka (min)</label>
                    <input 
                    type="number" 
                    required
                    className="w-full border rounded-lg p-2 bg-white" 
                    value={newDuration} 
                    onChange={e => setNewDuration(Number(e.target.value))} 
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Cena (Kč)</label>
                    <input 
                    type="number" 
                    className="w-full border rounded-lg p-2 bg-white" 
                    value={newPrice} 
                    onChange={e => setNewPrice(Number(e.target.value))} 
                    />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Zrušit</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Uložit</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
