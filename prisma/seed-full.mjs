import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { pathToFileURL } from "node:url";
import dotenv from "dotenv";
import { seedUsers } from "./seed-users.mjs";

dotenv.config({ path: ".env.local" });
dotenv.config();

const fixedDate = (year, month, day) =>
  new Date(Date.UTC(year, month - 1, day, 0, 0, 0));

const uuid = (prefix) => {
  const hex = prefix.padStart(12, "0").slice(-12);
  return `00000000-0000-4000-8000-${hex}`;
};

async function seedFullDatabase() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Mock seed data cannot run in production");
  }
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required");
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 30000,
  });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    await seedUsers();

    for (let index = 1; index <= 10; index += 1) {
      const slug = `category-${String(index).padStart(2, "0")}`;
      const existing = await prisma.categories.findFirst({ where: { slug } });
      if (existing) {
        await prisma.categories.update({
          where: { id: existing.id },
          data: { name: `Mock Category ${index}` },
        });
      } else {
        await prisma.categories.create({
          data: {
            id: uuid(`${1000 + index}`),
            name: `Mock Category ${index}`,
            slug,
          },
        });
      }
    }

    for (let index = 1; index <= 8; index += 1) {
      const slug = `brand-${String(index).padStart(2, "0")}`;
      const existing = await prisma.brands.findFirst({ where: { slug } });
      if (existing) {
        await prisma.brands.update({
          where: { id: existing.id },
          data: { name: `Mock Brand ${index}` },
        });
      } else {
        await prisma.brands.create({
          data: {
            id: uuid(`${2000 + index}`),
            name: `Mock Brand ${index}`,
            slug,
          },
        });
      }
    }

    const seededProducts = [];
    for (let index = 1; index <= 195; index += 1) {
      const categoryId = uuid(`${1000 + ((index - 1) % 10) + 1}`);
      const brandId = uuid(`${2000 + ((index - 1) % 8) + 1}`);
      seededProducts.push({
        id: uuid(`${3000 + index}`),
        category_id: categoryId,
        brand_id: brandId,
        name: `Mock Appliance ${index}`,
        description: "Deterministic mock product for development",
        model_number: `MODEL-${String(index).padStart(3, "0")}`,
        warranty_info: "12-month mock warranty",
        price: 10000 + index * 250,
        is_active: true,
      });
    }
    for (let offset = 0; offset < seededProducts.length; offset += 50) {
      await prisma.products.createMany({
        data: seededProducts.slice(offset, offset + 50),
        skipDuplicates: true,
      });
    }

    const seededVariants = [];
    for (let index = 1; index <= 223; index += 1) {
      const productIndex = ((index - 1) % 195) + 1;
      seededVariants.push({
        id: uuid(`${4000 + index}`),
        product_id: uuid(`${3000 + productIndex}`),
        sku: `MOCK-SKU-${String(index).padStart(4, "0")}`,
        model_code: `VAR-${String(index).padStart(4, "0")}`,
        variant_name: `Mock Variant ${index}`,
        specs: { capacity: `${index % 5 + 1} units` },
        selling_price: 10000 + index * 250,
        purchase_cost: 7500 + index * 200,
        low_stock_threshold: 5,
      });
    }
    for (let offset = 0; offset < seededVariants.length; offset += 50) {
      await prisma.variants.createMany({
        data: seededVariants.slice(offset, offset + 50),
        skipDuplicates: true,
      });
    }

    const seededMovements = [];
    for (let index = 1; index <= 222; index += 1) {
      const variantIndex = ((index - 1) % 223) + 1;
      seededMovements.push({
        id: uuid(`${5000 + index}`),
        variant_id: uuid(`${4000 + variantIndex}`),
        movement_type: index % 4 === 0 ? "sale" : "receipt",
        qty_delta: index % 4 === 0 ? -1 : 5,
        unit_cost: 7500 + variantIndex * 200,
        created_at: fixedDate(2026, (index % 12) + 1, (index % 28) + 1),
      });
    }
    for (let offset = 0; offset < seededMovements.length; offset += 50) {
      await prisma.inventory_movements.createMany({
        data: seededMovements.slice(offset, offset + 50),
        skipDuplicates: true,
      });
    }

    const seededOrders = [];
    const seededOrderItems = [];
    for (let index = 1; index <= 420; index += 1) {
      const orderId = uuid(`${6000 + index}`);
      const itemCount = index <= 210 ? 3 : 2;
      let total = 0;

      const items = Array.from({ length: itemCount }, (_, itemIndex) => {
        const variantIndex = ((index - 1) * itemCount + itemIndex) % 223 + 1;
        const unitPrice = 10000 + variantIndex * 250;
        const unitCost = 7500 + variantIndex * 200;
        const quantity = 1;
        total += unitPrice * quantity;
        return {
          id: uuid(`${7000 + index * 3 + itemIndex}`),
          variant_id: uuid(`${4000 + variantIndex}`),
          quantity,
          unit_price: unitPrice,
          unit_cost: unitCost,
          line_total: unitPrice * quantity,
        };
      });

      seededOrders.push({
        id: orderId,
        order_number: `MOCK-ORD-${String(index).padStart(4, "0")}`,
        customer_name: `Mock Customer ${((index - 1) % 20) + 1}`,
        customer_phone: `03000000${String(((index - 1) % 20) + 1).padStart(3, "0")}`,
        channel: index % 3 === 0 ? "whatsapp" : "web",
        payment_method: index % 2 === 0 ? "cash" : "jazzcash",
        status: index % 10 === 0 ? "cancelled" : "delivered",
        total_amount: total,
        created_at: fixedDate(2026, (index % 12) + 1, (index % 28) + 1),
      });
      for (const item of items) {
        seededOrderItems.push({
          id: item.id,
          order_id: orderId,
          variant_id: item.variant_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
          unit_cost: item.unit_cost,
          line_total: item.line_total,
          created_at: fixedDate(2026, (index % 12) + 1, (index % 28) + 1),
        });
      }
    }
    for (let offset = 0; offset < seededOrders.length; offset += 50) {
      await prisma.orders.createMany({
        data: seededOrders.slice(offset, offset + 50),
        skipDuplicates: true,
      });
    }
    for (let offset = 0; offset < seededOrderItems.length; offset += 50) {
      await prisma.order_items.createMany({
        data: seededOrderItems.slice(offset, offset + 50),
        skipDuplicates: true,
      });
    }

    for (let index = 1; index <= 120; index += 1) {
      await prisma.$executeRaw`
        INSERT INTO expenses (id, category, title, amount, expense_date, notes)
        VALUES (
          ${uuid(`${8000 + index}`)}::uuid,
          ${index % 4 === 0 ? "logistics" : "utilities"},
          ${`Mock Expense ${index}`},
          ${(1000 + index * 137).toString()}::numeric,
          ${fixedDate(2026, (index % 12) + 1, (index % 28) + 1)},
          ${"Deterministic mock operating expense"}
        )
        ON CONFLICT (id) DO UPDATE SET
          category = EXCLUDED.category,
          title = EXCLUDED.title,
          amount = EXCLUDED.amount,
          expense_date = EXCLUDED.expense_date,
          notes = EXCLUDED.notes
      `;
    }

    const seededPlans = [];
    for (let index = 1; index <= 85; index += 1) {
      const orderIndex = ((index - 1) % 420) + 1;
      const total = 50000 + index * 500;
      const downPayment = Math.round(total * 0.2);
      seededPlans.push({
        id: uuid(`${9000 + index}`),
        order_id: uuid(`${6000 + orderIndex}`),
        customer_name: `Mock Customer ${((index - 1) % 20) + 1}`,
        customer_cnic: `35202-${String(index).padStart(7, "0")}-1`,
        customer_phone: `03000000${String(((index - 1) % 20) + 1).padStart(3, "0")}`,
        total_payable: total,
        down_payment: downPayment,
        monthly_installment: Math.round((total - downPayment) / 6),
        tenure_months: 6,
        installments_paid: index % 7,
        next_due_date: fixedDate(2027, (index % 12) + 1, 10),
        status: index % 11 === 0 ? "overdue" : "active",
      });
    }
    await prisma.installment_plans.createMany({
      data: seededPlans,
      skipDuplicates: true,
    });

    const counts = {
      profiles: await prisma.profiles.count(),
      categories: await prisma.categories.count(),
      brands: await prisma.brands.count(),
      products: await prisma.products.count(),
      variants: await prisma.variants.count(),
      inventoryMovements: await prisma.inventory_movements.count(),
      orders: await prisma.orders.count(),
      orderItems: await prisma.order_items.count(),
      installmentPlans: await prisma.installment_plans.count(),
      expenses: await prisma.$queryRaw`SELECT count(*)::int AS count FROM expenses`,
    };

    console.log(JSON.stringify({
      ...counts,
      expenses: Number(counts.expenses[0]?.count ?? 0),
    }, null, 2));
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

export { seedFullDatabase };

const entryFile = process.argv[1] ? pathToFileURL(process.argv[1]).href : "";
if (import.meta.url === entryFile) {
  seedFullDatabase().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
