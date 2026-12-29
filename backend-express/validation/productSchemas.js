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