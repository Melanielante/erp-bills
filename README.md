# Bills Module - Server Actions Implementation Guide

This guide will help you convert your bills module from client-side fetch calls to proper **server-side actions** using Next.js Server Actions.

## 📋 What Changed?

### Before (Client-Side)
- Direct `fetch()` calls in components
- Data fetching in `useEffect` hooks
- No proper error handling
- Network requests visible in browser
- Potential security issues with API endpoints

### After (Server-Side)
- All data operations in server actions
- Type-safe with proper error handling
- Better security (API keys stay on server)
- Improved performance with caching
- Loading states with `useTransition` hook

---

## 🗂️ File Structure

```
your-app/
├── app/
│   └── actions/
│       └── bills-actions.js          ← Server actions (NEW)
├── components/
│   ├── bills/
│   │   ├── BillsListPage.jsx        ← Updated
│   │   ├── CreateBillPage.jsx       ← Updated
│   │   └── BillDetailPage.jsx       ← Updated
│   ├── ui/
│   │   ├── Button.jsx
│   │   ├── Card.jsx
│   │   └── Table.jsx
│   └── StatusBadge.jsx
└── .env.local                        ← Add API URL
```

---

## 🚀 Step-by-Step Implementation

### Step 1: Create the Server Actions File

Create a new file: `app/actions/bills-actions.js`

```javascript
'use server'

// Copy the entire contents from bills-actions.js
```

**Key Points:**
- Must have `'use server'` at the top
- Contains ALL data operations (CRUD)
- Returns consistent format: `{ success: boolean, data?: any, error?: string }`
- Handles all error cases gracefully

### Step 2: Set Up Environment Variables

Create/update `.env.local`:

```bash
# Server-side environment variable (no NEXT_PUBLIC_ prefix for server actions)
API_URL=http://localhost:3001
```

**Note**: Since this is a server action, we use `API_URL` (not `NEXT_PUBLIC_API_URL`). The `NEXT_PUBLIC_` prefix is only for variables that need to be exposed to the browser/client-side code.

### Step 3: Update Your Components

Replace your existing component files with the updated versions:

1. **BillsListPage.jsx** - List view with filtering
2. **CreateBillPage.jsx** - Create new bills with validation
3. **BillDetailPage.jsx** - View, approve, delete, and record payments

---

## 🔧 Key Features Implemented

### 1. Bills List Page
- ✅ Load bills from server
- ✅ Client-side filtering (search & status)
- ✅ Loading states
- ✅ Error handling with retry
- ✅ Empty states

### 2. Create Bill Page
- ✅ Load suppliers from server
- ✅ Auto-generate bill numbers
- ✅ Real-time calculations (tax, totals)
- ✅ Form validation
- ✅ Save as draft or approved
- ✅ Loading states during submission
- ✅ Success/error messages
- ✅ Auto-redirect after save

### 3. Bill Detail Page
- ✅ Load bill details
- ✅ Approve bills (with confirmation)
- ✅ Record payments (modal)
- ✅ Delete draft bills
- ✅ View payment history
- ✅ Audit trail display
- ✅ Status-based actions

---

## 📊 Server Actions Reference

### Bills Actions

| Action | Description | Parameters | Returns |
|--------|-------------|------------|---------|
| `getBills()` | Fetch all bills | None | `{ success, data: Bill[] }` |
| `getBillById(id)` | Fetch single bill | `billId: string` | `{ success, data: Bill }` |
| `createBill(data)` | Create new bill | `billData: object` | `{ success, data: Bill, message }` |
| `updateBill(id, updates)` | Update bill | `billId, updates: object` | `{ success, data: Bill, message }` |
| `approveBill(id)` | Approve a bill | `billId: string` | `{ success, data: Bill, message }` |
| `recordPayment(id, payment)` | Record payment | `billId, paymentData: object` | `{ success, data: Bill, message }` |
| `deleteBill(id)` | Delete draft bill | `billId: string` | `{ success, message }` |

### Suppliers Actions

| Action | Description | Parameters | Returns |
|--------|-------------|------------|---------|
| `getSuppliers()` | Fetch all suppliers | None | `{ success, data: Supplier[] }` |
| `getSupplierById(id)` | Fetch single supplier | `supplierId: string` | `{ success, data: Supplier }` |

### Utility Actions

| Action | Description | Parameters | Returns |
|--------|-------------|------------|---------|
| `generateBillNumber()` | Generate next bill number | None | `{ success, data: string }` |

---

## 🎯 Usage Examples

### Example 1: Load Bills
```javascript
"use client";

import { useEffect, useState } from "react";
import { getBills } from "../actions/bills-actions";

export default function MyComponent() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadBills() {
      const result = await getBills();
      
      if (result.success) {
        setBills(result.data);
      }
      
      setLoading(false);
    }

    loadBills();
  }, []);

  // ... render logic
}
```

### Example 2: Create Bill with Loading State
```javascript
"use client";

import { useTransition } from "react";
import { createBill } from "../actions/bills-actions";

export default function MyComponent() {
  const [isPending, startTransition] = useTransition();

  const handleSubmit = async () => {
    startTransition(async () => {
      const result = await createBill(billData);
      
      if (result.success) {
        // Handle success
        console.log("Bill created:", result.data);
      } else {
        // Handle error
        console.error("Error:", result.error);
      }
    });
  };

  return (
    <button onClick={handleSubmit} disabled={isPending}>
      {isPending ? "Saving..." : "Save Bill"}
    </button>
  );
}
```

### Example 3: Record Payment
```javascript
const handleRecordPayment = async (paymentData) => {
  const result = await recordPayment(billId, {
    date: "2026-01-30",
    amount: 50000,
    method: "Bank Transfer",
    reference: "TXN-12345"
  });

  if (result.success) {
    // Update UI with result.data
    setBill(result.data);
  } else {
    // Show error
    setError(result.error);
  }
};
```

---

## 🔒 Security Benefits

1. **API Keys Hidden**: Server-side code never exposes API URLs to client
2. **Validation**: All data validated on server before database operations
3. **Error Messages**: Generic errors sent to client, detailed logs on server
4. **Authorization**: Easy to add auth checks in server actions

---

## 🎨 UI/UX Improvements

1. **Loading States**: Uses `useTransition` for pending states
2. **Error Handling**: User-friendly error messages with retry options
3. **Success Feedback**: Toast-style messages for completed actions
4. **Optimistic Updates**: Can be added easily with server actions
5. **Disabled States**: Buttons automatically disabled during operations

---

## 🧪 Testing Checklist

### Bills List
- [ ] Bills load on page mount
- [ ] Search filters work
- [ ] Status filter works
- [ ] Navigation to detail page works
- [ ] Empty state shows when no bills
- [ ] Error state shows on API failure

### Create Bill
- [ ] Suppliers load correctly
- [ ] Bill number auto-generates
- [ ] Line item calculations work (tax, totals)
- [ ] Can add/remove line items
- [ ] Validation works (empty fields)
- [ ] Save as draft works
- [ ] Save & approve works
- [ ] Redirects to list after save

### Bill Detail
- [ ] Bill details load correctly
- [ ] Approve button works (draft only)
- [ ] Delete button works (draft only)
- [ ] Record payment modal opens
- [ ] Payment validation works
- [ ] Payment recording updates bill
- [ ] Payment history displays
- [ ] Status badge updates correctly

---

## 🐛 Common Issues & Solutions

### Issue 1: "use server" Error
**Problem**: Getting error about 'use server' directive

**Solution**: Make sure:
- File is named `.js` not `.jsx`
- 'use server' is the FIRST line (no comments before)
- You're using Next.js 13.4+ with App Router

### Issue 2: Actions Not Found
**Problem**: Import errors for actions

**Solution**: Check file path:
```javascript
// Correct
import { getBills } from "../actions/bills-actions";

// Wrong (if using pages directory)
import { getBills } from "@/app/actions/bills-actions";
```

### Issue 3: Data Not Updating
**Problem**: Component doesn't re-render after action

**Solution**: Make sure to update state:
```javascript
const result = await createBill(data);
if (result.success) {
  setBills([...bills, result.data]); // Update state!
}
```

### Issue 4: CORS Errors
**Problem**: Still getting CORS errors

**Solution**: Server actions run on server, not client. Check:
- API_BASE_URL is set correctly
- JSON server is running (`npm run server`)
- Port 3001 is not blocked

---

## 🚦 Next Steps

### Short Term
1. ✅ Implement server actions (DONE)
2. ✅ Add loading states (DONE)
3. ✅ Add error handling (DONE)
4. ⏳ Add edit bill functionality
5. ⏳ Add bulk operations (approve multiple, delete multiple)

### Medium Term
1. Add authentication
2. Add user permissions
3. Add bill attachments (receipts, invoices)
4. Add bill templates
5. Add recurring bills

### Long Term
1. Add email notifications
2. Add payment reminders
3. Add analytics dashboard
4. Add export to PDF
5. Add integration with accounting software

---

## 📚 Additional Resources

- [Next.js Server Actions Docs](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations)
- [React useTransition Hook](https://react.dev/reference/react/useTransition)
- [Error Handling Best Practices](https://nextjs.org/docs/app/building-your-application/routing/error-handling)

---

## 💡 Tips

1. **Always use useTransition**: For better UX during async operations
2. **Consistent return format**: All actions return `{ success, data?, error? }`
3. **Validate on server**: Never trust client-side validation alone
4. **Log errors**: Use `console.error()` in server actions for debugging
5. **Cache strategically**: Use `cache: 'no-store'` for fresh data, consider caching for static data

---

## 🤝 Support

If you encounter issues:
1. Check the console for errors
2. Verify your `.env.local` is set up correctly
3. Make sure JSON server is running
4. Review the common issues section above

---

**Happy Coding! 🎉**