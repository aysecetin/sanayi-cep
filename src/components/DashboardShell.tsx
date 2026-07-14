import { BarChart3, Box, ClipboardList, LayoutDashboard, PackageCheck, Plus, ReceiptText, ScanBarcode, ScrollText, ShoppingCart, Store, Warehouse } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";

const links = [
  { to: "/panel", label: "Genel Bakış", icon: LayoutDashboard, end: true },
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

export default function DashboardShell({ children }: { children?: React.ReactNode }) {
  return (
    <section className="bg-slate-100">
      <div className="mx-auto grid max-w-[100rem] gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[260px_1fr] lg:px-8">
        <aside className="rounded-lg border border-line bg-white p-3 shadow-sm">
          <div className="mb-3 flex items-center gap-3 rounded-lg bg-slate-50 p-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-ink text-white"><BarChart3 size={19} /></span>
            <div>
              <p className="font-extrabold">Parçacı Paneli</p>
              <p className="text-xs text-slate-500">Demo yönetim ekranı</p>
            </div>
          </div>
          <nav className="grid gap-1">
            {links.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink key={item.label} to={item.to} end={item.end} className={({ isActive }) => `side-link ${isActive ? "side-link-active" : ""}`}>
                  <Icon size={18} /> {item.label}
                </NavLink>
              );
            })}
          </nav>
        </aside>
        <div className="min-w-0">{children ?? <Outlet />}</div>
      </div>
    </section>
  );
}
