# Createora — Online Jewellery Store

Responsive static storefront for Createora, built with HTML, CSS and vanilla JavaScript. No build step, package manager or framework is required.

## Features

- Responsive homepage and collection sections
- Product catalogue with category filters and search
- Shopping bag with quantity controls and subtotal
- Cart persistence in the visitor's browser (`localStorage`)
- WhatsApp order handoff with a prefilled order summary
- GitHub Actions workflow for automatic GitHub Pages deployment

## Run locally

Open `index.html`, or run:

```bash
python -m http.server 8000
```

Visit <http://localhost:8000>.

## Configure before publishing

1. Open `config.js`.
2. Set `whatsappNumber` to the Createora business WhatsApp number in international format, digits only. For India, use `91` followed by the 10-digit mobile number.
3. Replace demonstration products in `script.js` with real product names, prices, descriptions and image URLs.
4. Replace sample Unsplash images with product photos you own or are licensed to use.
5. Update the Instagram link, contact email and brand story in `index.html`.
6. Add accurate shipping, returns, privacy and terms information before taking customer orders.

**Important:** Current products and prices are sample content. The newsletter is a placeholder. WhatsApp checkout sends an order enquiry; it does not process payment or create a confirmed order.

## Deploy with GitHub Pages

1. Create a GitHub repository, for example `createora-store`.
2. Extract this ZIP on your computer.
3. Upload the **contents** of the `createora-store` folder to the repository root. The `index.html`, `styles.css`, `script.js`, `config.js` and `.github` folder must be at the root.
4. Commit and push to the `main` branch.
5. In GitHub, open **Settings → Pages**.
6. Under **Build and deployment**, select **GitHub Actions** as the source.
7. Open **Actions** and wait for **Deploy Createora to GitHub Pages** to complete.
8. Find the published URL under **Settings → Pages** or in the workflow deployment summary.

Every push to `main` will trigger a new deployment.

## Project structure

```text
createora-store/
├── .github/workflows/pages.yml
├── .gitignore
├── .nojekyll
├── README.md
├── config.js
├── index.html
├── script.js
└── styles.css
```

## Production limitations

This is a front-end storefront, not a complete commerce backend. It does not currently provide secure customer accounts, server-side product catalogue, stock control, order database, shipping integration, payment gateway or admin dashboard. Do not collect card details or describe WhatsApp enquiries as confirmed paid orders. Add a commerce backend and server-side payment verification before scaling online sales.
