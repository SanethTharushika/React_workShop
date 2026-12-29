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