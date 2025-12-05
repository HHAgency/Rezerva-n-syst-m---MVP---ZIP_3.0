import React, { useState, useEffect } from 'react';
import { api } from '../../services/api'; // Use API directly
import { Service, BusinessConfig, DayAvailability } from '../../types';
import { Calendar, Clock, Check, User, ChevronLeft, ChevronRight, AlertCircle, Loader2 } from 'lucide-react';

interface BookingWidgetProps {
  businessId?: string;
}

// Default ID for demo purposes if not passed
const DEMO_BUSINESS_ID = "uuid-of-your-business-from-db";

const formatDate = (date: Date) => date.toISOString().split('T')[0];
const STEPS = ['Služba', 'Datum a Čas', 'Údaje', 'Hotovo'];

export const BookingWidget: React.FC<BookingWidgetProps> = ({ businessId = DEMO_BUSINESS_ID }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Data State
  const [services, setServices] = useState<Service[]>([]);
  const [config, setConfig] = useState<BusinessConfig | null>(null);
  
  // Selections
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null); // YYYY-MM-DD
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  // Month View State
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [slotsForSelectedDay, setSlotsForSelectedDay] = useState<string[]>([]);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', note: '' });
  const [error, setError] = useState('');

  // Initial Load
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [servicesData, configData] = await Promise.all([
            api.getPublicServices(businessId),
            api.getPublicConfig(businessId)
        ]);
        setServices(servicesData);
        setConfig(configData);
      } catch (e) {
        console.error(e);
        setError('Nepodařilo se načíst data. Zkontrolujte businessId.');
      }
      setLoading(false);
    };
    if(businessId) loadData();
  }, [businessId]);

  // Fetch Slots when a specific date is clicked
  useEffect(() => {
      if (selectedDate && selectedService) {
          const fetchSlots = async () => {
              setLoading(true);
              try {
                const slots = await api.getPublicAvailability(businessId, selectedDate, selectedService.id);
                setSlotsForSelectedDay(slots);
              } catch(e) { console.error(e); }
              setLoading(false);
          };
          fetchSlots();
      }
  }, [selectedDate, selectedService, businessId]);

  const primaryColor = config?.primaryColor || '#2563eb';

  const handleServiceSelect = (service: Service) => {
    setSelectedService(service);
    setStep(2);
    setSelectedDate(null);
    setSelectedTime(null);
  };

  const handleDateSelect = (dateStr: string) => {
      // In real backend version, we fetch slots immediately on click, so we assume available until checked
      setSelectedDate(dateStr);
      setSelectedTime(null);
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setStep(3);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService || !selectedTime || !selectedDate) return;

    setLoading(true);
    try {
      await api.createPublicBooking(businessId, {
        serviceId: selectedService.id,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        note: formData.note,
        date: selectedDate,
        startTime: selectedTime,
      });
      setStep(4);
    } catch (err) {
      setError('Rezervaci se nepodařilo vytvořit. Zkuste to prosím znovu.');
    }
    setLoading(false);
  };

  const changeMonth = (delta: number) => {
      const newDate = new Date(currentMonth);
      newDate.setMonth(newDate.getMonth() + delta);
      setCurrentMonth(newDate);
      setSelectedDate(null);
  };

  // --- Simplified Calendar Grid (Without month-availability optimization for MVP) ---
  // In a full implementation, you'd fetch "month availability" endpoint.
  // Here we just render days and let user click to check availability.
  const renderCalendarGrid = () => {
      const year = currentMonth.getFullYear();
      const month = currentMonth.getMonth();
      const firstDayOfMonth = new Date(year, month, 1).getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const startDay = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
      
      const days = [];
      for (let i = 0; i < startDay; i++) days.push(<div key={`empty-${i}`} className="h-10"></div>);

      for (let d = 1; d <= daysInMonth; d++) {
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          const isSelected = selectedDate === dateStr;
          const isPast = new Date(dateStr) < new Date(new Date().setHours(0,0,0,0));

          // Simple logic: Gray if past, Greenish if future (we verify slots on click)
          let bgClass = isPast ? 'bg-gray-100 text-gray-300 cursor-not-allowed' : 'bg-green-50 text-green-800 hover:bg-green-100 cursor-pointer font-bold';
          if (isSelected) bgClass = 'bg-blue-600 text-white';

          days.push(
              <button
                  key={d}
                  disabled={isPast}
                  onClick={() => !isPast && handleDateSelect(dateStr)}
                  className={`h-10 w-full rounded-md flex items-center justify-center text-sm transition-all ${bgClass}`}
                  style={isSelected ? { backgroundColor: primaryColor } : {}}
              >
                  {d}
              </button>
          );
      }

      return (
          <div className="mb-6">
              <div className="flex justify-between items-center mb-4">
                  <button onClick={() => changeMonth(-1)} className="p-1 hover:bg-gray-100 rounded" disabled={currentMonth <= new Date()}>
                      <ChevronLeft size={20} />
                  </button>
                  <span className="font-bold text-gray-800 capitalize">
                      {currentMonth.toLocaleDateString('cs-CZ', { month: 'long', year: 'numeric' })}
                  </span>
                  <button onClick={() => changeMonth(1)} className="p-1 hover:bg-gray-100 rounded">
                      <ChevronRight size={20} />
                  </button>
              </div>
              <div className="grid grid-cols-7 gap-1 mb-2 text-center text-xs text-gray-500 font-medium">
                  {['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'].map(d => <div key={d}>{d}</div>)}
              </div>
              <div className="grid grid-cols-7 gap-2">{days}</div>
          </div>
      );
  };

  const renderStepIndicator = () => (
    <div className="flex justify-between mb-6 px-2">
      {STEPS.map((s, i) => {
        const isActive = step === i + 1;
        const isCompleted = step > i + 1;
        const circleStyle = isCompleted || isActive 
            ? { backgroundColor: primaryColor, color: 'white' } 
            : { backgroundColor: '#e5e7eb', color: '#6b7280' };
        return (
          <div key={i} className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors" style={circleStyle}>
              {isCompleted ? <Check size={16} /> : i + 1}
            </div>
            <span className={`text-xs mt-1 ${isActive ? 'font-medium' : 'text-gray-400'}`}>{s}</span>
          </div>
        );
      })}
    </div>
  );

  const renderServices = () => (
    <div className="space-y-3">
      {services.map(s => (
        <button
          key={s.id}
          onClick={() => handleServiceSelect(s)}
          className="w-full text-left p-4 border rounded-xl bg-white hover:bg-gray-50 transition-all"
          style={{ borderColor: '#e5e7eb' }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = primaryColor; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e5e7eb'; }}
        >
          <div className="flex justify-between items-center">
            <span className="font-semibold text-gray-800">{s.name}</span>
            {config?.showPrices && <span className="font-bold text-gray-900">{s.price} Kč</span>}
          </div>
          <div className="flex items-center text-sm text-gray-500 mt-1">
            <Clock size={14} className="mr-1" /> {s.durationMinutes} min
          </div>
        </button>
      ))}
    </div>
  );

  const renderDateTime = () => (
    <div className="space-y-4">
      {renderCalendarGrid()}
      {selectedDate && (
          <div className="border-t pt-4">
              <h4 className="text-sm font-bold text-gray-700 mb-3">Dostupné časy</h4>
              <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                {loading ? <div className="col-span-3 flex justify-center py-4"><Loader2 className="animate-spin" /></div> : 
                slotsForSelectedDay.length === 0 ? <div className="col-span-3 text-center py-4 text-gray-400 text-sm">Žádné volné časy</div> : (
                    slotsForSelectedDay.map(slot => (
                        <button
                        key={slot}
                        onClick={() => handleTimeSelect(slot)}
                        className="py-2 px-1 text-sm bg-white border border-gray-200 rounded-md hover:text-white transition-colors"
                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = primaryColor; }}
                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'white'; }}
                        >
                        {slot}
                        </button>
                    ))
                )}
              </div>
          </div>
      )}
      <button onClick={() => setStep(1)} className="text-sm text-gray-500 underline mt-2">Zpět</button>
    </div>
  );

  const renderForm = () => (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-4 rounded-lg mb-4 text-sm bg-gray-50 border-l-4" style={{ borderLeftColor: primaryColor }}>
        <div className="font-semibold text-gray-800">{selectedService?.name}</div>
        <div className="text-gray-600">{selectedDate} v {selectedTime}</div>
      </div>
      <input required type="text" placeholder="Jméno" className="w-full p-2 border rounded bg-white" 
        value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
      <input required type="email" placeholder="Email" className="w-full p-2 border rounded bg-white" 
        value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
      <input required type="tel" placeholder="Telefon" className="w-full p-2 border rounded bg-white" 
        value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
      <textarea placeholder="Poznámka" className="w-full p-2 border rounded bg-white" 
        value={formData.note} onChange={e => setFormData({ ...formData, note: e.target.value })} />
      
      <div className="flex gap-3 mt-6">
        <button type="button" onClick={() => setStep(2)} className="flex-1 py-3 bg-gray-100 rounded-lg">Zpět</button>
        <button type="submit" disabled={loading} className="flex-1 py-3 text-white rounded-lg font-bold" style={{ backgroundColor: primaryColor }}>
          {loading ? '...' : 'Rezervovat'}
        </button>
      </div>
    </form>
  );

  return (
    <div className="bg-white w-full max-w-md mx-auto min-h-[500px] flex flex-col font-sans text-gray-800 relative">
      <div className="p-4 border-b flex justify-between items-center">
        <h2 className="text-lg font-bold">Online Rezervace</h2>
        {config?.logoUrl && <img src={config.logoUrl} alt="Logo" className="h-8 object-contain" />}
      </div>
      <div className="p-4 flex-1">
        {step < 4 && renderStepIndicator()}
        {error && <div className="bg-red-50 text-red-600 p-3 rounded mb-4">{error}</div>}
        {step === 1 && renderServices()}
        {step === 2 && renderDateTime()}
        {step === 3 && renderForm()}
        {step === 4 && <div className="text-center py-10"><h3 className="text-2xl font-bold">Hotovo!</h3><p>Potvrzení bylo odesláno.</p></div>}
      </div>
    </div>
  );
};
