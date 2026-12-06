// Ідемпотентний сід: перед вставкою перевіряється наявність документа.

const customerId = UUID("22222222-2222-2222-2222-222222222222");

if (db.reviews.countDocuments({ productId: 1, "author.customerId": customerId }) === 0) {
  db.reviews.insertOne({
    productId: 1,
    productName: "Еспресо-машина",      // денормалізований знімок з каталогу
    author: { customerId: customerId, displayName: "Влад" },
    rating: { value: 5 },
    text: "Працює тихо, кава густа. Збирається без інструкції.",
    isPublished: true,
    isVerifiedPurchase: true,
    version: 1,
    createdAt: new Date(),
    comments: [
      { customerId: UUID("33333333-3333-3333-3333-333333333333"),
        text: "А на скільки чашок вистачає резервуара?",
        createdAt: new Date() }
    ]
  });
}

// документ з іншим набором полів — у MongoDB схема не фіксована
if (db.reviews.countDocuments({ productId: 2 }) === 0) {
  db.reviews.insertOne({
    productId: 2,
    productName: "Кавові зерна, 1 кг",
    author: { customerId: UUID("44444444-4444-4444-4444-444444444444"), displayName: "Анна" },
    rating: { value: 4 },
    text: "Нормальні зерна за свою ціну.",
    isPublished: false,
    isVerifiedPurchase: false,
    version: 1,
    createdAt: new Date(),
    sourceChannel: "mobile"             // поле є лише в частині документів
  });
}

if (db.productStats.countDocuments({ productId: 1 }) === 0) {
  db.productStats.insertOne({ productId: 1, productName: "Еспресо-машина", averageRating: 5.0, reviewCount: 1 });
}

print("seed completed");
