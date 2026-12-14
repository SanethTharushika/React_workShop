import { z } from "zod";

// Letters from any language (Sinhala and Tamil too), spaces, apostrophes, hyphens and dots
const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}\u200C\u200D '’.-]*$/u;

// Keep this list in sync with the topics in the Contact Us page
export const TOPICS = ["Order", "Product advice", "Warranty", "Bulk quote"];

export const contactSchema = z.object({
    name: z.string()
        .min(2, "Name must be at least 2 characters.")
        .max(80, "Name must be 80 characters or fewer.")
        .regex(NAME_PATTERN, "Name can only contain letters, spaces, apostrophes, hyphens and dots."),

    email: z.string()
        .min(1, "Enter your email address.")
        .max(254, "Email is too long.")
        .email("Enter a valid email address, like name@example.com."),

    topic: z.string().refine((value) => TOPICS.includes(value), "Choose a topic."),

    message: z.string()
        .min(10, "Message must be at least 10 characters.")
        .max(2000, "Message must be 2000 characters or fewer."),
});