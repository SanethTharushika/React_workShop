import express from "express";
import rateLimit from "express-rate-limit";
import { sendContactMessage } from "../controllers/contactController.js";

const contactRouter = express.Router();

// 5 messages per IP every 15 minutes (on express-rate-limit v6 use `max: 5` instead of `limit: 5`)
const contactLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many messages from this connection. Please try again in a few minutes." },
});

contactRouter.post("/", contactLimiter, sendContactMessage);

export default contactRouter;