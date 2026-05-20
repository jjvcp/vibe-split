import { Item, Person, TaxConfig } from "./types";

export interface Preset {
  name: string;
  description: string;
  people: Person[];
  items: Item[];
  taxConfig: TaxConfig;
}

export const PRESETS: Preset[] = [
  {
    name: "🍕 Pizza Night Split",
    description: "Classic wood-fired dinner with unequal sharing",
    taxConfig: {
      serviceChargePercent: 5,
      cgstPercent: 2.5,
      sgstPercent: 2.5,
    },
    people: [
      { id: "p1", name: "Alice" },
      { id: "p2", name: "Bob" },
      { id: "p3", name: "Charlie" },
      { id: "p4", name: "Diana" },
    ],
    items: [
      {
        id: "i1",
        name: "Artisanal Sourdough Garlic Bread",
        price: 320,
        quantity: 2,
        sharedWith: ["p1", "p2", "p3", "p4"], // Shared by everyone
      },
      {
        id: "i2",
        name: "Double Cheese Margherita (Large)",
        price: 590,
        quantity: 1,
        sharedWith: ["p1", "p2", "p3"], // Eaten by Alice, Bob, Charlie only
      },
      {
        id: "i3",
        name: "Smoked Chicken & Mushroom Pizza",
        price: 680,
        quantity: 1,
        sharedWith: ["p2", "p3", "p4"], // Bob, Charlie, Diana
      },
      {
        id: "i4",
        name: "Craft Lemonade Pint",
        price: 180,
        quantity: 3,
        sharedWith: ["p1", "p2", "p4"], // Alice, Bob, Diana had drinks
      },
      {
        id: "i5",
        name: "Tiramisu Classic Jar",
        price: 260,
        quantity: 1,
        sharedWith: ["p1", "p4"], // Dessert split only between Alice and Diana
      }
    ],
  },
  {
    name: "☕ Café Brunch",
    description: "Sunday morning coffee & toasts",
    taxConfig: {
      serviceChargePercent: 10,
      cgstPercent: 9,
      sgstPercent: 9,
    },
    people: [
      { id: "p1", name: "Rahul" },
      { id: "p2", name: "Priya" },
      { id: "p3", name: "Amit" },
    ],
    items: [
      {
        id: "i1",
        name: "Fluffy Avocado Toast",
        price: 450,
        quantity: 1,
        sharedWith: ["p1", "p2"],
      },
      {
        id: "i2",
        name: "Loaded Acai Smoothie Bowl",
        price: 380,
        quantity: 1,
        sharedWith: ["p2", "p3"],
      },
      {
        id: "i3",
        name: "Truffle Fries Basket",
        price: 280,
        quantity: 2,
        sharedWith: ["p1", "p2", "p3"],
      },
      {
        id: "i4",
        name: "Flat White Coffee",
        price: 220,
        quantity: 1,
        sharedWith: ["p1"],
      },
      {
        id: "i5",
        name: "Iced Caramel Macchiato",
        price: 240,
        quantity: 1,
        sharedWith: ["p3"],
      }
    ],
  }
];
