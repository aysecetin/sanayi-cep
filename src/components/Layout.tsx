import {
  BarChart3,
  Box,
  ChevronDown,
  ClipboardList,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Moon,
  PackageCheck,
  Plus,
  ReceiptText,
  ScanBarcode,
  ScrollText,
  Search,
  ShoppingCart,
  Store,
  Sun,
  Warehouse,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { clearStoredSession, useDemoSession } from "../utils/auth";

const navItems = [
  { to: "/parca-ara", label: "Parça Ara" },
];

const sellerQuickLinks = [
  { to: "/panel", label: "Panel" },
  { to: "/panel/stoklar", label: "Stoklar" },
  { to: "/panel/perakende-satis", label: "Satış" },
  { to: "/panel/mal-kabul", label: "Mal Kabul" },
];

const profileItems = [
  { to: "/panel", label: "Genel Bakış", icon: LayoutDashboard },
  { to: "/panel/stoklar", label: "Stoklarım", icon: Box },
  { to: "/panel/stoklar?new=1", label: "Yeni Parça Ekle", icon: Plus },
  { to: "/panel/mal-kabul", label: "Mal Kabul", icon: PackageCheck },
  { to: "/panel/stok-partileri", label: "Stok Partileri", icon: ScanBarcode },
  { to: "/panel/perakende-satis", label: "Perakende Satış", icon: ShoppingCart },
  { to: "/panel/satis-gecmisi", label: "Satış Geçmişi", icon: ScrollText },
  { to: "/panel/stok-hareketleri", label: "Stok Hareketleri", icon: BarChart3 },
  { to: "/panel/depolar", label: "Depolarım", icon: Warehouse },
  { to: "/panel/cari", label: "Cari Hesaplar", icon: ReceiptText },
  { to: "/panel/talepler", label: "Gelen Talepler", icon: ClipboardList },
  { to: "/parcaci/denizli-oto-far", label: "Dükkan Profilim", icon: Store },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const { session, ready } = useDemoSession();
  const isLoggedIn = ready && Boolean(session);
  const [mode, setMode] = useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "light";
    return localStorage.getItem("otoparca-theme") === "dark" ? "dark" : "light";
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", mode === "dark");
    localStorage.setItem("otoparca-theme", mode);
  }, [mode]);

  useEffect(() => {
    function closeProfile(event: MouseEvent) {
      if (!profileRef.current?.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }

    document.addEventListener("mousedown", closeProfile);
    return () => document.removeEventListener("mousedown", closeProfile);
  }, []);

  function toggleMode() {
    setMode((current) => (current === "light" ? "dark" : "light"));
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-ink">
      <header className="app-header sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[100rem] items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="brand-link flex items-center gap-3">
            <span className="brand-mark grid h-10 w-10 place-items-center rounded-lg bg-ink text-white">
              <Search size={20} />
            </span>
            <span>
              <span className="block text-lg font-extrabold tracking-tight">Sanayi Cep</span>
              <span className="hidden text-xs font-medium text-slate-500 sm:block">Sanayi için dijital vitrin</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>
                {item.label}
              </NavLink>
            ))}
            {session?.role === "seller" && sellerQuickLinks.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === "/panel"} className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            <button className="theme-toggle" onClick={toggleMode} type="button" aria-label="Tema değiştir">
              {mode === "light" ? <Moon size={17} /> : <Sun size={17} />}
              {mode === "light" ? "Dark" : "Light"}
            </button>
            <Link to="/parca-ara" className="btn btn-ghost">
              <Search size={18} /> Ara
            </Link>
            {ready && !isLoggedIn && (
              <>
                <Link to="/giris" className="btn btn-ghost">
                  <LogIn size={18} /> Giriş Yap
                </Link>
                <Link to="/parcaci-olarak-katil" className="btn btn-primary">
                  <Store size={18} /> Parçacı Katılım
                </Link>
              </>
            )}
            {isLoggedIn && (
              <>
                <div className="profile-menu" ref={profileRef}>
                  <button className="profile-trigger" type="button" onClick={() => setProfileOpen((value) => !value)} aria-expanded={profileOpen} aria-label="Parçacı menüsünü aç">
                    <span className="profile-avatar">{session?.role === "admin" ? "AD" : "DF"}</span>
                    <ChevronDown size={16} />
                  </button>
                  {profileOpen && (
                    <div className="profile-dropdown">
                      <div className="profile-dropdown-head">
                        <span className="profile-avatar profile-avatar-large">{session?.role === "admin" ? "AD" : "DF"}</span>
                        <div>
                          <p>{session?.name}</p>
                          <span>{session?.role === "admin" ? "Admin hesabı" : "Parçacı hesabı"}</span>
                        </div>
                      </div>
                      <div className="profile-dropdown-list">
                        {session?.role === "admin" && (
                          <NavLink to="/admin" className="profile-dropdown-link" onClick={() => setProfileOpen(false)}>
                            <LayoutDashboard size={18} />
                            Admin Paneli
                          </NavLink>
                        )}
                        {session?.role !== "admin" && profileItems.map((item) => {
                          const Icon = item.icon;
                          return (
                            <NavLink key={item.label} to={item.to} className="profile-dropdown-link" onClick={() => setProfileOpen(false)}>
                              <Icon size={18} />
                              {item.label}
                            </NavLink>
                          );
                        })}
                      </div>
                      <div className="profile-dropdown-footer">
                        <button className="profile-dropdown-link w-full" type="button" onClick={() => { clearStoredSession(); setProfileOpen(false); }}>
                          <LogOut size={18} />
                          Çıkış Yap
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
          <button className="icon-button lg:hidden" onClick={() => setOpen((value) => !value)} aria-label="Menüyü aç">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {open && (
          <div className="border-t border-line bg-white px-4 py-3 lg:hidden">
            <div className="mx-auto grid max-w-[100rem] gap-2">
              {navItems.map((item) => (
                <NavLink key={item.to} to={item.to} onClick={() => setOpen(false)} className="mobile-nav-link">
                  {item.label}
                </NavLink>
              ))}
              {session?.role === "seller" && sellerQuickLinks.map((item) => (
                <NavLink key={item.to} to={item.to} onClick={() => setOpen(false)} className="mobile-nav-link">
                  {item.label}
                </NavLink>
              ))}
              {ready && !isLoggedIn && (
                <>
                  <NavLink to="/giris" onClick={() => setOpen(false)} className="mobile-nav-link">
                    Giriş Yap
                  </NavLink>
                  <NavLink to="/parcaci-olarak-katil" onClick={() => setOpen(false)} className="mobile-nav-link">
                    Parçacı Katılım
                  </NavLink>
                </>
              )}
              <button className="theme-toggle justify-center" onClick={toggleMode} type="button">
                {mode === "light" ? <Moon size={17} /> : <Sun size={17} />}
                {mode === "light" ? "Dark Mode" : "Light Mode"}
              </button>
              {isLoggedIn && (
                <div className="mt-2 rounded-lg border border-line bg-slate-50 p-2">
                  <div className="profile-dropdown-head px-2 py-2">
                    <span className="profile-avatar profile-avatar-large">{session?.role === "admin" ? "AD" : "DF"}</span>
                    <div>
                      <p>{session?.name}</p>
                      <span>{session?.role === "admin" ? "Admin hesabı" : "Parçacı hesabı"}</span>
                    </div>
                  </div>
                  <div className="grid gap-1">
                    {session?.role === "admin" && (
                      <NavLink to="/admin" onClick={() => setOpen(false)} className="profile-dropdown-link">
                        <LayoutDashboard size={18} />
                        Admin Paneli
                      </NavLink>
                    )}
                    {session?.role !== "admin" && profileItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink key={item.label} to={item.to} onClick={() => setOpen(false)} className="profile-dropdown-link">
                          <Icon size={18} />
                          {item.label}
                        </NavLink>
                      );
                    })}
                    <button className="profile-dropdown-link" type="button" onClick={() => { clearStoredSession(); setOpen(false); }}>
                      <LogOut size={18} />
                      Çıkış Yap
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-line bg-white">
        <div className="mx-auto grid max-w-[100rem] gap-6 px-4 py-8 text-sm text-slate-600 sm:px-6 md:grid-cols-[1fr_auto] lg:px-8">
          <div>
            <p className="font-bold text-ink">Sanayi Cep</p>
            <p className="mt-1 max-w-2xl">Denizli sanayi odaklı, parça arayan müşteriyle yerel parçacıyı buluşturan MVP prototipi.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/parca-ara" className="footer-link">Parça Ara</Link>
            {isLoggedIn && <Link to="/panel" className="footer-link">Panel</Link>}
          </div>
        </div>
      </footer>
    </div>
  );
}
