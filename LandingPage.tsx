import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle, Smartphone, Clock, ShieldCheck, ArrowRight, Star } from 'lucide-react';

export const LandingPage = () => {
  return (
    <div className="font-sans text-gray-900 bg-white">
      {/* Navbar */}
      <nav className="border-b sticky top-0 bg-white/95 backdrop-blur z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <span className="text-2xl font-bold tracking-tight">Booking<span className="text-blue-600">Saas</span></span>
            </div>
            <div className="hidden md:flex space-x-8">
              <a href="#funkce" className="text-gray-600 hover:text-blue-600 font-medium transition-colors">Funkce</a>
              <a href="#cenik" className="text-gray-600 hover:text-blue-600 font-medium transition-colors">Ceník</a>
              <Link to="/widget-demo" className="text-gray-600 hover:text-blue-600 font-medium transition-colors">Demo</Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/login" className="text-gray-900 font-medium hover:text-blue-600">Přihlášení</Link>
              <Link to="/register" className="bg-blue-600 text-white px-5 py-2.5 rounded-full font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200">
                Začít zdarma
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-28 lg:pt-32 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 relative z-10 text-center">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-semibold mb-6">
            <Star size={14} className="mr-2" />
            Nyní 14 dní na vyzkoušení zdarma
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-gray-900 mb-6 leading-tight">
            Přestaňte zvedat telefony.<br />
            <span className="text-blue-600">Začněte přijímat rezervace.</span>
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-600 mb-10">
            Moderní rezervační systém pro pneuservisy, kadeřnictví a malé podniky. 
            Vložte si widget na web a nechte zákazníky, ať se objednají sami. 24/7.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/register" className="px-8 py-4 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700 transition-colors shadow-xl flex items-center justify-center">
              Vyzkoušet zdarma <ArrowRight size={20} className="ml-2" />
            </Link>
            <Link to="/widget-demo" className="px-8 py-4 bg-white text-gray-700 border border-gray-300 rounded-lg font-bold text-lg hover:bg-gray-50 transition-colors flex items-center justify-center">
              Zobrazit ukázku
            </Link>
          </div>
          
          <div className="mt-16 relative">
            <div className="absolute inset-0 bg-blue-500 blur-[100px] opacity-20 rounded-full mx-auto w-3/4 h-64"></div>
            <img 
              src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80" 
              alt="Dashboard Preview" 
              className="relative rounded-2xl shadow-2xl border-4 border-white mx-auto w-full max-w-4xl"
            />
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="funkce" className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900">Vše, co potřebujete pro svůj byznys</h2>
            <p className="mt-4 text-lg text-gray-500">Jednoduché pro vás, pohodlné pro vaše zákazníky.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-12">
            <FeatureCard 
              icon={<Smartphone className="w-8 h-8 text-blue-600" />}
              title="Online Widget"
              desc="Vložte jednoduchý kód na váš web a zákazníci se mohou objednávat z mobilu i počítače."
            />
            <FeatureCard 
              icon={<Calendar className="w-8 h-8 text-blue-600" />}
              title="Chytrý Kalendář"
              desc="Přehledná správa termínů. Systém automaticky hlídá kapacitu a pracovní dobu."
            />
            <FeatureCard 
              icon={<ShieldCheck className="w-8 h-8 text-blue-600" />}
              title="Admin Rozhraní"
              desc="Nastavte si služby, ceny, otevírací dobu a barvy podle své firemní identity."
            />
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="cenik" className="py-24 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900">Vyberte si svůj plán</h2>
            <p className="mt-4 text-lg text-gray-500">Žádné skryté poplatky. Změna plánu kdykoliv.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <PricingCard 
              title="Start" 
              price="0 Kč" 
              period="/ měsíc"
              features={['Až 50 rezervací měsíčně', 'Základní widget', 'Emailové notifikace']}
              btnText="Začít zdarma"
              btnLink="/register"
            />
            <PricingCard 
              title="Profi" 
              price="490 Kč" 
              period="/ měsíc"
              isPopular
              features={['Neomezené rezervace', 'Vlastní branding a logo', 'Prioritní podpora', 'SMS notifikace (brzy)']}
              btnText="Vybrat Profi"
              btnLink="/register?plan=pro"
            />
            <PricingCard 
              title="Business" 
              price="990 Kč" 
              period="/ měsíc"
              features={['Vše z Profi verze', 'API přístup', 'Více poboček', 'Dedikovaný manažer']}
              btnText="Kontaktovat"
              btnLink="/register?plan=business"
              outline
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <span className="text-2xl font-bold text-white tracking-tight">Booking<span className="text-blue-500">Saas</span></span>
            <p className="mt-4 max-w-xs">
              Pomáháme malým firmám růst díky automatizaci rezervací.
            </p>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Produkt</h4>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-white">Funkce</a></li>
              <li><a href="#" className="hover:text-white">Ceník</a></li>
              <li><Link to="/widget-demo" className="hover:text-white">Demo</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Společnost</h4>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-white">O nás</a></li>
              <li><a href="#" className="hover:text-white">Kontakt</a></li>
              <li><Link to="/login" className="hover:text-white">Přihlášení</Link></li>
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-4 mt-12 pt-8 border-t border-slate-800 text-sm text-center">
          © {new Date().getFullYear()} BookingSaas. Všechna práva vyhrazena.
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) => (
  <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-lg hover:shadow-xl transition-shadow text-center">
    <div className="bg-blue-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-gray-900 mb-3">{title}</h3>
    <p className="text-gray-500 leading-relaxed">{desc}</p>
  </div>
);

const PricingCard = ({ title, price, period, features, btnText, btnLink, isPopular, outline }: any) => (
  <div className={`relative p-8 rounded-2xl border flex flex-col ${isPopular ? 'border-blue-600 shadow-2xl scale-105 bg-white z-10' : 'border-gray-200 bg-white'}`}>
    {isPopular && (
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-bold uppercase tracking-wide">
        Nejoblíbenější
      </div>
    )}
    <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
    <div className="flex items-baseline mb-6">
      <span className="text-4xl font-extrabold text-gray-900">{price}</span>
      <span className="text-gray-500 ml-2">{period}</span>
    </div>
    <ul className="space-y-4 mb-8 flex-1">
      {features.map((f: string, i: number) => (
        <li key={i} className="flex items-start">
          <CheckCircle className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
          <span className="text-gray-600">{f}</span>
        </li>
      ))}
    </ul>
    <Link 
      to={btnLink} 
      className={`w-full py-3 rounded-lg font-bold text-center transition-colors ${
        isPopular 
          ? 'bg-blue-600 text-white hover:bg-blue-700' 
          : outline 
            ? 'border-2 border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50'
            : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
      }`}
    >
      {btnText}
    </Link>
  </div>
);