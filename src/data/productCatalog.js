const sampleProducts = {
  "dairy-bread-eggs": [
    { name: "Full Cream Milk", price: 32, costPrice: 25 },
    { name: "Farm Fresh Eggs (6 pcs)", price: 58, costPrice: 44 },
    { name: "Whole Wheat Bread", price: 45, costPrice: 34 },
  ],
  "fruits-vegetables": [
    { name: "Fresh Bananas (6 pcs)", price: 40, costPrice: 30 },
    { name: "Red Apples (4 pcs)", price: 120, costPrice: 94 },
    { name: "Farm Tomatoes (500 g)", price: 35, costPrice: 26 },
  ],
  "snacks-munchies": [
    { name: "Classic Salted Chips", price: 20, costPrice: 14 },
    { name: "Masala Peanuts", price: 45, costPrice: 33 },
    { name: "Butter Popcorn", price: 60, costPrice: 45 },
  ],
  "sweet-tooth": [
    { name: "Milk Chocolate Bar", price: 40, costPrice: 29 },
    { name: "Chocolate Cookies", price: 75, costPrice: 55 },
    { name: "Vanilla Ice Cream", price: 110, costPrice: 82 },
  ],
  "cleaning-essentials": [
    { name: "Dishwash Liquid", price: 99, costPrice: 73 },
    { name: "Laundry Detergent (1 kg)", price: 145, costPrice: 112 },
    { name: "Floor Cleaner", price: 120, costPrice: 91 },
  ],
  "sauces-spreads": [
    { name: "Classic Tomato Ketchup", price: 85, costPrice: 64 },
    { name: "Creamy Peanut Butter", price: 180, costPrice: 140 },
    { name: "Green Chilli Sauce", price: 65, costPrice: 48 },
  ],
  "pet-care": [
    { name: "Adult Dog Food (1 kg)", price: 260, costPrice: 205 },
    { name: "Cat Food (400 g)", price: 135, costPrice: 105 },
    { name: "Pet Treats", price: 90, costPrice: 66 },
  ],
  "pharma-wellness": [
    { name: "Daily Vitamin Tablets", price: 149, costPrice: 116 },
    { name: "Hand Sanitizer (100 ml)", price: 55, costPrice: 39 },
    { name: "Digital Thermometer", price: 199, costPrice: 155 },
  ],
};

export const getCatalogProducts = (categories, adminProducts = []) => {
  const productsByCategory = categories.map((category) => [
    ...(sampleProducts[category.slug] ?? []).map((product, index) => ({
      id: `${category.slug}-sample-${index}`,
      ...product,
      image: category.image,
      category: category.name,
    })),
    ...adminProducts.filter((product) => product.category === category.name),
  ]);
  const interleavedProducts = [];
  const maxProductsPerCategory = Math.max(
    0,
    ...productsByCategory.map((products) => products.length),
  );

  for (let index = 0; index < maxProductsPerCategory; index += 1) {
    productsByCategory.forEach((products) => {
      if (products[index]) interleavedProducts.push(products[index]);
    });
  }

  return interleavedProducts;
};
