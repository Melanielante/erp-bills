"use client";

import {
  ArrowLeft,
  Edit,
  CheckCircle,
  DollarSign,
  MoreVertical,
  Loader2,
  AlertCircle,
  Trash2,
} from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/Table";
import StatusBadge from "../components/StatusBadge";
import {
  getBillById,
  approveBill,
  recordPayment,
  deleteBill,
} from "../actions/bills-actions";

/* ✅ Row component for summary display */
function Row({ label, value }) {
  return (
    <div className="flex justify-between">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

export default function BillDetailPage({ billId, onNavigate }) {
  const [isPending, startTransition] = useTransition();
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // Load bill data
  useEffect(() => {
    async function loadBill() {
      setLoading(true);
      setError("");

      const result = await getBillById(billId);

      if (result.success) {
        setBill(result.data);
      } else {
        setError(result.error);
      }

      setLoading(false);
    }

    loadBill();
  }, [billId]);

  // Handle approve bill
  const handleApproveBill = () => {
    if (!confirm("Are you sure you want to approve this bill? Once approved, it cannot be edited.")) {
      return;
    }

    startTransition(async () => {
      const result = await approveBill(billId);

      if (result.success) {
        setBill(result.data);
        setSuccessMessage(result.message);
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        setError(result.error);
      }
    });
  };

  // Handle delete bill
  const handleDeleteBill = () => {
    if (!confirm("Are you sure you want to delete this draft bill? This action cannot be undone.")) {
      return;
    }

    startTransition(async () => {
      const result = await deleteBill(billId);

      if (result.success) {
        setSuccessMessage(result.message);
        setTimeout(() => {
          onNavigate("list");
        }, 1500);
      } else {
        setError(result.error);
      }
    });
  };

  // Format currency
  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
    }).format(amount || 0);

  // Format date
  const formatDate = (dateString) =>
    dateString
      ? new Date(dateString).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "-";

  // Format date time
  const formatDateTime = (dateString) =>
    dateString
      ? new Date(dateString).toLocaleString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "-";

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-2 text-gray-600">
          <Loader2 className="h-5 w-5 animate-spin" />
          <p>Loading bill details...</p>
        </div>
      </div>
    );
  }

  if (!bill) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">
            Bill not found
          </h2>
          <p className="text-gray-600 mb-4">{error || "The bill you're looking for doesn't exist."}</p>
          <Button onClick={() => onNavigate("list")}>Back to Bills</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 overflow-y-auto">
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Back */}
        <button
          onClick={() => onNavigate("list")}
          className="text-sm text-gray-500 mb-4 flex items-center gap-1 hover:text-gray-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Bills
        </button>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded flex items-start gap-2">
            <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Success</p>
              <p className="text-sm">{successMessage}</p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded flex items-start gap-2">
            <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Error</p>
              <p className="text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-xl font-semibold">{bill.billNumber}</h1>
            <p className="text-sm text-gray-500">{bill.supplierName}</p>
          </div>

          <div className="flex items-center gap-3">
            <StatusBadge status={bill.status} />

            {bill.status === "draft" && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    // TODO: Navigate to edit page
                    alert("Edit functionality coming soon");
                  }}
                  disabled={isPending}
                >
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  className="bg-blue-600 text-white hover:bg-blue-700"
                  onClick={handleApproveBill}
                  disabled={isPending}
                >
                  {isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                      Approving...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Approve
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDeleteBill}
                  disabled={isPending}
                  className="text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </Button>
              </>
            )}

            {(bill.status === "approved" || bill.status === "partially-paid") && (
              <Button
                size="sm"
                className="bg-blue-600 text-white hover:bg-blue-700"
                onClick={() => setShowPaymentModal(true)}
                disabled={isPending}
              >
                <DollarSign className="h-4 w-4 mr-1" />
                Record Payment
              </Button>
            )}

            <Button variant="ghost" size="icon">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Supplier + Bill Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Supplier Information</h3>

            <p className="text-xs text-gray-500">Supplier Name</p>
            <p className="font-medium mb-3">{bill.supplierName}</p>

            <p className="text-xs text-gray-500">Address</p>
            <p className="text-sm">{bill.supplierAddress || "No address provided"}</p>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Bill Details</h3>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-gray-500">Bill Date</p>
                <p className="font-medium">{formatDate(bill.billDate)}</p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Due Date</p>
                <p className="font-medium">{formatDate(bill.dueDate)}</p>
              </div>

              {bill.referenceNumber && (
                <div className="col-span-2">
                  <p className="text-xs text-gray-500">Reference Number</p>
                  <p className="font-medium">{bill.referenceNumber}</p>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Bill Items */}
        <Card className="mb-6">
          <div className="p-6">
            <h3 className="font-semibold mb-4">Bill Items</h3>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="text-xs text-gray-500">
                    <TableHead>Item / Description</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead className="text-right">Unit Price</TableHead>
                    <TableHead className="text-right">Tax</TableHead>
                    <TableHead className="text-right">Line Total</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {bill.lineItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.description}</TableCell>
                      <TableCell className="text-right">{item.quantity}</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(item.unitPrice)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(item.tax)}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(item.lineTotal)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Totals */}
            <div className="flex justify-end mt-6">
              <div className="w-64 text-sm space-y-2">
                <Row label="Subtotal" value={formatCurrency(bill.subtotal)} />
                <Row label="Tax Total" value={formatCurrency(bill.taxTotal)} />

                <div className="flex justify-between font-semibold border-t pt-2">
                  <span>Total Amount</span>
                  <span>{formatCurrency(bill.totalAmount)}</span>
                </div>

                {bill.amountPaid > 0 && (
                  <>
                    <div className="flex justify-between text-emerald-600">
                      <span>Amount Paid</span>
                      <span>{formatCurrency(bill.amountPaid)}</span>
                    </div>
                    <div className="flex justify-between font-medium">
                      <span>Balance Due</span>
                      <span>
                        {formatCurrency(bill.totalAmount - bill.amountPaid)}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* Payments */}
        {bill.payments?.length > 0 && (
          <Card className="mb-6">
            <div className="p-6">
              <h3 className="font-semibold mb-4">Payments</h3>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="text-xs text-gray-500">
                      <TableHead>Payment Date</TableHead>
                      <TableHead>Payment Method</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Reference</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {bill.payments.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell>{formatDate(p.date)}</TableCell>
                        <TableCell>{p.method}</TableCell>
                        <TableCell className="text-right text-emerald-600 font-medium">
                          {formatCurrency(p.amount)}
                        </TableCell>
                        <TableCell>{p.reference || "-"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </Card>
        )}

        {/* Audit */}
        <Card className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-xs text-gray-500">Created By</p>
              <p className="font-medium">{bill.createdBy}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Created On</p>
              <p className="font-medium">{formatDateTime(bill.createdOn)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Last Updated On</p>
              <p className="font-medium">{formatDateTime(bill.lastUpdatedOn)}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <PaymentModal
          bill={bill}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={(updatedBill) => {
            setBill(updatedBill);
            setShowPaymentModal(false);
            setSuccessMessage("Payment recorded successfully");
            setTimeout(() => setSuccessMessage(""), 3000);
          }}
          onError={(errorMsg) => {
            setError(errorMsg);
            setTimeout(() => setError(""), 5000);
          }}
        />
      )}
    </div>
  );
}

/* ============================================================================
   PAYMENT MODAL COMPONENT
   ============================================================================ */

function PaymentModal({ bill, onClose, onSuccess, onError }) {
  const [isPending, startTransition] = useTransition();
  const [paymentData, setPaymentData] = useState({
    date: new Date().toISOString().split("T")[0],
    amount: bill.balanceDue,
    method: "Bank Transfer",
    reference: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    if (paymentData.amount <= 0) {
      onError("Payment amount must be greater than 0");
      return;
    }

    if (paymentData.amount > bill.balanceDue) {
      onError("Payment amount cannot exceed balance due");
      return;
    }

    startTransition(async () => {
      const result = await recordPayment(bill.id, paymentData);

      if (result.success) {
        onSuccess(result.data);
      } else {
        onError(result.error);
      }
    });
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
    }).format(amount || 0);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="p-6 border-b">
          <h2 className="text-lg font-semibold">Record Payment</h2>
          <p className="text-sm text-gray-600 mt-1">
            Bill: {bill.billNumber}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="text-sm font-medium">Payment Date</label>
            <input
              type="date"
              value={paymentData.date}
              onChange={(e) =>
                setPaymentData({ ...paymentData, date: e.target.value })
              }
              className="mt-1 w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={isPending}
            />
          </div>

          <div>
            <label className="text-sm font-medium">
              Payment Amount
              <span className="text-gray-500 ml-2">
                (Balance: {formatCurrency(bill.balanceDue)})
              </span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              max={bill.balanceDue}
              value={paymentData.amount}
              onChange={(e) =>
                setPaymentData({ ...paymentData, amount: parseFloat(e.target.value) })
              }
              className="mt-1 w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={isPending}
            />
          </div>

          <div>
            <label className="text-sm font-medium">Payment Method</label>
            <select
              value={paymentData.method}
              onChange={(e) =>
                setPaymentData({ ...paymentData, method: e.target.value })
              }
              className="mt-1 w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={isPending}
            >
              <option>Bank Transfer</option>
              <option>Cash</option>
              <option>Check</option>
              <option>M-Pesa</option>
              <option>Credit Card</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium">
              Reference / Notes (Optional)
            </label>
            <input
              type="text"
              value={paymentData.reference}
              onChange={(e) =>
                setPaymentData({ ...paymentData, reference: e.target.value })
              }
              placeholder="Transaction reference or notes"
              className="mt-1 w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isPending}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border py-2 rounded hover:bg-gray-50"
              disabled={isPending}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Recording...
                </>
              ) : (
                "Record Payment"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}