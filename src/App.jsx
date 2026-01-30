import { useState } from "react";
import BillsListPage from "./pages/BillsListPage";
import CreateBillPage from "./pages/CreateBillPage";
import BillDetailPage from "./pages/BillDetailPage";

export default function App() {
  const [currentPage, setCurrentPage] = useState("list");
  const [selectedBillId, setSelectedBillId] = useState(null);

  const handleNavigate = (page, billId = null) => {
    setCurrentPage(page);
    setSelectedBillId(billId);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {currentPage === "list" && (
        <BillsListPage onNavigate={handleNavigate} />
      )}

      {currentPage === "create" && (
        <CreateBillPage onNavigate={handleNavigate} />
      )}

      {currentPage === "detail" && selectedBillId && (
        <BillDetailPage
          billId={selectedBillId}
          onNavigate={handleNavigate}
        />
      )}
    </div>
  );
}
