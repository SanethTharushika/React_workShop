// Dry run (only prints):   node scripts/recalculateSoldCount.js
// Write the counts:        node scripts/recalculateSoldCount.js --apply
import mongoose from "mongoose";
import dotenv from "dotenv";
import Order from "../models/order.js";
import Product from "../models/product.js";

dotenv.config();

const apply = process.argv.includes("--apply");

async function run() {

    // Use the same variable name that index.js uses to connect to MongoDB
    const uri = process.env.MONGO_URI;

    if (!uri) {
        console.error("MONGO_URI is missing in the .env file (use the same name as index.js).");
        process.exit(1);
    }

    await mongoose.connect(uri);

    const totals = await Order.aggregate([
        { $unwind: "$items" },
        { $match: { "items.status": { $nin: [/^cancelled$/i, /^refunded$/i] } } },
        { $group: { _id: "$items.product.productId", sold: { $sum: "$items.quantity" } } },
        { $sort: { sold: -1 } },
    ]);

    console.log(`Sales found for ${totals.length} products:`);
    totals.forEach(({ _id, sold }) => console.log(`  ${_id}: ${sold}`));

    if (!apply) {
        console.log("\nDry run: nothing was changed. Add --apply to write these counts.");
    } else {

        await Product.updateMany({}, { $set: { soldCount: 0 } });

        if (totals.length > 0) {
            await Product.bulkWrite(
                totals.map(({ _id, sold }) => ({
                    updateOne: {
                        filter: { productId: _id },
                        update: { $set: { soldCount: sold } },
                    },
                }))
            );
        }

        console.log("\nDone: sold counts were written.");
    }

    await mongoose.disconnect();
}

run().catch((error) => {
    console.error("Recalculation failed:", error);
    process.exit(1);
});