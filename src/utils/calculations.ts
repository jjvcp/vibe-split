import { Person, Item, TaxConfig, BillSummary, PersonSummary } from "../types";

/**
 * Calculates the complete bill split based on participants, items, and tax configurations.
 */
export function calculateBill(
  people: Person[],
  items: Item[],
  taxConfig: TaxConfig
): BillSummary {
  const foodSubtotal = items.reduce((acc, item) => {
    return acc + (item.price * item.quantity);
  }, 0);

  // Global taxes and fees calculated on the food subtotal
  const scPercent = taxConfig.serviceChargePercent || 0;
  const cgstPercent = taxConfig.cgstPercent || 0;
  const sgstPercent = taxConfig.sgstPercent || 0;

  const totalTaxPercent = scPercent + cgstPercent + sgstPercent;
  const totalTaxesAndFees = (foodSubtotal * totalTaxPercent) / 100;

  const serviceChargeAmount = (foodSubtotal * scPercent) / 100;
  const cgstAmount = (foodSubtotal * cgstPercent) / 100;
  const sgstAmount = (foodSubtotal * sgstPercent) / 100;

  const grandTotal = foodSubtotal + totalTaxesAndFees;

  const totalPeopleCount = people.length;
  const taxSharePerPerson = totalPeopleCount > 0 ? totalTaxesAndFees / totalPeopleCount : 0;

  // Initialize summary for each person
  const personSummariesMap: Record<string, PersonSummary> = {};
  for (const person of people) {
    personSummariesMap[person.id] = {
      personId: person.id,
      name: person.name,
      itemSubtotal: 0,
      taxShare: taxSharePerPerson,
      totalOwed: taxSharePerPerson, // starts with their equal share of global taxes
      itemsEaten: []
    };
  }

  // Distribute items
  for (const item of items) {
    const itemTotal = item.price * item.quantity;
    const checkedPeopleIds = item.sharedWith.filter(pid => 
      people.some(p => p.id === pid)
    );
    const shareCount = checkedPeopleIds.length;

    if (shareCount > 0) {
      const sharePrice = itemTotal / shareCount;
      for (const pid of checkedPeopleIds) {
        if (personSummariesMap[pid]) {
          personSummariesMap[pid].itemSubtotal += sharePrice;
          personSummariesMap[pid].totalOwed += sharePrice;
          personSummariesMap[pid].itemsEaten.push({
            itemName: item.name,
            itemPrice: item.price,
            itemQty: item.quantity,
            shareCount,
            individualShare: sharePrice
          });
        }
      }
    }
  }

  return {
    foodSubtotal,
    serviceChargeAmount,
    cgstAmount,
    sgstAmount,
    totalTaxesAndFees,
    grandTotal,
    personSummariesMap, // we also convert it to flat list below
    personSummaries: Object.values(personSummariesMap)
  } as unknown as BillSummary;
}

/**
 * Formats a number to 2 decimal places with localized comma positioning.
 */
export function formatCurrency(amount: number, currencySymbol: string = "₹"): string {
  if (isNaN(amount) || amount === null || amount === undefined) return `${currencySymbol}0.00`;
  return `${currencySymbol}${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
