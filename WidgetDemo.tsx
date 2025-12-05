
import React, { useEffect, useState } from 'react';
import { BookingWidget } from '../components/Widget/BookingWidget';
import { Link } from 'react-router-dom';
import { ArrowLeft, Code } from 'lucide-react';
import { getBusinessConfig } from '../services/mockDb';
import { BusinessConfig } from '../types';

export const WidgetDemo = () => {
  const [config, setConfig] = useState<BusinessConfig | null>(null);

  useEffect(() => {
    getBusinessConfig().then(setConfig);
  }, []);

  const scrollToWidget = () => {
      const widgetElement = document.getElementById('live-widget');
      if (widgetElement) {
          widgetElement.scrollIntoView({ behavior: 'smooth' });
      }
  };

  const address = config?.address || 'Poděbradská 541/29, 190 00 Praha 9-Vysočany';
  // Use generic embed map that accepts an address query parameter
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="min-h-screen bg-gray-200 font-sans">
      <div className="bg-white border-b p-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center">
            <Link to="/admin" className="mr-4 p-2 hover:bg-gray-100 rounded-full text-gray-600">
                <ArrowLeft size={20} />
            </Link>
            <h1 className="font-bold text-lg text-gray-800">Náhled Widgetu</h1>
        </div>
        <div className="text-sm text-gray-500 hidden md:block">
            Simulace vložení na web klienta (např. Autoservis)
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Mock Client Website */}
        <div className="space-y-6">
          <div className="bg-slate-900 text-white p-12 rounded-2xl shadow-xl">
             <h1 className="text-4xl font-extrabold mb-4">{config?.name || 'Pneuservis Novák'}</h1>
             <p className="text-slate-300 text-lg mb-8">Nejlepší péče o vaše kola v Praze. Rychle, levně, spolehlivě.</p>
             <button 
                onClick={scrollToWidget}
                className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-bold transition-colors"
                style={config?.primaryColor ? { backgroundColor: config.primaryColor } : {}}
             >
                 Naše služby
             </button>
          </div>
          
          <div className="bg-white p-8 rounded-2xl shadow-lg">
             <h2 className="text-2xl font-bold mb-4">Kde nás najdete?</h2>
             <p className="text-gray-600 flex items-center mb-4">
                {address}
             </p>
             <div className="rounded-lg overflow-hidden shadow-inner border border-gray-100">
                <iframe 
                    src={mapSrc}
                    width="100%" 
                    height="300" 
                    style={{ border: 0 }} 
                    allowFullScreen 
                    loading="lazy" 
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Google Maps"
                ></iframe>
             </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow border border-blue-100">
            <h3 className="font-bold flex items-center text-blue-800 mb-2">
                <Code size={20} className="mr-2"/>
                Embed Kód
            </h3>
            <code className="block bg-gray-800 text-gray-100 p-4 rounded text-sm overflow-x-auto">
                {`<div id="booking-widget" data-business-id="xxxx"></div>
<script src="https://booking-saas.com/widget.js"></script>`}
            </code>
          </div>
        </div>

        {/* The Widget */}
        <div className="flex flex-col items-center justify-start pt-10" id="live-widget">
            <div className="mb-4 text-gray-500 text-sm font-medium uppercase tracking-wide">Živý Náhled Widgetu</div>
            <div className="shadow-2xl rounded-2xl overflow-hidden w-full max-w-md border-4 border-white ring-1 ring-gray-200">
                <BookingWidget />
            </div>
        </div>
      </div>
    </div>
  );
};
