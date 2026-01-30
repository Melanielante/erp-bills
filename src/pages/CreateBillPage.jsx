"use client";

import { useEffect, useState, useTransition } from "react";
import { ArrowLeft, Plus, X, AlertCircle, Loader2 } from "lucide-react";
import StatusBadge from "../components/StatusBadge";
import { 
  createBill, 
  getSuppliers, 
  generateBillNumber 
} from "../actions/bills-actions";

export default function CreateBillPage({ onNavigate }) {
  const [isPending, startTransition] = useTransition();
  const [isLoadingSuppliers, setIsLoadingSuppliers] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [suppliers, setSuppliers] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState("");
  const [billNumber, setBillNumber] = useState("");
  const [billDate, setBillDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [dueDate, setDueDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 30); // Default 30 days from now
    return date.toISOString().split("T")[0];
  });
  const [referenceNumber, setReferenceNumber] = useState("");

  const [lineItems, setLineItems] = useState([
    {
      id: crypto.randomUUID(),
      description: "",
      quantity: 1,
      unitPrice: 0,
      tax: 0,
      lineTotal: 0,
    },
  ]);

  // Load suppliers and generate bill number on mount
  useEffect(() => {
    async function loadInitialData() {
      setIsLoadingSuppliers(true);
      
      // Load suppliers
      const suppliersResult = await getSuppliers();
      if (suppliersResult.success) {
        setSuppliers(suppliersResult.data);
      } else {
        setError(suppliersResult.error);
      }

      // Generate bill number
      const billNumberResult = await generateBillNumber();
      if (billNumberResult.success) {
        setBillNumber(billNumberResult.data);
      }

      setIsLoadingSuppliers(false);
    }

    loadInitialData();
  }, []);

  const updateLineItem = (id, field, value) => {
    setLineItems(
      lineItems.map((item) => {
        if (item.id !== id) return item;
        
        const updated = { ...item, [field]: value };
        
        // Recalculate totals
        updated.lineTotal = updated.quantity * updated.unitPrice;
        updated.tax = updated.lineTotal * 0.16; // 16% VAT
        
        return updated;
      })
    );
  };

  const addLineItem = () =>
    setLineItems([
      ...lineItems,
      {
        id: crypto.randomUUID(),
        description: "",
        quantity: 1,
        unitPrice: 0,
        tax: 0,
        lineTotal: 0,
      },
    ]);

  const removeLineItem = (id) => {
    if (lineItems.length > 1) {
      setLineItems(lineItems.filter((i) => i.id !== id));
    }
  };

  const subtotal = lineItems.reduce((s, i) => s + i.lineTotal, 0);
  const taxTotal = lineItems.reduce((s, i) => s + i.tax, 0);
  const total = subtotal + taxTotal;

  const format = (n) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
    }).format(n || 0);

  // Validation
  const validateForm = () => {
    if (!selectedSupplier) {
      setError("Please select a supplier");
      return false;
    }

    if (!billDate) {
      setError("Please enter a bill date");
      return false;
    }

    if (!dueDate) {
      setError("Please enter a due date");
      return false;
    }

    const hasValidItems = lineItems.some(
      (item) => item.description && item.quantity > 0 && item.unitPrice > 0
    );

    if (!hasValidItems) {
      setError("Please add at least one valid line item");
      return false;
    }

    return true;
  };

  // Handle save (draft or approved)
  const handleSave = async (status) => {
    setError("");
    setSuccessMessage("");

    if (!validateForm()) {
      return;
    }

    // Get supplier details
    const supplier = suppliers.find((s) => s.id === selectedSupplier);
    if (!supplier) {
      setError("Invalid supplier selected");
      return;
    }

    // Prepare bill data
    const billData = {
      billNumber,
      supplierId: selectedSupplier,
      supplierName: supplier.name,
      supplierAddress: supplier.address || "",
      billDate,
      dueDate,
      referenceNumber,
      status,
      lineItems: lineItems.filter(
        (item) => item.description && item.quantity > 0
      ),
    };

    // Submit using server action
    startTransition(async () => {
      const result = await createBill(billData);

      if (result.success) {
        setSuccessMessage(result.message);
        
        // Navigate back to list after a short delay
        setTimeout(() => {
          onNavigate("list");
        }, 1500);
      } else {
        setError(result.error);
      }
    });
  };

  if (isLoadingSuppliers) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-2 text-gray-600">
          <Loader2 className="h-5 w-5 animate-spin" />
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Back */}
        <button
          onClick={() => onNavigate("list")}
          className="flex items-center gap-2 text-sm text-gray-500 mb-4 hover:text-gray-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        {/* Header */}
        <h1 className="text-2xl font-semibold">New Bill</h1>
        <p className="text-sm text-gray-500 mb-6">
          Create a new supplier bill
        </p>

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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT */}
          <div className="lg:col-span-2 space-y-6">
            {/* Supplier */}
            <Card title="Supplier Information">
              <label className="text-sm font-medium">
                Supplier <span className="text-red-500">*</span>
              </label>
              <select
                className="mt-2 w-full border rounded px-3 py-2 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={selectedSupplier}
                onChange={(e) => setSelectedSupplier(e.target.value)}
                disabled={isPending}
              >
                <option value="">Select a supplier</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </Card>

            {/* Bill Details */}
            <Card title="Bill Details">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input 
                  label="Bill Number" 
                  value={billNumber} 
                  disabled 
                />
                <Input
                  label="Reference Number"
                  value={referenceNumber}
                  onChange={(e) => setReferenceNumber(e.target.value)}
                  placeholder="Optional"
                  disabled={isPending}
                />
                <Input
                  type="date"
                  label="Bill Date"
                  value={billDate}
                  onChange={(e) => setBillDate(e.target.value)}
                  disabled={isPending}
                  required
                />
                <Input
                  type="date"
                  label="Due Date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  disabled={isPending}
                  required
                />
              </div>
            </Card>

            {/* Bill Items */}
            <Card title="Bill Items">
              <div className="grid grid-cols-12 text-xs font-medium text-gray-500 mb-2">
                <div className="col-span-4">Item / Description</div>
                <div className="col-span-2 text-right">Qty</div>
                <div className="col-span-2 text-right">Unit Price</div>
                <div className="col-span-2 text-right">Tax (16%)</div>
                <div className="col-span-2 text-right">Line Total</div>
              </div>

              {lineItems.map((i) => (
                <div
                  key={i.id}
                  className="grid grid-cols-12 gap-2 items-center mb-2"
                >
                  <input
                    className="col-span-4 border px-2 py-1 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter item description"
                    value={i.description}
                    onChange={(e) =>
                      updateLineItem(i.id, "description", e.target.value)
                    }
                    disabled={isPending}
                  />
                  <input
                    type="number"
                    min="1"
                    className="col-span-2 border px-2 py-1 rounded text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={i.quantity}
                    onChange={(e) =>
                      updateLineItem(i.id, "quantity", +e.target.value)
                    }
                    disabled={isPending}
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="col-span-2 border px-2 py-1 rounded text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={i.unitPrice}
                    onChange={(e) =>
                      updateLineItem(i.id, "unitPrice", +e.target.value)
                    }
                    disabled={isPending}
                  />
                  <div className="col-span-2 text-right text-sm">
                    {format(i.tax)}
                  </div>
                  <div className="col-span-2 flex justify-end gap-2">
                    <span className="font-medium text-sm">{format(i.lineTotal)}</span>
                    <button
                      onClick={() => removeLineItem(i.id)}
                      disabled={isPending || lineItems.length === 1}
                      className="disabled:opacity-30"
                    >
                      <X className="h-4 w-4 text-gray-400 hover:text-red-500" />
                    </button>
                  </div>
                </div>
              ))}

              <button
                onClick={addLineItem}
                disabled={isPending}
                className="mt-4 w-full border border-dashed rounded py-2 text-sm text-blue-600 flex justify-center gap-2 hover:bg-blue-50 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" /> Add Line Item
              </button>
            </Card>
          </div>

          {/* SUMMARY */}
          <div className="bg-white rounded shadow-sm p-6 h-fit sticky top-6">
            <h3 className="font-semibold mb-4">Bill Summary</h3>

            <SummaryRow label="Subtotal" value={format(subtotal)} />
            <SummaryRow label="Tax Total" value={format(taxTotal)} />

            <div className="flex justify-between font-semibold text-lg border-t pt-3 mt-2">
              <span>Total Amount</span>
              <span>{format(total)}</span>
            </div>

            <div className="mt-4">
              <p className="text-sm text-gray-500 mb-1">Status</p>
              <StatusBadge status="draft" />
            </div>

            <div className="mt-6 space-y-3">
              <button
                onClick={() => handleSave("draft")}
                disabled={isPending}
                className="w-full border py-2 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save as Draft"
                )}
              </button>
              
              <button
                onClick={() => handleSave("approved")}
                disabled={isPending}
                className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save & Approve"
                )}
              </button>

              <div className="flex gap-2 bg-amber-50 border border-amber-200 p-3 rounded text-xs">
                <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <span className="text-amber-700">
                  Approved bills cannot be edited.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- small helpers ---------- */

function Card({ title, children }) {
  return (
    <div className="bg-white rounded shadow-sm p-6">
      <h3 className="font-semibold mb-4">{title}</h3>
      {children}
    </div>
  );
}

function Input({ label, required, ...props }) {
  return (
    <div>
      <label className="text-sm font-medium">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <input
        className="mt-1 w-full border rounded px-3 py-2 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        {...props}
      />
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex justify-between text-sm mb-2">
      <span className="text-gray-500">{label}</span>
      <span>{value}</span>
    </div>
  );
}