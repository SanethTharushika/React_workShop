import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

export const transporter = nodemailer.createTransport({
    service: "gmail",
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
        user: process.env.EMAIL,
        pass: process.env.APP_PASSWORD
    }
});

// Check the Gmail connection once when the server starts
if (!process.env.EMAIL || !process.env.APP_PASSWORD) {
    console.error("Mail server: EMAIL or APP_PASSWORD is missing in the .env file.");
} else {
    transporter.verify()
        .then(() => console.log("Mail server connection OK"))
        .catch((error) => console.error("Mail server connection FAILED:", error.message));
}