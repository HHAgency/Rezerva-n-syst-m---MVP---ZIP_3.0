
import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/Admin/Layout';
import { getBookings, getServices, cancelBooking, getBlockedTimes, addBlockedTime, deleteBlockedTime, updateBooking } from '../services/mockDb';
import { Booking, BookingStatus, Service, BlockedTime } from '../types';
import { Calendar as CalendarIcon, Clock, XCircle, User, CheckCircle, Ban, Filter, Edit, Plus } from 'lucide-react';

export const CalendarPage = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [blockedTimes, setBlockedTimes] = useState<BlockedTime[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering
  const [filterStatus, setFilterStatus] = useState<'ALL' | BookingStatus>('ALL');

  // Modals
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockForm, setBlockForm] = useState({ date: '', start: '12:00', end: '13:00', reason: 'Oběd' });
  
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);

  const fetchData = async () => {
    setLoading(true);
    const [bData, sData, blockData] = await Promise.all([getBookings(), getServices(), getBlockedTimes()]);
    
    // Sort bookings by date and time
    const sorted = bData.sort((a, b) => {
        const dateA = new Date(`${a.date}T${a.startTime}`);
        const dateB = new Date(`${b.date}T${b.startTime}`);
        return dateA.getTime() - dateB.getTime();
    });
    setBookings(sorted);
    setServices(sData);
    setBlockedTimes(blockData);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCancel = async (id: string) => {
    if (window.confirm('Opravdu chcete zrušit tuto rezervaci?')) {
      await cancelBooking(id);
      fetchData();
    }
  };

  const handleBlockTime = async (e: React.FormEvent) => {
      e.preventDefault();
      await addBlockedTime({
          date: blockForm.date,
          startTime: blockForm.start,
          endTime: blockForm.end,
          reason: blockForm.reason
      });
      setShowBlockModal(false);
      fetchData();
  };

  const handleEditBooking = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!editingBooking) return;
      await updateBooking(editingBooking.id, {
          date: editingBooking.date,
          startTime: editingBooking.startTime,
          serviceId: editingBooking.serviceId,
          note: editingBooking.note
      });
      setEditingBooking(null);
      fetchData();
  };

  const handleDeleteBlock = async (id: string) => {
      if(window.confirm('Odstranit blokaci?')) {
          await deleteBlockedTime(id);
          fetchData();
      }
  };

  const getServiceName = (id: string) => services.find(s => s.id === id)?.name || 'Neznámá služba';

  const filteredBookings = filterStatus === 'ALL' 
    ? bookings 
    : bookings.filter(b => b.status === filterStatus);

  const groupItemsByDate = () => {
    const groups: Record<string, { bookings: Booking[], blocks: BlockedTime[] }> = {};
    
    // Initialize with booking dates
    filteredBookings.forEach(b => {
      if (!groups[b.date]) groups[b.date] = { bookings: [], blocks: [] };
      groups[b.date].bookings.push(b);
    });

    // Add blocked dates
    blockedTimes.forEach(b => {
        if (!groups[b.date]) groups[b.date] = { bookings: [], blocks: [] };
        groups[b.date].blocks.push(b);
    });

    return groups;
  };

  const grouped = groupItemsByDate();
  const sortedDates = Object.keys(grouped).sort();

  return (
    <AdminLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Kalendář rezervací</h2>
        
        <div className="flex gap-2">
            <div className="relative">
                <Filter className="absolute left-3 top-2.5 text-gray-400" size={16}/>
                <select 
                    className="pl-9 pr-4 py-2 border rounded-lg bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value as any)}
                >
                    <option value="ALL">Všechny stavy</option>
                    <option value={BookingStatus.CONFIRMED}>Potvrzené</option>
                    <option value={BookingStatus.CANCELLED}>Zrušené</option>
                </select>
            </div>
            
            <button 
                onClick={() => setShowBlockModal(true)}
                className="bg-gray-800 text-white px-4 py-2 rounded-lg flex items-center hover:bg-gray-700 transition-colors text-sm"
            >
                <Ban size={16} className="mr-2" />
                Blokovat čas
            </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-500">Načítám rezervace...</div>
      ) : sortedDates.length === 0 ? (
        <div className="bg-white p-12 rounded-xl text-center shadow-sm border border-gray-200">
          <CalendarIcon size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-800">Žádné položky</h3>
          <p className="text-gray-500">Zatím zde nejsou žádné rezervace ani blokace.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {sortedDates.map(date => (
            <div key={date}>
              <h3 className="text-lg font-bold text-gray-700 mb-3 flex items-center bg-gray-200 px-3 py-1 rounded w-fit">
                <CalendarIcon size={18} className="mr-2" />
                {new Date(date).toLocaleDateString('cs-CZ', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </h3>
              
              <div className="space-y-2">
                {/* Blocked Times */}
                {grouped[date].blocks.map(block => (
                    <div key={block.id} className="bg-red-50 border-l-4 border-red-400 p-3 rounded-r-md flex justify-between items-center">
                        <div className="flex items-center text-red-700">
                            <Ban size={16} className="mr-2"/>
                            <span className="font-bold text-sm mr-2">{block.startTime} - {block.endTime}</span>
                            <span className="text-sm">Blokováno: {block.reason}</span>
                        </div>
                        <button onClick={() => handleDeleteBlock(block.id)} className="text-red-400 hover:text-red-700">
                            <XCircle size={18} />
                        </button>
                    </div>
                ))}

                {/* Bookings */}
                {grouped[date].bookings.map(booking => (
                  <div key={booking.id} className={`bg-white border rounded-xl p-4 hover:shadow-md transition-all ${booking.status === BookingStatus.CANCELLED ? 'opacity-60 bg-gray-50' : 'border-gray-200'}`}>
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      
                      {/* Time & Status */}
                      <div className="flex items-center min-w-[150px]">
                        <div className={`p-2 rounded-lg mr-4 ${booking.status === BookingStatus.CANCELLED ? 'bg-gray-100 text-gray-500' : 'bg-blue-50 text-blue-600'}`}>
                          <Clock size={20} />
                        </div>
                        <div>
                          <div className="font-bold text-lg text-gray-800">{booking.startTime} - {booking.endTime}</div>
                          <div className={`text-xs font-bold uppercase tracking-wider ${
                            booking.status === BookingStatus.CONFIRMED ? 'text-green-600' : 
                            booking.status === BookingStatus.CANCELLED ? 'text-red-500' : 'text-gray-500'
                          }`}>
                            {booking.status === BookingStatus.CONFIRMED ? 'Potvrzeno' : 
                             booking.status === BookingStatus.CANCELLED ? 'Zrušeno' : booking.status}
                          </div>
                        </div>
                      </div>

                      {/* Customer Info */}
                      <div className="flex-1">
                        <div className="flex items-center mb-1">
                            <span className="font-semibold text-gray-900 mr-2">{booking.customerName}</span>
                            <span className="text-sm text-gray-500">({booking.customerPhone})</span>
                        </div>
                        <div className="text-sm text-gray-600 mb-1">{getServiceName(booking.serviceId)}</div>
                        {booking.note && (
                            <div className="text-xs text-gray-500 italic bg-gray-50 p-1 rounded inline-block">"{booking.note}"</div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                         {booking.status === BookingStatus.CONFIRMED && (
                             <>
                                <button 
                                    onClick={() => setEditingBooking(booking)}
                                    className="flex items-center text-sm text-blue-600 hover:bg-blue-50 px-3 py-2 rounded-lg transition-colors border border-transparent hover:border-blue-100"
                                >
                                    <Edit size={16} className="mr-2" />
                                    Upravit
                                </button>
                                <button 
                                    onClick={() => handleCancel(booking.id)}
                                    className="flex items-center text-sm text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg transition-colors border border-transparent hover:border-red-100"
                                >
                                    <XCircle size={16} className="mr-2" />
                                    Zrušit
                                </button>
                             </>
                         )}
                         {booking.status === BookingStatus.CANCELLED && (
                             <span className="flex items-center text-sm text-gray-400 px-3 py-2">
                                <XCircle size={16} className="mr-2" />
                                Zrušeno
                             </span>
                         )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Block Time Modal */}
      {showBlockModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl">
                  <h3 className="text-xl font-bold mb-4 flex items-center"><Ban className="mr-2 text-red-500"/> Blokovat termín</h3>
                  <form onSubmit={handleBlockTime} className="space-y-4">
                      <div>
                          <label className="block text-sm font-medium mb-1">Datum</label>
                          <input type="date" required className="w-full border rounded-lg p-2 bg-white" 
                              value={blockForm.date} onChange={e => setBlockForm({...blockForm, date: e.target.value})} />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">Od</label>
                            <input type="time" required className="w-full border rounded-lg p-2 bg-white" 
                                value={blockForm.start} onChange={e => setBlockForm({...blockForm, start: e.target.value})} />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">Do</label>
                            <input type="time" required className="w-full border rounded-lg p-2 bg-white" 
                                value={blockForm.end} onChange={e => setBlockForm({...blockForm, end: e.target.value})} />
                          </div>
                      </div>
                      <div>
                          <label className="block text-sm font-medium mb-1">Důvod</label>
                          <input type="text" placeholder="Oběd, Dovolená..." required className="w-full border rounded-lg p-2 bg-white" 
                              value={blockForm.reason} onChange={e => setBlockForm({...blockForm, reason: e.target.value})} />
                      </div>
                      <div className="flex justify-end gap-2 mt-6">
                          <button type="button" onClick={() => setShowBlockModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Zrušit</button>
                          <button type="submit" className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700">Blokovat</button>
                      </div>
                  </form>
              </div>
          </div>
      )}

      {/* Edit Booking Modal */}
      {editingBooking && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl">
                  <h3 className="text-xl font-bold mb-4 flex items-center"><Edit className="mr-2 text-blue-500"/> Upravit rezervaci</h3>
                  <form onSubmit={handleEditBooking} className="space-y-4">
                      <div>
                          <label className="block text-sm font-medium mb-1">Datum</label>
                          <input type="date" required className="w-full border rounded-lg p-2 bg-white" 
                              value={editingBooking.date} 
                              onChange={e => setEditingBooking({...editingBooking, date: e.target.value})} />
                      </div>
                      <div>
                          <label className="block text-sm font-medium mb-1">Čas začátku</label>
                          <input type="time" required className="w-full border rounded-lg p-2 bg-white" 
                              value={editingBooking.startTime} 
                              onChange={e => setEditingBooking({...editingBooking, startTime: e.target.value})} />
                      </div>
                      <div>
                          <label className="block text-sm font-medium mb-1">Služba</label>
                          <select className="w-full border rounded-lg p-2 bg-white"
                              value={editingBooking.serviceId}
                              onChange={e => setEditingBooking({...editingBooking, serviceId: e.target.value})}
                          >
                              {services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                          </select>
                      </div>
                      <div>
                          <label className="block text-sm font-medium mb-1">Poznámka</label>
                          <textarea className="w-full border rounded-lg p-2 bg-white" 
                              value={editingBooking.note || ''} 
                              onChange={e => setEditingBooking({...editingBooking, note: e.target.value})} />
                      </div>
                      <div className="flex justify-end gap-2 mt-6">
                          <button type="button" onClick={() => setEditingBooking(null)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Zrušit</button>
                          <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Uložit změny</button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </AdminLayout>
  );
};
