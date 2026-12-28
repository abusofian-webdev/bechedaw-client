export const DEMO_CATEGORIES = [
  { _id: "books", name: "Books" },
  { _id: "electronics", name: "Electronics" },
  { _id: "fashion", name: "Fashion" },
  { _id: "furniture", name: "Furniture" },
  { _id: "home-appliances", name: "Home Appliances" },
  { _id: "vehicles", name: "Vehicles" },
];

export const DEMO_LISTINGS = [
  {
    _id: "samsung-4k-tv",
    title: 'Samsung 43" 4K Smart TV',
    category: { name: "Home Appliances" },
    condition: "refurbished",
    featured: true,
    price: 34000,
    location: "Dhaka",
    views: 112,
    seller: { name: "Dhaka Tech Mart", shop: "Mirpur Electronics" },
    description:
      "Refurbished Samsung 43-inch 4K Crystal UHD Smart TV with remote, wall mount, and 6-month service warranty.",
    images: [
      "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=1000&q=80",
    ],
  },
  {
    _id: "iphone-12-128gb",
    title: "iPhone 12 — 128GB, Battery 89%",
    category: { name: "Electronics" },
    condition: "used",
    featured: true,
    price: 28500,
    location: "Dhaka",
    views: 185,
    seller: { name: "Rafiq Hasan", shop: "Dhanmondi Gadgets" },
    description:
      "Used iPhone 12 in great condition. Face ID working perfectly, original box and charging cable included.",
    images: [
      "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=1000&q=80",
    ],
  },
  {
    _id: "honda-cg-125-2019",
    title: "Honda CG 125 (2019)",
    category: { name: "Vehicles" },
    condition: "used",
    featured: true,
    price: 115000,
    location: "Sylhet",
    views: 95,
    seller: { name: "Test Seller", shop: "Dhaka Gadgets" },
    description:
      "Well-maintained bike, papers up to date. Smooth engine, new tires, ready for immediate transfer.",
    images: [
      "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1000&q=80",
    ],
  },
  {
    _id: "macbook-air-m1-2020",
    title: "MacBook Air M1 (2020)",
    category: { name: "Electronics" },
    condition: "like-new",
    featured: true,
    price: 72000,
    location: "Chattogram",
    views: 140,
    seller: { name: "Tasnim Karim", shop: "CTG Apple Hub" },
    description:
      "Like-new MacBook Air M1, 8GB/256GB, battery cycle count low. Comes with original MagSafe/USB-C charger.",
    images: [
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1000&q=80",
    ],
  },
  {
    _id: "sony-wh1000xm4",
    title: "Sony WH-1000XM4 Headphones",
    category: { name: "Electronics" },
    condition: "like-new",
    featured: true,
    price: 18500,
    location: "Dhaka",
    views: 84,
    seller: { name: "Nabil Ahmed", shop: "Banani Audio" },
    description:
      "Active noise cancelling wireless headphones with carrying case and original USB-C cable.",
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80",
    ],
  },
  {
    _id: "wooden-study-desk",
    title: "Solid Wood Study Desk",
    category: { name: "Furniture" },
    condition: "used",
    featured: true,
    price: 7500,
    location: "Chattogram",
    views: 63,
    seller: { name: "Sadia Islam", shop: "Home Finds BD" },
    description:
      "Spacious mahogany study table with two drawers. No structural damage, ready to pick up.",
    images: [
      "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=1000&q=80",
    ],
  },
  {
    _id: "canon-eos-200d",
    title: "Canon EOS 200D DSLR + 18-55mm",
    category: { name: "Electronics" },
    condition: "used",
    featured: true,
    price: 38000,
    location: "Rajshahi",
    views: 129,
    seller: { name: "Imran Hossain", shop: "Lens Corner" },
    description:
      "Great for photography and vlogging. Includes kit lens, 2 batteries, charger, and camera bag.",
    images: [
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1000&q=80",
    ],
  },
  {
    _id: "ergonomic-office-chair",
    title: "Ergonomic Mesh Office Chair",
    category: { name: "Furniture" },
    condition: "like-new",
    featured: true,
    price: 9200,
    location: "Dhaka",
    views: 77,
    seller: { name: "Farhan Kabir", shop: "Uttara Workspace" },
    description:
      "Breathable mesh back, adjustable headrest and lumbar support. Used for only 4 months.",
    images: [
      "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=1000&q=80",
    ],
  },
  {
    _id: "atomic-habits-bundle",
    title: "Productivity Book Bundle (4 Books)",
    category: { name: "Books" },
    condition: "like-new",
    featured: true,
    price: 1100,
    location: "Khulna",
    views: 52,
    seller: { name: "Bookworm BD", shop: "Reader's Shelf" },
    description:
      "Includes Atomic Habits, Deep Work, Psychology of Money, and Rich Dad Poor Dad. Clean pages, no markings.",
    images: [
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1000&q=80",
    ],
  },
  {
    _id: "denim-jacket-mens",
    title: "Classic Denim Jacket (Size L)",
    category: { name: "Fashion" },
    condition: "used",
    featured: true,
    price: 1650,
    location: "Dhaka",
    views: 46,
    seller: { name: "Arafat Rahman", shop: "Urban Thrift" },
    description:
      "Heavyweight blue denim jacket in excellent condition. Worn only a few times.",
    images: [
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1000&q=80",
    ],
  },
  {
    _id: "mountain-bike-26",
    title: "26-Inch Mountain Bicycle",
    category: { name: "Vehicles" },
    condition: "used",
    featured: true,
    price: 12500,
    location: "Chattogram",
    views: 103,
    seller: { name: "Mehedi Hasan", shop: "Cycle Hub BD" },
    description:
      "21-speed gear cycle with front suspension and disc brakes. Recently serviced.",
    images: [
      "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=1000&q=80",
    ],
  },
  {
    _id: "espresso-coffee-maker",
    title: "Compact Espresso Coffee Maker",
    category: { name: "Home Appliances" },
    condition: "refurbished",
    featured: true,
    price: 8900,
    location: "Sylhet",
    views: 69,
    seller: { name: "Kitchen Plus", shop: "Sylhet Appliances" },
    description:
      "15-bar pressure espresso maker with milk frother wand. Fully tested and cleaned.",
    images: [
      "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=1000&q=80",
    ],
  },
];