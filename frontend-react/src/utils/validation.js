import { z } from "zod";

// Letters from any language, combining marks (Sinhala and Tamil vowel signs), spaces, ' ’ . -
// \u200C \u200D (zero width joiners) are needed for Sinhala conjuncts such as "ශ්‍රී"
const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}\u200C\u200D '’.-]*$/u;

// Letters, digits and the usual address characters, with at least one letter
const ADDRESS_PATTERN = /^(?=.*\p{L})[\p{L}\p{M}\p{N}\u200C\u200D ,.\-/#'’()]+$/u;

// No digits in the city. Set to true to allow a trailing district number like "Colombo 05"
const ALLOW_DISTRICT_NUMBER = false;
const CITY_PATTERN = ALLOW_DISTRICT_NUMBER
    ? /^[\p{L}\p{M}][\p{L}\p{M}\u200C\u200D '’.-]*(?: \d{1,2})?$/u
    : /^[\p{L}\p{M}][\p{L}\p{M}\u200C\u200D '’.-]*$/u;

const nameSchema = (label) =>

    z.string()
        .trim()
        .min(2, `${label.toLowerCase()} must be at least 2 characters.`)
        .max(50, `${label.toLowerCase()} must be 50 characters or fewer.`)
        .regex(NAME_PATTERN, `${label} can only contain letters, spaces, apostrophes, hyphens and dots.`);


export const orderFormSchema = z.object({
    firstName: nameSchema("First name"),
    lastName: nameSchema("Last name"),

    email: z.string().trim()
        .min(1, "Enter your email address.")
        .max(254, "Email is too long.")
        .email("Enter a valid email address, like name@example.com."),

    phone: z.string().trim()
        .min(1, "Enter your phone number.")
        .refine(
            (value) => /^[+\d\s()-]+$/.test(value) && value.replace(/\D/g, "").length >= 9 && value.replace(/\D/g, "").length <= 15,
            "Enter a valid phone number, like 0771234567."
        ),

    addressLine1: z.string().trim()
        .min(5, "Enter your street address (at least 5 characters).")
        .max(100, "Address is too long.")
        .regex(ADDRESS_PATTERN, "Use letters and numbers. Symbols-only or digits-only addresses are not allowed."),

    addressLine2: z.string().trim()
        .max(100, "Address is too long.")
        .refine((value) => value === "" || ADDRESS_PATTERN.test(value), "Use letters and numbers only."),

    city: z.string().trim()
        .min(2, "Enter your city.")
        .max(50, "City is too long.")
        .regex(CITY_PATTERN, "City can only contain letters, spaces, apostrophes, hyphens and dots."),
});

// Collapses repeated spaces before validating and sending
export function normalizeValues(values) {
    return Object.fromEntries(
        Object.entries(values).map(([key, value]) => [key, String(value).replace(/\s+/g, " ").trim()])
    );
}

// Returns { fieldName: "first error message" }
export function getFieldErrors(schema, values) {
    const result = schema.safeParse(normalizeValues(values));
    if (result.success) return {};

    const errors = {};
    for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (field && !errors[field]) errors[field] = issue.message;
    }
    return errors;
}

export const productNameSchema = z.object({
    name: z.string()
        .trim()
        .min(3, "Product name must be at least 3 characters.")
        .max(20, "Product name must be 20 characters or fewer.")
        .refine((value) => /\p{L}/u.test(value), {
            message: "Product name must contain at least one letter."
        })
});

export const productDetailsSchema = productNameSchema.extend({
    description: z.string()
        .trim()
        .min(1, "Description is required.")
        .max(100, "Description must be 100 characters or fewer.")
        .refine((value) => /\p{L}/u.test(value), {
            message: "Description must contain at least one letter."
        })
});

const PRICE_PATTERN = /^(?:\d+(?:\.\d*)?|\.\d+)$/;

export const productCreateSchema = productDetailsSchema.extend({
    price: z.string()
        .trim()
        .min(1, "Selling price is required.")
        .regex(PRICE_PATTERN, "Enter a valid selling price.")
        .refine(
            (value) => Number.isFinite(Number(value)) && Number(value) > 0,
            "Selling price must be greater than 0."
        ),

    labelledPrice: z.string()
        .trim()
        .refine(
            (value) => value === "" || PRICE_PATTERN.test(value),
            "Enter a valid labelled price."
        )
        .refine(
            (value) => value === "" || (Number.isFinite(Number(value)) && Number(value) > 0),
            "Labelled price must be greater than 0."
        ),

    stock: z.string()
        .trim()
        .min(1, "Stock quantity is required.")
        .regex(/^\d+$/, "Stock quantity must be a whole non-negative number.")
        .refine(
            (value) => Number.isSafeInteger(Number(value)) && Number(value) > 0,
            "Stock quantity must be a positive whole number."
        )
});