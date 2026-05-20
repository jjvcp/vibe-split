export interface Person {
  id: string;
  name: string;
}

export interface Item {
  id: string;
  name: string;
  price: number;
  quantity: number;
  sharedWith: string[]; // array of Person IDs who share this item
}

export interface TaxConfig {
  serviceChargePercent: number;
  cgstPercent: number;
  sgstPercent: number;
}

export interface PersonSummary {
  personId: string;
  name: string;
  itemSubtotal: number;
  taxShare: number;
  totalOwed: number;
  itemsEaten: {
    itemName: string;
    itemPrice: number;
    itemQty: number;
    shareCount: number;
    individualShare: number;
  }[];
}

export interface BillSummary {
  foodSubtotal: number;
  serviceChargeAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  totalTaxesAndFees: number;
  grandTotal: number;
  personSummaries: PersonSummary[];
}
