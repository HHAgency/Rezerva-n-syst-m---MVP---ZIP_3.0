
import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/Admin/Layout';
import { getBusinessConfig, updateBusinessConfig } from '../services/mockDb';
import { BusinessConfig, WorkingHour } from '../types';
import { Save, Loader2, Clock, DollarSign, Palette, Image as ImageIcon, Upload, Trash2 } from 'lucide-react';

const DAYS_CZ = ['Neděle', 'Pondělí', 'Úterý', 'Středa', 'Čtvrtek', 'Pátek', 'Sobota'];

export const SettingsPage = () => {
  const [config, setConfig] = useState<BusinessConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    getBusinessConfig().then(data => {
      setConfig(data);
      setLoading(false);
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config) return;

    setSaving(true);
    setMessage(null);
    try {
      await updateBusinessConfig(config);
      setMessage({ type: 'success', text: 'Nastavení bylo úspěšně uloženo.' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Chyba při ukládání.' });
    }
    setSaving(false);
  };

  const handleDayChange = (index: number, field: keyof WorkingHour, value: any) => {
    if (!config) return;
    const newHours = [...config.workingHours];
    newHours[index] = { ...newHours[index], [field]: value };
    setConfig({ ...config, workingHours: newHours });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && config) {
          const reader = new FileReader();
          reader.onloadend = () => {
              // Convert file to Base64 string to store it without a backend server
              setConfig({ ...config, logoUrl: reader.result as string });
          };
          reader.readAsDataURL(file);
      }
  };

  const removeLogo = () => {
      if (config) {
          setConfig({ ...config, logoUrl: '' });
      }
  };

  if (loading) return <AdminLayout><div className="flex justify-center p-10"><Loader2 className="animate-spin text-blue-600" /></div></AdminLayout>;
  if (!config) return <AdminLayout>Chyba načítání dat.</AdminLayout>;

  const sortedHoursIndices = [1, 2, 3, 4, 5, 6, 0]; // Po-Ne

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Nastavení podniku</h2>
      </div>

      <form onSubmit={handleSave} className="max-w-3xl">
        {/* Business Info */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Základní údaje</h3>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Název podniku</label>
              <input
                type="text"
                required
                value={config.name}
                onChange={e => setConfig({ ...config, name: e.target.value })}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Odvětví</label>
              <input
                type="text"
                value={config.industry}
                onChange={e => setConfig({ ...config, industry: e.target.value })}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Adresa</label>
              <input
                type="text"
                value={config.address || ''}
                onChange={e => setConfig({ ...config, address: e.target.value })}
                placeholder="Ulice 123, Město"
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
              />
            </div>
          </div>
        </div>

        {/* Branding Settings */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2 flex items-center">
            <Palette size={20} className="mr-2" />
            Vzhled a Branding
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hlavní barva</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={config.primaryColor}
                  onChange={e => setConfig({ ...config, primaryColor: e.target.value })}
                  className="h-10 w-20 p-1 border rounded cursor-pointer bg-white"
                />
                <span className="text-gray-500 text-sm font-mono">{config.primaryColor}</span>
              </div>
              <p className="text-xs text-gray-400 mt-1">Použije se pro tlačítka a zvýraznění ve widgetu.</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Logo</label>
              
              <div className="flex items-start gap-4">
                  {/* Logo Preview */}
                  <div className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50 overflow-hidden relative group">
                      {config.logoUrl ? (
                          <>
                            <img src={config.logoUrl} alt="Logo" className="w-full h-full object-contain" />
                            <button 
                                type="button"
                                onClick={removeLogo}
                                className="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <Trash2 size={20} />
                            </button>
                          </>
                      ) : (
                          <ImageIcon className="text-gray-400" size={32} />
                      )}
                  </div>

                  {/* Upload Button */}
                  <div className="flex-1">
                      <label className="cursor-pointer inline-flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                          <Upload className="mr-2 h-4 w-4" />
                          Nahrát logo
                          <input 
                              type="file" 
                              className="hidden" 
                              accept="image/*"
                              onChange={handleLogoUpload}
                          />
                      </label>
                      <p className="text-xs text-gray-500 mt-2">
                          Doporučeno: PNG nebo JPG, průhledné pozadí.<br/>
                          Max. velikost 2MB.
                      </p>
                  </div>
              </div>
            </div>
          </div>
        </div>

        {/* Display Settings */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2 flex items-center">
            <DollarSign size={20} className="mr-2" />
            Zobrazení Ceny
          </h3>
          <div className="flex items-center">
            <label className="flex items-center cursor-pointer mr-4">
                <input
                    type="checkbox"
                    checked={config.showPrices}
                    onChange={(e) => setConfig({ ...config, showPrices: e.target.checked })}
                    className="sr-only peer"
                />
                <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                <span className="ms-3 text-sm font-medium text-gray-900">Zobrazovat ceny zákazníkům ve widgetu</span>
            </label>
          </div>
        </div>

        {/* Working Hours */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2 flex items-center">
            <Clock size={20} className="mr-2" />
            Otevírací doba
          </h3>
          <div className="space-y-4">
            {sortedHoursIndices.map((dayIndex) => {
              const hourConfig = config.workingHours.find(h => h.dayOfWeek === dayIndex);
              const originalArrayIndex = config.workingHours.findIndex(h => h.dayOfWeek === dayIndex);

              if (!hourConfig || originalArrayIndex === -1) return null;

              return (
                <div key={dayIndex} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div className="w-24 font-medium text-gray-700">{DAYS_CZ[dayIndex]}</div>
                  
                  <div className="flex items-center gap-4 flex-1 justify-end">
                    <label className="flex items-center cursor-pointer mr-4">
                      <input
                        type="checkbox"
                        checked={hourConfig.isOpen}
                        onChange={(e) => handleDayChange(originalArrayIndex, 'isOpen', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      <span className="ms-3 text-sm font-medium text-gray-900">{hourConfig.isOpen ? 'Otevřeno' : 'Zavřeno'}</span>
                    </label>

                    <div className={`flex gap-2 items-center transition-opacity ${hourConfig.isOpen ? 'opacity-100' : 'opacity-30 pointer-events-none'}`}>
                        <input
                            type="time"
                            value={hourConfig.start}
                            onChange={(e) => handleDayChange(originalArrayIndex, 'start', e.target.value)}
                            className="p-1 border border-gray-300 rounded text-sm bg-white"
                        />
                        <span className="text-gray-400">-</span>
                        <input
                            type="time"
                            value={hourConfig.end}
                            onChange={(e) => handleDayChange(originalArrayIndex, 'end', e.target.value)}
                            className="p-1 border border-gray-300 rounded text-sm bg-white"
                        />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Message & Save */}
        <div className="flex items-center justify-between pb-10">
            <div>
                {message && (
                    <span className={`text-sm font-medium ${message.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                        {message.text}
                    </span>
                )}
            </div>
            <button
                type="submit"
                disabled={saving}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 disabled:opacity-50"
            >
                {saving ? <Loader2 className="animate-spin mr-2" /> : <Save className="mr-2" size={20} />}
                Uložit nastavení
            </button>
        </div>
      </form>
    </AdminLayout>
  );
};