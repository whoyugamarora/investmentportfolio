// src/utils/xirr.test.js
import { xirr, xnpv } from "./xirr";

describe("xnpv", () => {
  it("returns sum of discounted cashflows at rate 0", () => {
    const flows = [
      { date: new Date("2023-01-01"), amount: -1000 },
      { date: new Date("2024-01-01"), amount: 1100 },
    ];
    // At rate=0, xnpv = -1000 + 1100 = 100
    expect(xnpv(0, flows)).toBeCloseTo(100, 2);
  });

  it("returns 0 when rate equals the actual XIRR", () => {
    const flows = [
      { date: new Date("2023-01-01"), amount: -1000 },
      { date: new Date("2024-01-01"), amount: 1100 },
    ];
    const rate = xirr(flows);
    expect(xnpv(rate, flows)).toBeCloseTo(0, 4);
  });
});

describe("xirr", () => {
  it("returns null for fewer than 2 cashflows", () => {
    expect(xirr([{ date: new Date(), amount: -1000 }])).toBeNull();
  });

  it("returns null when all dates are identical", () => {
    const d = new Date("2023-06-01");
    expect(xirr([
      { date: d, amount: -1000 },
      { date: d, amount: 1100 },
    ])).toBeNull();
  });

  it("computes ~10% annualised return correctly", () => {
    const flows = [
      { date: new Date("2023-01-01"), amount: -1000 },
      { date: new Date("2024-01-01"), amount: 1100 },
    ];
    const rate = xirr(flows);
    expect(rate).not.toBeNull();
    expect(rate).toBeCloseTo(0.1, 2);
  });

  it("computes correct XIRR for multi-cashflow scenario", () => {
    // Two investments of 500 each, 6 months apart, terminal value 1200 after 1 year
    const flows = [
      { date: new Date("2023-01-01"), amount: -500 },
      { date: new Date("2023-07-01"), amount: -500 },
      { date: new Date("2024-01-01"), amount: 1200 },
    ];
    const rate = xirr(flows);
    expect(rate).not.toBeNull();
    // NPV at computed rate should be near 0
    expect(xnpv(rate, flows)).toBeCloseTo(0, 3);
  });

  it("handles string dates", () => {
    const flows = [
      { date: "2023-01-01", amount: -1000 },
      { date: "2024-01-01", amount: 1100 },
    ];
    const rate = xirr(flows);
    expect(rate).not.toBeNull();
    expect(rate).toBeCloseTo(0.1, 2);
  });

  it("returns a negative rate for a loss", () => {
    const flows = [
      { date: new Date("2023-01-01"), amount: -1000 },
      { date: new Date("2024-01-01"), amount: 900 },
    ];
    const rate = xirr(flows);
    expect(rate).not.toBeNull();
    expect(rate).toBeLessThan(0);
  });

  it("handles unsorted input dates", () => {
    const flows = [
      { date: new Date("2024-01-01"), amount: 1100 },
      { date: new Date("2023-01-01"), amount: -1000 },
    ];
    const rate = xirr(flows);
    expect(rate).not.toBeNull();
    expect(rate).toBeCloseTo(0.1, 2);
  });
});
