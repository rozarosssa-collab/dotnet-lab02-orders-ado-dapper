// Проєкт №3: відгуки (MongoDB). Запуск: mongosh "<connection-string>" db/p3/collections.js
// Скрипт ідемпотентний: створює колекції та індекси лише якщо їх ще немає.

const existing = db.getCollectionNames();

if (!existing.includes("reviews")) {
  db.createCollection("reviews", {
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: ["productId", "author", "rating", "text", "createdAt", "version"],
        properties: {
          productId: { bsonType: "int" },
          productName: { bsonType: "string" },
          author: {
            bsonType: "object",
            required: ["customerId", "displayName"],
            properties: {
              customerId: { bsonType: "binData" },
              displayName: { bsonType: "string" }
            }
          },
          rating: {
            bsonType: "object",
            required: ["value"],
            properties: { value: { bsonType: "int", minimum: 1, maximum: 5 } }
          },
          text: { bsonType: "string" },
          isPublished: { bsonType: "bool" },
          isVerifiedPurchase: { bsonType: "bool" },
          version: { bsonType: "int" },
          // вкладені коментарі (embedding) — завжди читаються разом з відгуком
          comments: { bsonType: "array" }
        }
      }
    }
  });
}

if (!existing.includes("productStats")) {
  // гібрид: денормалізована назва товару + посилання на нього за productId
  db.createCollection("productStats");
}

if (!existing.includes("moderationLog")) {
  db.createCollection("moderationLog");
}

// складений індекс під головний запит: опубліковані відгуки товару за датою
db.reviews.createIndex({ productId: 1, isPublished: 1, createdAt: -1 },
  { name: "ix_product_published_created" });

// один відгук на товар від одного покупця — перевіряється і валідатором в Application
db.reviews.createIndex({ productId: 1, "author.customerId": 1 },
  { name: "ux_product_customer", unique: true });

// текстовий індекс для пошуку по тексту відгуку
db.reviews.createIndex({ text: "text" }, { name: "tx_review_text" });

db.productStats.createIndex({ productId: 1 }, { name: "ux_product_stats", unique: true });

print("collections and indexes are ready");
