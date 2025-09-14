// utils/validators.ts

export function validateBudget(minBudget: number, maxBudget: number): boolean {
  return minBudget <= maxBudget;
}

// CSV row validator: checks required fields
export type BuyerCSVRow = {
  fullName: string;
  phone: string;
  city: string;
  propertyType: string;
  status: string;
};

export function validateCSVRow(row: Partial<BuyerCSVRow>): boolean {
  if (!row.fullName || !row.phone || !row.city || !row.propertyType || !row.status) {
    return false;
  }
  // Optional: validate phone number
  const phoneRegex = /^[0-9]{10}$/;
  if (!phoneRegex.test(row.phone)) return false;

  // Optional: validate status
  const validStatuses = ["New","Qualified","Contacted","Visited","Negotiation","Converted","Dropped"];
  if (!validStatuses.includes(row.status)) return false;

  return true;
}

// Example: validate email
export function validateEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}
