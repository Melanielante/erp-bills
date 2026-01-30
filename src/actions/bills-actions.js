'use server'

/**
 * Server Actions for Bills Module
 * All database operations should happen here on the server side
 */

// In server actions, use the server-side env variable (without NEXT_PUBLIC_ prefix)
// Or hardcode for now if using json-server locally
const API_BASE_URL = 'http://localhost:3001';

// ============================================================================
// BILLS ACTIONS
// ============================================================================

/**
 * Fetch all bills with optional filtering
 */
export async function getBills() {
  try {
    const response = await fetch(`${API_BASE_URL}/bills`, {
      cache: 'no-store', // Always get fresh data
    });

    if (!response.ok) {
      throw new Error('Failed to fetch bills');
    }

    const bills = await response.json();
    return { success: true, data: bills };
  } catch (error) {
    console.error('Error fetching bills:', error);
    return { 
      success: false, 
      error: 'Failed to load bills. Please try again.' 
    };
  }
}

/**
 * Fetch a single bill by ID
 */
export async function getBillById(billId) {
  try {
    const response = await fetch(`${API_BASE_URL}/bills/${billId}`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      if (response.status === 404) {
        return { success: false, error: 'Bill not found' };
      }
      throw new Error('Failed to fetch bill');
    }

    const bill = await response.json();
    return { success: true, data: bill };
  } catch (error) {
    console.error('Error fetching bill:', error);
    return { 
      success: false, 
      error: 'Failed to load bill details. Please try again.' 
    };
  }
}

/**
 * Create a new bill
 */
export async function createBill(billData) {
  try {
    // Validate required fields
    if (!billData.supplierId) {
      return { success: false, error: 'Supplier is required' };
    }

    if (!billData.lineItems || billData.lineItems.length === 0) {
      return { success: false, error: 'At least one line item is required' };
    }

    // Calculate totals
    const subtotal = billData.lineItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const taxTotal = billData.lineItems.reduce((sum, item) => sum + item.tax, 0);
    const totalAmount = subtotal + taxTotal;

    // Prepare bill object
    const newBill = {
      ...billData,
      subtotal,
      taxTotal,
      totalAmount,
      balanceDue: totalAmount,
      amountPaid: 0,
      payments: [],
      createdOn: new Date().toISOString(),
      lastUpdatedOn: new Date().toISOString(),
      createdBy: billData.createdBy || 'System User', // Should come from auth context
    };

    const response = await fetch(`${API_BASE_URL}/bills`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newBill),
    });

    if (!response.ok) {
      throw new Error('Failed to create bill');
    }

    const createdBill = await response.json();
    return { 
      success: true, 
      data: createdBill,
      message: 'Bill created successfully'
    };
  } catch (error) {
    console.error('Error creating bill:', error);
    return { 
      success: false, 
      error: 'Failed to create bill. Please try again.' 
    };
  }
}

/**
 * Update an existing bill
 */
export async function updateBill(billId, updates) {
  try {
    // First, get the existing bill
    const existingBillResponse = await fetch(`${API_BASE_URL}/bills/${billId}`);
    
    if (!existingBillResponse.ok) {
      return { success: false, error: 'Bill not found' };
    }

    const existingBill = await existingBillResponse.json();

    // Check if bill can be edited
    if (existingBill.status === 'approved' || existingBill.status === 'paid') {
      return { 
        success: false, 
        error: 'Approved or paid bills cannot be edited' 
      };
    }

    // Recalculate totals if line items changed
    let updatedData = { ...updates };
    if (updates.lineItems) {
      const subtotal = updates.lineItems.reduce((sum, item) => sum + item.lineTotal, 0);
      const taxTotal = updates.lineItems.reduce((sum, item) => sum + item.tax, 0);
      const totalAmount = subtotal + taxTotal;

      updatedData = {
        ...updatedData,
        subtotal,
        taxTotal,
        totalAmount,
        balanceDue: totalAmount - (existingBill.amountPaid || 0),
      };
    }

    updatedData.lastUpdatedOn = new Date().toISOString();

    const response = await fetch(`${API_BASE_URL}/bills/${billId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updatedData),
    });

    if (!response.ok) {
      throw new Error('Failed to update bill');
    }

    const updatedBill = await response.json();
    return { 
      success: true, 
      data: updatedBill,
      message: 'Bill updated successfully'
    };
  } catch (error) {
    console.error('Error updating bill:', error);
    return { 
      success: false, 
      error: 'Failed to update bill. Please try again.' 
    };
  }
}

/**
 * Approve a bill (changes status from draft to approved)
 */
export async function approveBill(billId) {
  try {
    const response = await fetch(`${API_BASE_URL}/bills/${billId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status: 'approved',
        approvedOn: new Date().toISOString(),
        lastUpdatedOn: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to approve bill');
    }

    const approvedBill = await response.json();
    return { 
      success: true, 
      data: approvedBill,
      message: 'Bill approved successfully'
    };
  } catch (error) {
    console.error('Error approving bill:', error);
    return { 
      success: false, 
      error: 'Failed to approve bill. Please try again.' 
    };
  }
}

/**
 * Record a payment for a bill
 */
export async function recordPayment(billId, paymentData) {
  try {
    // Get existing bill
    const billResponse = await fetch(`${API_BASE_URL}/bills/${billId}`);
    
    if (!billResponse.ok) {
      return { success: false, error: 'Bill not found' };
    }

    const bill = await billResponse.json();

    // Validate payment amount
    if (paymentData.amount <= 0) {
      return { success: false, error: 'Payment amount must be greater than 0' };
    }

    if (paymentData.amount > bill.balanceDue) {
      return { 
        success: false, 
        error: 'Payment amount cannot exceed balance due' 
      };
    }

    // Create payment record
    const payment = {
      id: crypto.randomUUID(),
      date: paymentData.date || new Date().toISOString(),
      amount: paymentData.amount,
      method: paymentData.method || 'Bank Transfer',
      reference: paymentData.reference || '',
    };

    // Update bill
    const updatedAmountPaid = (bill.amountPaid || 0) + paymentData.amount;
    const updatedBalanceDue = bill.totalAmount - updatedAmountPaid;
    const updatedStatus = updatedBalanceDue === 0 
      ? 'paid' 
      : 'partially-paid';

    const response = await fetch(`${API_BASE_URL}/bills/${billId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        payments: [...(bill.payments || []), payment],
        amountPaid: updatedAmountPaid,
        balanceDue: updatedBalanceDue,
        status: updatedStatus,
        lastUpdatedOn: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to record payment');
    }

    const updatedBill = await response.json();
    return { 
      success: true, 
      data: updatedBill,
      message: 'Payment recorded successfully'
    };
  } catch (error) {
    console.error('Error recording payment:', error);
    return { 
      success: false, 
      error: 'Failed to record payment. Please try again.' 
    };
  }
}

/**
 * Delete a bill (only if draft)
 */
export async function deleteBill(billId) {
  try {
    // First check if bill can be deleted
    const billResponse = await fetch(`${API_BASE_URL}/bills/${billId}`);
    
    if (!billResponse.ok) {
      return { success: false, error: 'Bill not found' };
    }

    const bill = await billResponse.json();

    if (bill.status !== 'draft') {
      return { 
        success: false, 
        error: 'Only draft bills can be deleted' 
      };
    }

    const response = await fetch(`${API_BASE_URL}/bills/${billId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error('Failed to delete bill');
    }

    return { 
      success: true,
      message: 'Bill deleted successfully'
    };
  } catch (error) {
    console.error('Error deleting bill:', error);
    return { 
      success: false, 
      error: 'Failed to delete bill. Please try again.' 
    };
  }
}

// ============================================================================
// SUPPLIERS ACTIONS
// ============================================================================

/**
 * Fetch all suppliers
 */
export async function getSuppliers() {
  try {
    const response = await fetch(`${API_BASE_URL}/suppliers`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch suppliers');
    }

    const suppliers = await response.json();
    return { success: true, data: suppliers };
  } catch (error) {
    console.error('Error fetching suppliers:', error);
    return { 
      success: false, 
      error: 'Failed to load suppliers. Please try again.' 
    };
  }
}

/**
 * Get supplier by ID
 */
export async function getSupplierById(supplierId) {
  try {
    const response = await fetch(`${API_BASE_URL}/suppliers/${supplierId}`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      if (response.status === 404) {
        return { success: false, error: 'Supplier not found' };
      }
      throw new Error('Failed to fetch supplier');
    }

    const supplier = await response.json();
    return { success: true, data: supplier };
  } catch (error) {
    console.error('Error fetching supplier:', error);
    return { 
      success: false, 
      error: 'Failed to load supplier details. Please try again.' 
    };
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Generate next bill number
 */
export async function generateBillNumber() {
  try {
    const response = await fetch(`${API_BASE_URL}/bills`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch bills');
    }

    const bills = await response.json();
    const year = new Date().getFullYear();
    
    // Find the highest bill number for current year
    const currentYearBills = bills.filter(bill => 
      bill.billNumber.includes(`BILL-${year}`)
    );
    
    const nextNumber = currentYearBills.length + 1;
    const billNumber = `BILL-${year}-${String(nextNumber).padStart(3, '0')}`;
    
    return { success: true, data: billNumber };
  } catch (error) {
    console.error('Error generating bill number:', error);
    return { 
      success: false, 
      error: 'Failed to generate bill number' 
    };
  }
}