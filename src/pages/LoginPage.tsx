import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useStore } from '../store/useStore';
import toast from 'react-hot-toast';

const DEMO_ACCOUNTS = [
  { email: 'admin@crmpro.ru',    password: 'admin123',   label: 'Администратор' },
  { email: 'manager1@crmpro.ru', password: 'manager123', label: 'Менеджер 1' },
];

export function LoginPage() {
  const navigate = useNavigate();
  const login = useStore((s) => s.login);
  const [email, setEmail] = useState('admin@crmpro.ru');
  const [password, setPassword] = useState('admin123');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    const ok = login(email.trim(), password);
    setLoading(false);
    if (ok) {
      toast.success('Добро пожаловать!');
      navigate('/dashboard');
    } else {
      toast.error('Неверный email или пароль');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'linear-gradient(135deg, #f0f4ff 0%, #f5f0ff 100%)' }}>
      <div className="w-full max-w-sm animate-scale-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <div
            className="h-16 w-16 rounded-[22px] flex items-center justify-center mx-auto mb-4 shadow-lg"
            style={{ background: 'linear-gradient(135deg, #007aff, #5856d6)' }}
          >
            <span className="text-white font-bold text-xl">CR</span>
          </div>
          <h1 className="text-[26px] font-bold text-[#1c1c1e] tracking-tight">CRM Pro</h1>
          <p className="text-[14px] text-[#636366] mt-1">Система управления клиентами</p>
        </div>

        {/* Card */}
        <div className="apple-card p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[12px] font-semibold text-[#636366] uppercase tracking-wider mb-1.5">
                Email
              </label>
              <input
                type="email"
                className="apple-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.ru"
                autoComplete="email"
                required
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#636366] uppercase tracking-wider mb-1.5">
                Пароль
              </label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  className="apple-input pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8e8e93] hover:text-[#1c1c1e] transition-colors"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="apple-btn apple-btn-primary apple-btn-lg w-full mt-2"
            >
              {loading ? (
                <div className="h-4 w-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <LogIn className="h-4 w-4" />
              )}
              {loading ? 'Вход...' : 'Войти'}
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-[#f2f2f7]">
            <p className="text-[11px] text-[#8e8e93] font-semibold uppercase tracking-wider mb-2">
              Демо-аккаунты
            </p>
            <div className="space-y-1.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  onClick={() => { setEmail(acc.email); setPassword(acc.password); }}
                  className="w-full text-left px-3 py-2 rounded-[10px] bg-[#f2f2f7] hover:bg-[#e5e5ea] transition-colors"
                >
                  <span className="text-[13px] font-medium text-[#1c1c1e]">{acc.label}</span>
                  <span className="text-[12px] text-[#8e8e93] ml-2">{acc.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
