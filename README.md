# ShopLedger

ShopLedger is a small CommonJS and Express application for wholesale and retail billing. It provides product and inventory management, order entry, coupon pricing, GST calculations and invoices, customer khata accounts, and reports. The browser interface is served from `public/`; API routes are in `routes/`, and reusable business logic is in `lib/`.

## Requirements

- Node.js with npm

## Install

From the project directory, install the dependencies listed in `package.json`:

```sh
npm install
```

The application uses Express and body-parser. No separate build step is required.

## Run

Start the server:

```sh
npm start
```

Then open [http://localhost:3000](http://localhost:3000). The default port is `3000`; set the `PORT` environment variable before starting the server to use a different port.

## Tests

Run the Node.js test suite with:

```sh
npm test
```

## Data

The local JSON store is `data/db.json`. The server reads and writes this file while handling application actions, so keep a backup before running workflows against data you need to preserve. Avoid committing personal or production data.
