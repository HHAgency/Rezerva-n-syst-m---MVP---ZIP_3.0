import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, ArrowRight, Check } from 'lucide-react';

interface LoginPageProps {
    isRegister?: boolean;
}

export const LoginPage: React.FC<LoginPageProps> = ({ isRegister = false }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
        setLoading(false);
        navigate('/admin');
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="text-3xl font-bold tracking-tight text-gray-900">
            Booking<span className="text-blue-600">Saas</span>
        </Link>
        <h2 className="mt-6 text-2xl font-bold tracking-tight text-gray-900">
          {isRegister ? 'Vytvořte si nový účet' : 'Přihlaste se do svého účtu'}
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          {isRegister ? 'Už máte účet? ' : 'Ještě nemáte účet? '}
          <Link to={isRegister ? '/login' : '/register'} className="font-medium text-blue-600 hover:text-blue-500">
            {isRegister ? 'Přihlaste se' : 'Zaregistrujte se zdarma'}
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl shadow-gray-100 sm:rounded-xl sm:px-10 border border-gray-100">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {isRegister && (
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">Název firmy / Jméno</label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                        id="name"
                        name="name"
                        type="text"
                        required
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white"
                        placeholder="Pneuservis Rychlík"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">Emailová adresa</label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white"
                  placeholder="vas@email.cz"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">Heslo</label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {isRegister && (
                 <div className="flex items-start">
                    <div className="flex h-5 items-center">
                    <input
                        id="terms"
                        name="terms"
                        type="checkbox"
                        required
                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    </div>
                    <div className="ml-3 text-sm">
                    <label htmlFor="terms" className="font-medium text-gray-700">Souhlasím s podmínkami použití</label>
                    </div>
                </div>
            )}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="flex w-full justify-center items-center rounded-lg border border-transparent bg-blue-600 py-3 px-4 text-sm font-bold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all disabled:opacity-70"
              >
                {loading ? 'Zpracovávám...' : (isRegister ? 'Vytvořit účet' : 'Přihlásit se')}
                {!loading && <ArrowRight size={16} className="ml-2" />}
              </button>
            </div>
          </form>

          {isRegister && (
              <div className="mt-6">
                  <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-gray-300" />
                      </div>
                      <div className="relative flex justify-center text-sm">
                          <span className="bg-white px-2 text-gray-500">Co získáte registrací?</span>
                      </div>
                  </div>
                  <ul className="mt-4 space-y-2 text-sm text-gray-600">
                      <li className="flex items-center"><Check size={16} className="text-green-500 mr-2"/> 14 dní zdarma na vyzkoušení</li>
                      <li className="flex items-center"><Check size={16} className="text-green-500 mr-2"/> Okamžitý přístup k widgetu</li>
                      <li className="flex items-center"><Check size={16} className="text-green-500 mr-2"/> Žádná kreditní karta není potřeba</li>
                  </ul>
              </div>
          )}
        </div>
      </div>
    </div>
  );
};