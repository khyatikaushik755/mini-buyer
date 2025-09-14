// __tests__/validators.test.ts
import { validateBudget, validateCSVRow, validateEmail, BuyerCSVRow } from "../utils/validators";

describe("validateBudget", () => {
  it("returns true if minBudget <= maxBudget", () => {
    expect(validateBudget(1000, 5000)).toBe(true);
  });

  it("returns false if minBudget > maxBudget", () => {
    expect(validateBudget(5000, 1000)).toBe(false);
  });
});

describe("validateCSVRow", () => {
  const validRow: BuyerCSVRow = {
    fullName: "John Doe",
    phone: "9876543210",
    city: "Mohali",
    propertyType: "Villa",
    status: "New",
  };

  it("returns true for valid CSV row", () => {
    expect(validateCSVRow(validRow)).toBe(true);
  });

  it("returns false if a required field is missing", () => {
    const invalidRow = { ...validRow, city: "" };
    expect(validateCSVRow(invalidRow)).toBe(false);
  });

  it("returns false if phone is invalid", () => {
    const invalidRow = { ...validRow, phone: "12345" };
    expect(validateCSVRow(invalidRow)).toBe(false);
  });

  it("returns false if status is invalid", () => {
    const invalidRow = { ...validRow, status: "InvalidStatus" };
    expect(validateCSVRow(invalidRow)).toBe(false);
  });
});

describe("validateEmail", () => {
  it("returns true for valid email", () => {
    expect(validateEmail("test@example.com")).toBe(true);
  });

  it("returns false for invalid email", () => {
    expect(validateEmail("invalid-email")).toBe(false);
  });
});
