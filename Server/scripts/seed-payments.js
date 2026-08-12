/**
 * Replace the orphaned payment records (their package links and slip files were
 * lost) with payments attached to the seeded packages, using the QR artwork in
 * Client/public as stand-in slips.
 *
 * Usage: node scripts/seed-payments.js   (Strapi must already be running)
 */

const fs = require("fs");
const path = require("path");

require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const STRAPI_URL = process.env.STRAPI_URL || "http://127.0.0.1:1337";
const { INIT_ADMIN_EMAIL: ADMIN_EMAIL, INIT_ADMIN_PASSWORD: ADMIN_PASSWORD } = process.env;
const PUBLIC_DIR = path.resolve(__dirname, "../../Client/public");

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  throw new Error("INIT_ADMIN_EMAIL and INIT_ADMIN_PASSWORD must be set in Server/.env");
}

const SLIP_FILES = ["qr.png", "qr-bg.png"];

const PAYMENTS = [
  { amount: 2890, payment_status: "Approved", notes: "โอนผ่านพร้อมเพย์ ตรวจสอบแล้ว" },
  { amount: 890, payment_status: "Pending", notes: "รอตรวจสอบสลิป" },
  { amount: 1450, payment_status: "Approved", notes: "ชำระเต็มจำนวน" },
  { amount: 750, payment_status: "Rejected", notes: "ยอดโอนไม่ตรงกับราคาแพ็กเกจ" },
  { amount: 1250, payment_status: "Approved", notes: "โอนผ่านพร้อมเพย์ ตรวจสอบแล้ว" },
];

async function api(endpoint, options = {}, token) {
  const response = await fetch(`${STRAPI_URL}${endpoint}`, {
    ...options,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });

  if (response.status === 204) return null;
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(`${options.method || "GET"} ${endpoint} -> ${response.status} ${JSON.stringify(payload)}`);
  }
  return payload;
}

async function uploadSlip(fileName, token) {
  const buffer = fs.readFileSync(path.join(PUBLIC_DIR, fileName));
  const form = new FormData();
  form.append("files", new Blob([buffer], { type: "image/png" }), fileName);
  const [uploaded] = await api("/api/upload", { method: "POST", body: form }, token);
  return uploaded.id;
}

async function main() {
  const { data: adminAuth } = await api("/admin/login", {
    method: "POST",
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  });

  const { data: apiToken } = await api(
    "/admin/api-tokens",
    {
      method: "POST",
      body: JSON.stringify({
        name: `seed-payments-${Date.now()}`,
        description: "Temporary token used by scripts/seed-payments.js",
        type: "full-access",
        lifespan: null,
      }),
    },
    adminAuth.token
  );
  const token = apiToken.accessKey;

  // Clear the leftovers: payments with no package, then every file record whose
  // upload is gone from disk and is no longer referenced.
  const { data: oldPayments } = await api("/api/payments?populate=package&pagination[limit]=100", {}, token);
  for (const payment of oldPayments) {
    if (!payment.attributes.package?.data) {
      await api(`/api/payments/${payment.id}`, { method: "DELETE" }, token);
      console.log(`removed orphaned payment id ${payment.id}`);
    }
  }

  const files = await api("/api/upload/files", {}, token);
  for (const file of files) {
    if (!fs.existsSync(path.resolve(__dirname, "../public", `.${file.url}`))) {
      await api(`/api/upload/files/${file.id}`, { method: "DELETE" }, token);
      console.log(`removed dead media record id ${file.id} (${file.url})`);
    }
  }

  const slipIds = [];
  for (const fileName of SLIP_FILES) {
    slipIds.push(await uploadSlip(fileName, token));
    console.log(`uploaded slip ${fileName}`);
  }

  const { data: packages } = await api("/api/packages?pagination[limit]=100", {}, token);
  const users = await api("/api/users", {}, token);
  const buyers = users.filter((user) => user.username !== "admin");

  for (const [index, payment] of PAYMENTS.entries()) {
    const pkg = packages[index % packages.length];
    const { data: created } = await api(
      "/api/payments",
      {
        method: "POST",
        body: JSON.stringify({
          data: {
            ...payment,
            package: pkg.id,
            users_permissions_user: buyers[index % buyers.length].id,
            payment_slip: slipIds[index % slipIds.length],
            payment_date: `2026-08-${String(3 + index).padStart(2, "0")}T09:30:00.000Z`,
          },
        }),
      },
      token
    );
    console.log(`created payment id ${created.id} -> "${pkg.attributes.title}" (${payment.payment_status})`);
  }

  await api(`/admin/api-tokens/${apiToken.id}`, { method: "DELETE" }, adminAuth.token);
  console.log("\npayment seed complete");
}

main().catch((error) => {
  console.error("seed failed:", error.message);
  process.exit(1);
});
