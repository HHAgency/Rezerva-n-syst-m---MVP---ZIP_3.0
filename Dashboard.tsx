import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/Admin/Layout';
import { getBookings, getServices } from '../services/mockDb';
import { Booking, BookingStatus } from '../types';
import { CalendarCheck, Clock, TrendingUp, AlertCircle } from 'lucide-react';

export const Dashboard = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBookings().then(setBookings).finally(() => setLoading(false));
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const todaysBookings = bookings.filter(b => b.date === today && b.status === BookingStatus.CONFIRMED);
  const totalBookings = bookings.length;

  return (
    <AdminLayout>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Přehled</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Dnešní rezervace</p>
              <h3 className="text-3xl font-bold text-gray-800 mt-2">{todaysBookings.length}</h3>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <CalendarCheck size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Celkem rezervací</p>
              <h3 className="text-3xl font-bold text-gray-800 mt-2">{totalBookings}</h3>
            </div>
            <div className="p-3 bg-green-50 text-green-600 rounded-lg">
              <TrendingUp size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Čekající na potvrzení</p>
              <h3 className="text-3xl font-bold text-gray-800 mt-2">0</h3>
            </div>
            <div className="p-3 bg-orange-50 text-orange-600 rounded-lg">
              <AlertCircle size={24} />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="font-bold text-gray-800">Nadcházející rezervace</h3>
          <button className="text-sm text-blue-600 font-medium hover:underline">Zobrazit vše</button>
        </div>
        <div className="divide-y divide-gray-100">
          {bookings.length === 0 ? (
            <div className="p-6 text-center text-gray-500">Zatím žádné rezervace.</div>
          ) : (
            bookings.slice(0, 5).map((booking) => (
              <div key={booking.id} className="p-4 px-6 hover:bg-gray-50 transition-colors flex justify-between items-center">
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold mr-4">
                    {booking.customerName.charAt(0)}
                  </div>
                  <div>
                    <div className="font-medium text-gray-800">{booking.customerName}</div>
                    <div className="text-sm text-gray-500">{booking.customerPhone}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-gray-800">{booking.date}</div>
                  <div className="text-sm text-blue-600 flex items-center justify-end">
                    <Clock size={14} className="mr-1" />
                    {booking.startTime} - {booking.endTime}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AdminLayout>
  );
};