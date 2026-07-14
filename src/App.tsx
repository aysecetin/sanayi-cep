import { Navigate, Route, Routes } from "react-router-dom";
import AdminRoute from "./components/AdminRoute";
import Layout from "./components/Layout";
import SellerRoute from "./components/SellerRoute";
import AdminPage from "./pages/AdminPage";
import CariAccountsPage from "./pages/CariAccountsPage";
import DashboardPage from "./pages/DashboardPage";
import GoodsReceiptPage from "./pages/GoodsReceiptPage";
import InventoryPage from "./pages/InventoryPage";
import WarehousesPage from "./pages/WarehousesPage";
import HomePage from "./pages/HomePage";
import JoinPage from "./pages/JoinPage";
import LoginPage from "./pages/LoginPage";
import PartDetailPage from "./pages/PartDetailPage";
import PartSearchPage from "./pages/PartSearchPage";
import RetailSalesPage from "./pages/RetailSalesPage";
import RequestsPage from "./pages/RequestsPage";
import SalesHistoryPage from "./pages/SalesHistoryPage";
import SellerProfilePage from "./pages/SellerProfilePage";
import StocksPage from "./pages/StocksPage";
import StockMovementsPage from "./pages/StockMovementsPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/parca-ara" element={<PartSearchPage />} />
        <Route path="/parca/:id" element={<PartDetailPage />} />
        <Route path="/parcaci/:id" element={<SellerProfilePage />} />
        <Route path="/panel" element={<SellerRoute><DashboardPage /></SellerRoute>} />
        <Route path="/panel/stoklar" element={<SellerRoute><StocksPage /></SellerRoute>} />
        <Route path="/panel/mal-kabul" element={<SellerRoute><GoodsReceiptPage /></SellerRoute>} />
        <Route path="/panel/stok-partileri" element={<SellerRoute><InventoryPage /></SellerRoute>} />
        <Route path="/panel/stok-hareketleri" element={<SellerRoute><StockMovementsPage /></SellerRoute>} />
        <Route path="/panel/perakende-satis" element={<SellerRoute><RetailSalesPage /></SellerRoute>} />
        <Route path="/panel/satis-gecmisi" element={<SellerRoute><SalesHistoryPage /></SellerRoute>} />
        <Route path="/panel/depolar" element={<SellerRoute><WarehousesPage /></SellerRoute>} />
        <Route path="/panel/cari" element={<SellerRoute><CariAccountsPage /></SellerRoute>} />
        <Route path="/panel/talepler" element={<SellerRoute><RequestsPage /></SellerRoute>} />
        <Route path="/parcaci-olarak-katil" element={<JoinPage />} />
        <Route path="/giris" element={<LoginPage />} />
        <Route path="/admin" element={<AdminRoute><AdminPage /></AdminRoute>} />
        <Route path="/admin-demo" element={<Navigate to="/admin" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
