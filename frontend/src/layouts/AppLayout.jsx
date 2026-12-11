import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard,
  Users,
  Wheat,
  ShoppingCart,
  Wallet,
  CreditCard,
  Warehouse,
  TrendingUp,
  Receipt,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Languages,
} from 'lucide-react';
import { logoutUser } from '../features/auth/authSlice';
import { useLanguage } from '../hooks/useLanguage';

const AppLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const dispatch = useDispatch();

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { language, t, toggleLanguage } = useLanguage();

  const navItems = [
    { to: '/dashboard', label: t.dashboard, icon: LayoutDashboard },
    { to: '/farmers', label: t.farmers, icon: Users },
    { to: '/crops', label: t.crops, icon: Wheat },
    { to: '/purchases', label: t.purchases, icon: ShoppingCart },
    { to: '/advances', label: t.advances, icon: Wallet },
    { to: '/payments', label: t.payments, icon: CreditCard },
    { to: '/inventory', label: t.inventory, icon: Warehouse },
    { to: '/sales', label: t.sales, icon: TrendingUp },
    { to: '/expenses', label: t.expenses, icon: Receipt },
    { to: '/settings', label: t.settings, icon: Settings },
    ...(user?.role === 'owner' ? [{ to: '/users', label: 'Users', icon: Users }] : []),
  ];

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-slate-200">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
          <Wheat className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-900 leading-tight">{t.appName}</h1>
          <p className="text-xs text-slate-500">{t.appSubtitle}</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          if (item.disabled) {
            return (
              <div
                key={item.to}
                title={t.comingSoon}
                className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 cursor-not-allowed"
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
              </div>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-slate-700 hover:bg-slate-100'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          {t.logout}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">
        <div className="fixed inset-y-0 left-0 w-64">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-64 max-w-[80vw] h-full z-10">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-3 p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        <header className="sticky top-0 z-30 flex items-center justify-between bg-white border-b border-slate-200 px-4 py-3 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="text-sm text-slate-600">
              {t.welcome}, <span className="font-semibold text-slate-900">{user?.name || 'Owner'}</span>
              <span className="ml-2 inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                {user?.role === 'owner' ? t.roleOwner : t.roleEmployee}
              </span>
            </div>
          </div>

          <button
            onClick={toggleLanguage}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Languages className="h-4 w-4 text-emerald-600" />
            {language === 'en' ? 'हिंदी' : 'English'}
          </button>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          {!isOnline && (
            <div className="mb-4 rounded-xl bg-amber-50 border border-amber-300 px-4 py-3 text-sm font-medium text-amber-900">
              {language === 'hi'
                ? 'आप ऑफ़लाइन हैं — कृपया इंटरनेट कनेक्शन जांचें। लेनदेन सहेजने के लिए इंटरनेट आवश्यक है।'
                : 'You are offline — please check your internet connection. Internet is required to save transactions.'}
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
