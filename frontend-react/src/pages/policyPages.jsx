import LegalPage from "../components/LegalPage.jsx";
import { STORE } from "../config/store.js";

export function AboutPage() {
    return (
        <LegalPage
            title="About Us"
            intro={`${STORE.name} is an online store for PC components, made for people who love building and upgrading computers.`}
            sections={[
                {
                    title: "Who we are",
                    paragraphs: [
                        `${STORE.name} helps students, gamers, creators and businesses find the right hardware at fair prices. We keep the catalogue focused, so it is easy to compare parts and choose with confidence.`,
                    ],
                },
                {
                    title: "What we sell",
                    paragraphs: ["Our catalogue covers the core parts of a PC build:"],
                    items: ["Motherboards", "Graphics cards", "Memory (RAM)", "Processors", "Storage"],
                },
                {
                    title: "How we help",
                    items: [
                        "Clear product details, including brand, model and stock information",
                        "Straightforward prices, with discounts shown against the labelled price",
                        "Help choosing parts that work together",
                        "Order tracking from your account",
                    ],
                },
                {
                    title: "Get in touch",
                    paragraphs: [
                        `Have a question about an order or a part? Email us at ${STORE.email} or call ${STORE.phone} (${STORE.hours}). You can also use the Contact Us page.`,
                    ],
                },
            ]}
        />
    );
}

export function ShippingPolicyPage() {
    return (
        <LegalPage
            title="Shipping Policy"
            intro="How and when your order reaches you."
            updated={STORE.lastUpdated}
            sections={[
                {
                    title: "Delivery areas and times",
                    paragraphs: ["We deliver across Sri Lanka. Typical delivery times are:"],
                    items: [
                        `Colombo and nearby areas: ${STORE.colomboDelivery}`,
                        `Other areas of the island: ${STORE.islandDelivery}`,
                    ],
                },
                {
                    title: "How delivery times are counted",
                    paragraphs: [
                        "Delivery times are counted in working days from the moment your order is confirmed. Public holidays, weather and other events outside our control can cause delays. We will keep you informed if your order is affected.",
                    ],
                },
                {
                    title: "Order status",
                    paragraphs: [
                        "After you place an order, you will see a confirmation page with your order number. You can follow your order any time from My Orders, where its status moves from pending to processing, shipped and delivered.",
                    ],
                },
                {
                    title: "Delivery charges",
                    paragraphs: [
                        "If a delivery charge applies to your order, it is shown before you confirm the order. The total you see at checkout is the amount you pay.",
                    ],
                },
                {
                    title: "Your delivery details",
                    paragraphs: [
                        "Please check that your name, phone number and address are correct when you order. The courier may call you to arrange delivery, so keep your phone available. If a delivery cannot be completed because the details were wrong or no one was available, we will contact you to arrange another delivery.",
                    ],
                },
                {
                    title: "When your order arrives",
                    paragraphs: [
                        `Please check the package when you receive it. If it is damaged or something is missing, contact us as soon as possible and within ${STORE.damageReportDays} days, and keep the packaging and photos.`,
                    ],
                },
                {
                    title: "Questions",
                    paragraphs: [`Email ${STORE.email} or call ${STORE.phone} (${STORE.hours}).`],
                },
            ]}
        />
    );
}

export function ReturnsPolicyPage() {
    return (
        <LegalPage
            title="Return & Refund Policy"
            intro="What to do if you need to return an item, and how refunds work."
            updated={STORE.lastUpdated}
            sections={[
                {
                    title: "Returning an item",
                    paragraphs: [
                        `You can ask to return an item within ${STORE.returnDays} days of receiving it. To be accepted, the item must be:`,
                    ],
                    items: [
                        "Unused and in the same condition you received it",
                        "In its original packaging, with all accessories, manuals and free items",
                        "Returned with proof of purchase, such as your order number",
                    ],
                },
                {
                    title: "Items we cannot take back",
                    items: [
                        "Items damaged by misuse, accidents or incorrect installation",
                        "Items with missing parts, or with seals or serial labels removed or tampered with",
                        "Opened software, digital codes and gift cards",
                    ],
                },
                {
                    title: "Faulty or damaged items",
                    paragraphs: [
                        `If an item arrives damaged or not as described, contact us within ${STORE.damageReportDays} days of delivery and we will arrange a replacement or refund. For faults that appear after use, the manufacturer's warranty applies, and we will help you with the warranty claim.`,
                    ],
                },
                {
                    title: "How to request a return",
                    items: [
                        `Email ${STORE.email} with your order number, the item, the reason and photos if the item is damaged`,
                        "Wait for our reply with the next steps before you send anything back",
                        "Pack the item securely, as you are responsible for it until we receive it",
                    ],
                },
                {
                    title: "Refunds",
                    paragraphs: [
                        `After we receive and inspect the item, we will tell you whether the return is approved. Approved refunds are paid within ${STORE.refundDays}, using the same method you paid with or another method we agree with you. Delivery charges are refunded only when the item was faulty or we sent the wrong item.`,
                    ],
                },
                {
                    title: "Replacements",
                    paragraphs: [
                        "If you prefer a replacement instead of a refund, tell us in your request and we will arrange it where stock allows.",
                    ],
                },
                {
                    title: "Questions",
                    paragraphs: [`Email ${STORE.email} or call ${STORE.phone} (${STORE.hours}).`],
                },
            ]}
        />
    );
}

export function PrivacyPolicyPage() {
    return (
        <LegalPage
            title="Privacy Policy"
            intro={`How ${STORE.name} collects, uses and protects your personal information.`}
            updated={STORE.lastUpdated}
            sections={[
                {
                    title: "Who we are",
                    paragraphs: [
                        `${STORE.name} ("we", "us") runs this website and online store. This policy explains what personal information we collect, how we use it and the choices you have. You can contact us at ${STORE.email}.`,
                    ],
                },
                {
                    title: "Information we collect",
                    items: [
                        "Account details: your name, email address, phone number and password. Passwords are stored in a protected (hashed) form, never as plain text",
                        "Google sign-in: if you sign in with Google, we receive your name, email address and profile picture from Google",
                        "Order details: the name, phone number, email and delivery address you give at checkout, and the products you buy",
                        "Messages: what you send us through the Contact Us form",
                        "Browser storage: your sign-in token and cart are kept in your browser (see our Cookie Policy)",
                    ],
                },
                {
                    title: "How we use your information",
                    items: [
                        "To create and manage your account",
                        "To process, deliver and support your orders",
                        "To reply to your messages and requests",
                        "To send account emails, such as password reset codes",
                        "To keep the website secure and working properly",
                        "To meet legal, tax and accounting requirements",
                    ],
                },
                {
                    title: "Who we share it with",
                    paragraphs: ["We do not sell your personal information. We share it only where it is needed to run the store:"],
                    items: [
                        "Delivery partners, so your order reaches you",
                        "Service providers that host the website, store images and send emails for us",
                        "Google, if you choose to sign in with Google",
                        "Authorities, where the law requires it",
                    ],
                },
                {
                    title: "How long we keep it",
                    paragraphs: [
                        "We keep your information while your account is active, and for as long as needed for orders, warranty claims, accounting and legal requirements. You can ask us to delete your account.",
                    ],
                },
                {
                    title: "Keeping it safe",
                    paragraphs: [
                        "We use reasonable technical and organisational measures to protect your information, including hashed passwords and sign-in sessions that expire. No online service can be completely free of risk, so please keep your password private.",
                    ],
                },
                {
                    title: "Your rights",
                    paragraphs: [
                        "You can view and update your name and profile picture in Settings. You can also ask us for a copy of your information, to correct it, or to delete it. Depending on the law that applies to you, including Sri Lanka's Personal Data Protection Act, No. 9 of 2022, you may have further rights.",
                    ],
                },
                {
                    title: "Cookies and browser storage",
                    paragraphs: ["Please read our Cookie Policy (linked in the footer) to see what we store in your browser and why."],
                },
                {
                    title: "Changes to this policy",
                    paragraphs: [
                        "We may update this policy from time to time. The date at the top shows when it was last changed.",
                    ],
                },
                {
                    title: "Contact us",
                    paragraphs: [
                        `For any privacy question or request, email ${STORE.email} or call ${STORE.phone} (${STORE.hours}).`,
                    ],
                },
            ]}
        />
    );
}

export function TermsPage() {
    return (
        <LegalPage
            title="Terms & Conditions"
            intro={`The rules for using the ${STORE.name} website and buying from our store.`}
            updated={STORE.lastUpdated}
            sections={[
                {
                    title: "Accepting these terms",
                    paragraphs: [
                        `By using this website or placing an order, you agree to these terms. If you do not agree, please do not use the website.`,
                    ],
                },
                {
                    title: "Your account",
                    items: [
                        "You must give accurate information when you register and when you order",
                        "You are responsible for keeping your password private and for what happens under your account",
                        "We may suspend or block an account that is used for fraud, abuse or to break these terms",
                    ],
                },
                {
                    title: "Products and prices",
                    items: [
                        "Prices are shown in Sri Lankan rupees (LKR)",
                        "Product details, prices and stock can change without notice",
                        "We try to keep everything accurate, but mistakes can happen. If a product is mispriced or unavailable, we may cancel the order and refund anything you have paid",
                    ],
                },
                {
                    title: "Orders",
                    paragraphs: [
                        "Placing an order is an offer to buy. We confirm the order when we accept it, and we may decline an order, for example if an item is out of stock or the details cannot be checked. You will see your order number on the confirmation page, and you can follow the order from My Orders.",
                    ],
                },
                {
                    title: "Delivery, returns and warranty",
                    paragraphs: [
                        "Delivery is covered by our Shipping Policy, and returns and refunds by our Return & Refund Policy. Products come with the manufacturer's warranty where the manufacturer provides one, and we will help you with warranty claims.",
                    ],
                },
                {
                    title: "Using the website",
                    items: [
                        "Do not misuse the website, try to break into it, or interfere with how it works",
                        "Do not use it to send spam or anything unlawful",
                        "Do not copy or scrape the website in ways that harm it or the people using it",
                    ],
                },
                {
                    title: "Our content",
                    paragraphs: [
                        `The ${STORE.name} name, logo, design and text belong to us. Product names, logos and images belong to their owners. You may not reuse them without permission.`,
                    ],
                },
                {
                    title: "Our responsibility",
                    paragraphs: [
                        "We work to keep the website available and accurate, but we cannot promise it will always be free of errors or interruptions. To the extent the law allows, we are not responsible for indirect or consequential losses. Nothing in these terms limits any right you have under the law that cannot be limited.",
                    ],
                },
                {
                    title: "Changes",
                    paragraphs: [
                        "We may update these terms from time to time. The date at the top shows when they were last changed, and using the website after a change means you accept the new terms.",
                    ],
                },
                {
                    title: "Governing law",
                    paragraphs: ["These terms are governed by the laws of Sri Lanka."],
                },
                {
                    title: "Contact us",
                    paragraphs: [`Questions about these terms? Email ${STORE.email} or call ${STORE.phone} (${STORE.hours}).`],
                },
            ]}
        />
    );
}

export function CookiePolicyPage() {
    return (
        <LegalPage
            title="Cookie Policy"
            intro="What we store in your browser and why."
            updated={STORE.lastUpdated}
            sections={[
                {
                    title: "Cookies and browser storage",
                    paragraphs: [
                        "Cookies are small files a website saves on your device. Websites also use browser storage, which works in a similar way. We use browser storage to make the store work.",
                    ],
                },
                {
                    title: "What we use",
                    items: [
                        "Sign-in token (browser storage): keeps you signed in for a limited time. Essential",
                        "Shopping cart (browser storage): remembers the items you added. Essential",
                        "Sign-in redirect (session storage): returns you to the page you were on after you sign in. Essential, and cleared when you close the tab",
                    ],
                },
                {
                    title: "Third-party services",
                    paragraphs: [
                        "If you choose to sign in with Google, Google may set its own cookies. Their use is covered by Google's own policies.",
                        "We do not use advertising cookies. If we add analytics or similar tools in the future, we will update this page.",
                    ],
                },
                {
                    title: "Managing your choices",
                    paragraphs: [
                        "You can clear this data at any time in your browser settings. The storage listed above is needed for the store to work, so clearing it will sign you out and empty your cart, and blocking it will stop sign-in and the cart from working.",
                    ],
                },
                {
                    title: "Changes to this policy",
                    paragraphs: ["We may update this policy from time to time. The date at the top shows when it was last changed."],
                },
                {
                    title: "Contact us",
                    paragraphs: [`Questions? Email ${STORE.email} or call ${STORE.phone} (${STORE.hours}).`],
                },
            ]}
        />
    );
}