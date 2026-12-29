import { z } from "zod";

export const productNameSchema = z.object({
    name: z.string()
        .trim()
        .min(3, "Product name must be at least 3 characters.")
        .max(20, "Product name must be 20 characters or fewer.")
        .refine((value) => /\p{L}/u.test(value), {
            message: "Product name must contain at least one letter."
        })
}).passthrough();

export const productPriceSchema = productNameSchema.extend({
    price: z.number({
        error: "Selling price is required and must be a number."
    })
        .finite("Selling price must be a finite number.")
        .positive("Selling price must be greater than 0.")
}).passthrough();

export const productPricingSchema = productPriceSchema.extend({
    labelledPrice: z.number({
        error: "Labelled price must be a number."
    })
        .finite("Labelled price must be a finite number.")
        .positive("Labelled price must be greater than 0.")
        .optional()
}).passthrough();

export const productInventorySchema = productPricingSchema.extend({
    stock: z.number({
        error: "Stock quantity is required and must be a number."
    })
        .finite("Stock quantity must be finite.")
        .int("Stock quantity must be a whole number.")
        .positive("Stock quantity must be greater than 0.")
        .refine(Number.isSafeInteger, "Stock quantity is too large.")
}).passthrough();

export const productImageSchema = productInventorySchema.extend({
    image: z.array(
        z.string()
            .trim()
            .url("Each product image must be a valid URL.")
    )
        .min(1, "Upload at least one product image.")
}).passthrough();