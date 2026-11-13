import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Product from '../models/Product.js';
import { PRODUCTS } from '../../src/data/products.js';

// Load environment variables from server/.env regardless of execution directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const seedProducts = async () => {
  try {
    console.log('[Seed] Connecting to MongoDB Atlas...');
    await connectDB();

    console.log(`[Seed] Preparing ${PRODUCTS.length} products for database seeding...`);

    // Prepare idempotent bulk operations matching by legacyId
    const operations = PRODUCTS.map((item) => ({
      updateOne: {
        filter: { legacyId: item.id },
        update: {
          $set: {
            legacyId: item.id,
            name: item.name,
            category: item.category,
            price: item.price,
            highlight: item.highlight || '',
            description: item.description,
            image: item.image,
            stock: item.stock,
          },
        },
        upsert: true,
      },
    }));

    const result = await Product.bulkWrite(operations);

    const insertedCount = result.upsertedCount || 0;
    const modifiedCount = result.modifiedCount || 0;
    const matchedCount = result.matchedCount || 0;

    console.log('----------------------------------------------------');
    console.log('[Seed Success] Product seeding completed successfully:');
    console.log(`  - Total products in catalog : ${PRODUCTS.length}`);
    console.log(`  - Newly inserted (upserted) : ${insertedCount}`);
    console.log(`  - Existing & matched        : ${matchedCount}`);
    console.log(`  - Updated/modified          : ${modifiedCount}`);
    console.log('----------------------------------------------------');

    await mongoose.connection.close();
    console.log('[Seed] Database connection closed gracefully.');
    process.exit(0);
  } catch (error) {
    console.error(`[Seed Error] Seeding failed: ${error.message}`);
    try {
      await mongoose.connection.close();
    } catch {
      // ignore
    }
    process.exit(1);
  }
};

seedProducts();

