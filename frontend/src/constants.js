export const CATEGORIES = [
  "Food",
  "Transport",
  "Rent",
  "Shopping",
  "Bills",
  "Health",
  "Entertainment",
  "Other",
];

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
export const formatMoney = (value) => money.format(Number(value));