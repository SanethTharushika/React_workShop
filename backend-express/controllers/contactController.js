import { contactSchema } from "../validation/contactSchemas.js";
import { transporter } from "../utils/mailer.js";

// Single-line fields: collapse every kind of whitespace (also blocks header injection through line breaks)
const singleLine = (value) => String(value ?? "").replace(/\s+/g, " ").trim();

const escapeHtml = (value) =>
    value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

export async function sendContactMessage(req, res) {

    // Honeypot: real visitors never see this hidden field, bots fill it in.
    // Pretend it worked so the bot doesn't learn anything, but send nothing.
    if (req.body?.website) {
        return res.json({ message: "Message sent successfully." });
    }

    const parsed = contactSchema.safeParse({
        name: singleLine(req.body?.name),
        email: singleLine(req.body?.email),
        topic: singleLine(req.body?.topic),
        message: String(req.body?.message ?? "").replace(/\r\n/g, "\n").trim(),
    });

    if (!parsed.success) {
        const errors = parsed.error.issues.map((issue) => ({
            field: issue.path[0],
            message: issue.message,
        }));

        return res.status(400).json({ message: errors[0].message, errors });
    }

    const { name, email, topic, message } = parsed.data;

    if (!process.env.EMAIL || !process.env.APP_PASSWORD) {
        console.error("Contact form: EMAIL or APP_PASSWORD is missing in the environment variables.");
        return res.status(500).json({ message: "We couldn't send your message right now. Please try again later." });
    }

    try {

        await transporter.sendMail({
            // Gmail only allows sending from the authenticated account, so the visitor goes in replyTo
            from: { name: "TechMart Contact Form", address: process.env.EMAIL },
            to: process.env.CONTACT_TO_EMAIL || process.env.EMAIL,
            replyTo: { name, address: email },
            subject: `[TechMart] ${topic} - ${name}`,
            text: `Topic: ${topic}\nName: ${name}\nEmail: ${email}\n\n${message}`,
            html: `
                <h2>New message from the TechMart contact form</h2>
                <p><b>Topic:</b> ${escapeHtml(topic)}</p>
                <p><b>Name:</b> ${escapeHtml(name)}</p>
                <p><b>Email:</b> ${escapeHtml(email)}</p>
                <hr />
                <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
            `,
        });

        res.json({ message: "Message sent successfully." });

    } catch (error) {
        // The real reason stays in the server log, the visitor gets a safe message
        console.error("Contact form: failed to send email:", error);
        res.status(500).json({ message: "We couldn't send your message right now. Please try again in a moment." });
    }
}