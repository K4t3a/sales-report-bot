import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const customers = [
  "ООО «Ромашка»",
  "ИП Иванов",
  "ООО «ТехноМир»",
  "ООО «Мегаплюс»",
  "ИП Петров",
];

const products = [
  { name: "Ноутбук X1", price: 60000 },
  { name: "Смартфон Y", price: 30000 },
  { name: "Планшет Z", price: 45000 },
  { name: "Монитор 24\"", price: 15000 },
  { name: "Клавиатура механическая", price: 5000 },
];

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function main() {
  console.log("Очистка таблицы SaleDemo...");
  await prisma.saleDemo.deleteMany({});

  const now = new Date();
  const data = [];

  for (let i = 0; i < 200; i++) {
    const daysAgo = Math.floor(Math.random() * 30); 
    const saleDate = new Date(now);
    saleDate.setDate(now.getDate() - daysAgo);
    saleDate.setHours(
      Math.floor(Math.random() * 10) + 9, 
      Math.floor(Math.random() * 60),
      0,
      0
    );

    const product = pickRandom(products);
    const quantity = 1 + Math.floor(Math.random() * 5);

    data.push({
      customer: pickRandom(customers),
      product: product.name,
      quantity,
      price: product.price,
      saleDate, 
    });
  }

  console.log(`Добавляем ${data.length} записей...`);
  await prisma.saleDemo.createMany({ data });
  console.log("Готово ✅");
}

main()
  .catch((e) => {
    console.error("Seed error", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
