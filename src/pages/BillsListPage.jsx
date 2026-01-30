"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  FileText,
  Download,
  Upload,
  MoreVertical,
  Eye,
  Loader2,
  AlertCircle,
} from "lucide-react";
import StatusBadge from "../components/StatusBadge";
import { getBills } from "../actions/bills-actions";

export default function BillsListPage({ onNavigate }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load bills from server
  useEffect(() => {
    async function loadBills() {
      setLoading(true);
      setError("");
      
      const result = await getBills();
      
      if (result.success) {
        setBills(result.data);
      } else {
        setError(result.error);
      }
      
      setLoading(false);
    }

    loadBills();
  }, []);

  // Filter bills based on search and status
  const filteredBills = bills.filter((bill) => {
    const matchesSearch =
      bill.billNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bill.supplierName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || bill.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Format currency
  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
    }).format(amount);

  // Format date
  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-2 text-gray-600">
          <Loader2 className="h-5 w-5 animate-spin" />
          <p>Loading bills...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900">Bills</h1>
            <p className="text-gray-600 mt-1">
              Manage your supplier bills and payments
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              disabled
              className="flex items-center gap-2 px-4 py-2 border rounded text-gray-400 cursor-not-allowed"
              title="Coming soon"
            >
              <Upload className="h-4 w-4" />
              Import
            </button>

            <button
              disabled
              className="flex items-center gap-2 px-4 py-2 border rounded text-gray-400 cursor-not-allowed"
              title="Coming soon"
            >
              <Download className="h-4 w-4" />
              Export
            </button>

            <button
              onClick={() => onNavigate("create")}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition-colors"
            >
              <Plus className="h-4 w-4" />
              New Bill
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded flex items-start gap-2">
            <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Error loading bills</p>
              <p className="text-sm">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="text-sm underline mt-1 hover:no-underline"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white shadow-sm rounded p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by supplier or bill number"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 px-3 py-2 border rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="approved">Approved</option>
              <option value="partially-paid">Partially Paid</option>
              <option value="paid">Paid</option>
            </select>

            <select
              disabled
              className="px-3 py-2 border rounded bg-gray-50 text-gray-400 cursor-not-allowed"
              title="Coming soon"
            >
              <option>All Suppliers</option>
            </select>
          </div>
        </div>

        {/* Bills Table */}
        {filteredBills.length > 0 ? (
          <div className="bg-white shadow-sm rounded overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="p-3 text-left font-semibold text-gray-700">
                      Bill Number
                    </th>
                    <th className="p-3 text-left font-semibold text-gray-700">
                      Supplier Name
                    </th>
                    <th className="p-3 text-left font-semibold text-gray-700">
                      Bill Date
                    </th>
                    <th className="p-3 text-left font-semibold text-gray-700">
                      Due Date
                    </th>
                    <th className="p-3 text-right font-semibold text-gray-700">
                      Total Amount
                    </th>
                    <th className="p-3 text-right font-semibold text-gray-700">
                      Balance Due
                    </th>
                    <th className="p-3 text-left font-semibold text-gray-700">
                      Status
                    </th>
                    <th className="p-3 text-right font-semibold text-gray-700">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredBills.map((bill) => (
                    <tr
                      key={bill.id}
                      className="border-b hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => onNavigate("detail", bill.id)}
                    >
                      <td className="p-3 font-medium text-gray-900">
                        {bill.billNumber}
                      </td>
                      <td className="p-3 text-gray-700">{bill.supplierName}</td>
                      <td className="p-3 text-gray-600">
                        {formatDate(bill.billDate)}
                      </td>
                      <td className="p-3 text-gray-600">
                        {formatDate(bill.dueDate)}
                      </td>
                      <td className="p-3 text-right font-medium text-gray-900">
                        {formatCurrency(bill.totalAmount)}
                      </td>
                      <td className="p-3 text-right font-medium text-gray-900">
                        {formatCurrency(bill.balanceDue)}
                      </td>
                      <td className="p-3">
                        <StatusBadge status={bill.status} />
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigate("detail", bill.id);
                            }}
                            className="flex items-center gap-1 text-blue-600 hover:text-blue-700 hover:underline transition-colors"
                          >
                            <Eye className="h-4 w-4" />
                            View
                          </button>
                          <button
                            onClick={(e) => e.stopPropagation()}
                            className="text-gray-500 hover:text-gray-700 transition-colors"
                            title="More options"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Results summary */}
            <div className="px-6 py-3 border-t bg-gray-50 text-sm text-gray-600">
              Showing {filteredBills.length} of {bills.length} bill
              {bills.length !== 1 ? "s" : ""}
            </div>
          </div>
        ) : (
          <div className="bg-white shadow-sm rounded p-16 text-center">
            <div className="w-20 h-20 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <FileText className="h-10 w-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {searchQuery || statusFilter !== "all"
                ? "No bills found"
                : "No bills yet"}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchQuery || statusFilter !== "all"
                ? "Try adjusting your filters to find what you're looking for"
                : "Get started by creating your first supplier bill"}
            </p>
            {!searchQuery && statusFilter === "all" && (
              <button
                onClick={() => onNavigate("create")}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition-colors"
              >
                <Plus className="h-4 w-4" />
                Create your first bill
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}