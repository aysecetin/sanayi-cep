import { Building2, Eye, EyeOff, Lock, LogIn, Mail, ShieldCheck, Store, UserPlus } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { setStoredSession, UserRole } from "../utils/auth";

export default function LoginPage({ adminOnly = false }: { adminOnly?: boolean }) {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  function login(role: UserRole) {
    setStoredSession({
      name: role === "admin" ? "Demo Admin" : "Denizli Oto Far",
      role,
    });
    navigate(role === "admin" ? "/admin" : "/panel");
  }

  return (
    <section className="section flex min-h-[calc(100vh-220px)] items-center justify-center">
      <div className="w-full max-w-2xl">
        <form className="card mx-auto p-6 shadow-panel sm:p-8" onSubmit={(event) => { event.preventDefault(); login(adminOnly ? "admin" : "seller"); }}>
          <div className="text-center">
            <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100">
              {adminOnly ? <ShieldCheck size={42} /> : <Store size={42} />}
            </span>
            <span className="eyebrow-dark mt-5">{adminOnly ? "Admin girişi" : "Sanayi Cep girişi"}</span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight">{adminOnly ? "Admin paneline giriş" : "Giriş Yap"}</h1>
            <p className="mt-2 text-base font-medium text-slate-500">
              {adminOnly ? "Başvuru ve platform yönetimi için demo admin oturumu." : "Parçacı hesabınızla panele devam edin."}
            </p>
          </div>

          <div className="mt-8 grid gap-5">
            <label className="field">
              <span>E-posta adresi</span>
              <div className="input-with-icon">
                <Mail size={18} className="text-slate-400" />
                <input type="email" placeholder="ornek@email.com" defaultValue={adminOnly ? "admin@sanayicep.com" : "parcaci@sanayicep.com"} />
              </div>
            </label>

            <label className="field">
              <span>Şifre</span>
              <div className="input-with-icon pr-1">
                <Lock size={18} className="text-slate-400" />
                <input type={showPassword ? "text" : "password"} placeholder="Şifrenizi girin" defaultValue="demo123" />
                <button className="grid h-10 w-10 shrink-0 place-items-center rounded-md text-slate-500 hover:bg-slate-100" type="button" onClick={() => setShowPassword((value) => !value)} aria-label="Şifreyi göster veya gizle">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm font-bold">
            <label className="inline-flex items-center gap-2 text-slate-600">
              <input className="h-4 min-h-0 w-4 rounded border-line p-0" type="checkbox" />
              Beni hatırla
            </label>
            <button className="font-extrabold text-emerald-700" type="button">
              Şifremi unuttum
            </button>
          </div>

          <button className="btn btn-primary btn-lg mt-6 w-full" type="submit">
            <LogIn size={20} />
            {adminOnly ? "Admin olarak giriş yap" : "Giriş Yap"}
          </button>

          {!adminOnly && (
            <div className="mt-7 border-t border-line pt-6 text-center">
              <p className="text-sm font-bold text-slate-500">Hesabınız yok mu?</p>
              <Link to="/parcaci-olarak-katil" className="btn btn-secondary mt-3">
                <UserPlus size={18} />
                Parçacı katılım başvurusu
              </Link>
            </div>
          )}
        </form>

        {!adminOnly && (
          <div className="card mx-auto mt-5 p-5 text-center shadow-sm">
            <p className="inline-flex items-center justify-center gap-2 text-sm font-bold text-slate-600">
              <Building2 size={17} />
              Yönetici misiniz?
            </p>
            <Link to="/admin" className="mt-1 block text-sm font-extrabold text-emerald-700">
              Admin giriş ekranına geç
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
