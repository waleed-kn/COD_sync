export type DemoOrderStatus =
  | "PENDING"
  | "SHIPPED"
  | "DELIVERED"
  | "RETURNED"
  | "PAID";

export interface DemoOrderFixture {
  customerName: string;
  phone: string;
  address: string;
  product: string;
  quantity: number;
  totalAmount: number;
  courierName: string;
  trackingNumber: string;
  status: DemoOrderStatus;
  /** Days ago from seed time so orders appear in a realistic recent sequence */
  daysAgo: number;
}

export const DEMO_USER = {
  name: "Ayesha Textiles (Demo)",
  email: "demo@codsync.test",
  password: "Demo12345!",
} as const;

export const DEMO_ORDERS: DemoOrderFixture[] = [
  // 11 MATCHED rows (TCS-1001 to TCS-1011)
  // TCS-1001 to TCS-1007: DELIVERED (7 orders)
  {
    customerName: "Ayesha Khan",
    phone: "923001112201",
    address: "House 14, Street 6, Phase 2, Hayatabad, Peshawar",
    product: "3-Piece Embroidered Lawn Suit",
    quantity: 1,
    totalAmount: 2800,
    courierName: "TCS",
    trackingNumber: "TCS-1001",
    status: "DELIVERED",
    daysAgo: 8,
  },
  {
    customerName: "Usman Ali",
    phone: "923211112202",
    address: "Flat 5B, Gulberg III, Main Boulevard, Lahore",
    product: "Classic Leather Wallet",
    quantity: 1,
    totalAmount: 1950,
    courierName: "TCS",
    trackingNumber: "TCS-1002",
    status: "DELIVERED",
    daysAgo: 8,
  },
  {
    customerName: "Sara Malik",
    phone: "923121112203",
    address: "Plot 22, Block 6, PECHS, Karachi",
    product: "Crossbody Tote Handbag",
    quantity: 1,
    totalAmount: 3600,
    courierName: "TCS",
    trackingNumber: "TCS-1003",
    status: "DELIVERED",
    daysAgo: 7,
  },
  {
    customerName: "Hamza Tariq",
    phone: "923331112204",
    address: "House 8, Street 19, Sector F-10/2, Islamabad",
    product: "Cotton Polo Shirt (Navy)",
    quantity: 2,
    totalAmount: 4200,
    courierName: "TCS",
    trackingNumber: "TCS-1004",
    status: "DELIVERED",
    daysAgo: 7,
  },
  {
    customerName: "Fatima Noor",
    phone: "923451112205",
    address: "House 31, University Town, Old Bara Road, Peshawar",
    product: "Silk Chiffon Dupatta Set",
    quantity: 1,
    totalAmount: 2400,
    courierName: "TCS",
    trackingNumber: "TCS-1005",
    status: "DELIVERED",
    daysAgo: 6,
  },
  {
    customerName: "Bilal Ahmed",
    phone: "923011112206",
    address: "House 77, Block H, DHA Phase 1, Lahore",
    product: "Fleece Pullover Hoodie",
    quantity: 1,
    totalAmount: 3100,
    courierName: "TCS",
    trackingNumber: "TCS-1006",
    status: "DELIVERED",
    daysAgo: 6,
  },
  {
    customerName: "Zainab Shah",
    phone: "923221112207",
    address: "Apartment 12C, Clifton Block 4, Karachi",
    product: "Herbal Skincare Gift Box",
    quantity: 1,
    totalAmount: 2650,
    courierName: "TCS",
    trackingNumber: "TCS-1007",
    status: "DELIVERED",
    daysAgo: 5,
  },

  // TCS-1008 and TCS-1009: SHIPPED (2 orders)
  {
    customerName: "Hassan Javed",
    phone: "923111112208",
    address: "House 45, Street 4, Sector G-11/3, Islamabad",
    product: "Wireless Bluetooth Earbuds",
    quantity: 1,
    totalAmount: 2780,
    courierName: "TCS",
    trackingNumber: "TCS-1008",
    status: "SHIPPED",
    daysAgo: 5,
  },
  {
    customerName: "Hina Qureshi",
    phone: "923021112209",
    address: "House 19, Phase 4, Hayatabad, Peshawar",
    product: "Handcrafted Khussa (Size 38)",
    quantity: 1,
    totalAmount: 2150,
    courierName: "TCS",
    trackingNumber: "TCS-1009",
    status: "SHIPPED",
    daysAgo: 4,
  },

  // TCS-1010: RETURNED (1 order)
  {
    customerName: "Kamran Siddiqui",
    phone: "923341112210",
    address: "House 102, Model Town C-Block, Lahore",
    product: "Denim Jacket (Medium)",
    quantity: 1,
    totalAmount: 4500,
    courierName: "TCS",
    trackingNumber: "TCS-1010",
    status: "RETURNED",
    daysAgo: 4,
  },

  // TCS-1011: PAID (1 order)
  {
    customerName: "Mariam Raza",
    phone: "923461112211",
    address: "House 6A, Gulshan-e-Iqbal Block 13-D, Karachi",
    product: "Printed Cotton Kurta",
    quantity: 1,
    totalAmount: 1850,
    courierName: "TCS",
    trackingNumber: "TCS-1011",
    status: "PAID",
    daysAgo: 4,
  },

  // 3 AMOUNT_MISMATCH rows (TCS-1012 to TCS-1014): DELIVERED
  // Settlement amounts: 2250 (-150), 3000 (-200), 1900 (+100)
  {
    customerName: "Danish Mehmood",
    phone: "923031112212",
    address: "House 27, Street 11, Sector I-8/4, Islamabad",
    product: "Canvas Laptop Backpack",
    quantity: 1,
    totalAmount: 2400,
    courierName: "TCS",
    trackingNumber: "TCS-1012",
    status: "DELIVERED",
    daysAgo: 3,
  },
  {
    customerName: "Nadia Farooq",
    phone: "923231112213",
    address: "House 9, Defense Colony, Warsak Road, Peshawar",
    product: "Winter Pashmina Shawl",
    quantity: 1,
    totalAmount: 3200,
    courierName: "TCS",
    trackingNumber: "TCS-1013",
    status: "DELIVERED",
    daysAgo: 3,
  },
  {
    customerName: "Saad Abdullah",
    phone: "923131112214",
    address: "House 54, Johar Town Block G1, Lahore",
    product: "Stainless Steel Thermal Flask",
    quantity: 1,
    totalAmount: 1800,
    courierName: "TCS",
    trackingNumber: "TCS-1014",
    status: "DELIVERED",
    daysAgo: 2,
  },

  // 4 orders NOT in the settlement file (TCS-1015 to TCS-1018): SHIPPED
  {
    customerName: "Amina Yousaf",
    phone: "923351112215",
    address: "Flat 3A, North Nazimabad Block H, Karachi",
    product: "Organza Festive Dupatta",
    quantity: 1,
    totalAmount: 2200,
    courierName: "TCS",
    trackingNumber: "TCS-1015",
    status: "SHIPPED",
    daysAgo: 2,
  },
  {
    customerName: "Faisal Nawaz",
    phone: "923471112216",
    address: "House 12, Street 8, Sector E-11/2, Islamabad",
    product: "Sports Running Shoes (Size 42)",
    quantity: 1,
    totalAmount: 4900,
    courierName: "TCS",
    trackingNumber: "TCS-1016",
    status: "SHIPPED",
    daysAgo: 1,
  },
  {
    customerName: "Sanaullah Afridi",
    phone: "923041112217",
    address: "House 63, Phase 6, Hayatabad, Peshawar",
    product: "Peshawari Chappal (Brown)",
    quantity: 1,
    totalAmount: 3400,
    courierName: "TCS",
    trackingNumber: "TCS-1017",
    status: "SHIPPED",
    daysAgo: 1,
  },
  {
    customerName: "Rabia Aslam",
    phone: "923241112218",
    address: "House 88, Bahria Town Sector C, Lahore",
    product: "Ceramic Coffee Mug Set",
    quantity: 2,
    totalAmount: 2600,
    courierName: "TCS",
    trackingNumber: "TCS-1018",
    status: "SHIPPED",
    daysAgo: 1,
  },
];
