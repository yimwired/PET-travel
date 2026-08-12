/**
 * Seed the Strapi instance with Phuket tour packages built from the images in
 * Client/public/PPP. Existing placeholder packages ("Test2", "02") are removed
 * because their uploaded files no longer exist on disk.
 *
 * Usage: node scripts/seed-packages.js   (Strapi must already be running)
 */

const fs = require("fs");
const path = require("path");

require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const STRAPI_URL = process.env.STRAPI_URL || "http://127.0.0.1:1337";
const { INIT_ADMIN_EMAIL: ADMIN_EMAIL, INIT_ADMIN_PASSWORD: ADMIN_PASSWORD } = process.env;
const IMAGE_DIR = path.resolve(__dirname, "../../Client/public/PPP");

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  throw new Error("INIT_ADMIN_EMAIL and INIT_ADMIN_PASSWORD must be set in Server/.env");
}

/** Turn plain paragraphs into the blocks format Strapi's `description` expects. */
const blocks = (...paragraphs) =>
  paragraphs.map((text) => ({
    type: "paragraph",
    children: [{ type: "text", text }],
  }));

const TOURS = [
  {
    title: "เกาะพีพี–อ่าวมาหยา เต็มวัน by Speedboat",
    price: 2890,
    duration: "1 วัน",
    capacity: 18,
    capacity_max: 30,
    startDate: "2026-09-06",
    timeOfTour: ["allDay"],
    specials: ["english", "pickup", "kids"],
    images: [
      "ทัวร์เกาะพีพีเต็มวันด้วยเรือสปีดโบ๊ทจากภูเก็ตโดยSeastar-Klookประเทศไทย.jpg",
      "4f575727-7e5c-47a8-87ee-2f7fc48685ac.jpg",
      "151574405_4060265390664121_2469216028614535966_o-e1616495101304.jpg",
    ],
    description: blocks(
      "ออกจากท่าเรือตอนเช้า นั่งสปีดโบ๊ทตรงไปอ่าวมาหยา จุดถ่ายรูปที่ดังที่สุดของทะเลอันดามัน น้ำใสจนเห็นพื้นทราย",
      "ระหว่างวันแวะดำน้ำตื้นดูปะการังที่อ่าวโละซามะ ผ่านถ้ำไวกิ้ง และพักกินข้าวเที่ยงบนเกาะพีพีดอน มีเวลาเดินเล่นชายหาดก่อนกลับ",
      "ราคารวมอุปกรณ์ดำน้ำ เสื้อชูชีพ อาหารกลางวัน ผลไม้ และค่าธรรมเนียมอุทยาน"
    ),
  },
  {
    title: "เกาะพีพีเล–อ่าวปิเละ ครึ่งวันบ่าย",
    price: 1590,
    duration: "ครึ่งวัน",
    capacity: 12,
    capacity_max: 24,
    startDate: "2026-09-08",
    timeOfTour: ["afternoon"],
    specials: ["english", "private"],
    images: ["png-8.jpeg"],
    description: blocks(
      "เหมาะกับคนที่มีเวลาครึ่งวัน แต่ยังอยากเห็นน้ำสีมรกตของอ่าวปิเละแบบเต็มตา",
      "ออกเรือบ่ายโมง เลี่ยงช่วงนักท่องเที่ยวแน่น แวะจุดดำน้ำตื้น 2 จุด แล้ววนกลับถึงฝั่งก่อนพระอาทิตย์ตก"
    ),
  },
  {
    title: "พระใหญ่ภูเก็ต & วัดฉลอง ครึ่งวันเช้า",
    price: 890,
    duration: "ครึ่งวัน",
    capacity: 20,
    capacity_max: 40,
    startDate: "2026-09-05",
    timeOfTour: ["morning"],
    specials: ["Halal", "english", "pickup"],
    images: ["phuket-big-buddha-2.jpg", "20191227_2-1080x675-1.jpg"],
    description: blocks(
      "ขึ้นเขานาคเกิดไปไหว้พระใหญ่ องค์หินอ่อนขาวสูง 45 เมตร มองเห็นอ่าวฉลองกับหาดกะตะได้ทั้งอ่าว",
      "ต่อด้วยวัดฉลอง วัดคู่บ้านคู่เมืองภูเก็ต แล้วแวะร้านของฝากท้องถิ่นก่อนส่งกลับที่พัก",
      "ทัวร์เช้าจบก่อนเที่ยง เหลือเวลาช่วงบ่ายไว้เที่ยวเอง"
    ),
  },
  {
    title: "แหลมพรหมเทพ ชมพระอาทิตย์ตก",
    price: 750,
    duration: "ครึ่งวัน",
    capacity: 15,
    capacity_max: 30,
    startDate: "2026-09-07",
    timeOfTour: ["afternoon"],
    specials: ["english", "kids", "pickup"],
    images: ["PromthepCape-1-1024x576.jpg", "Prapha-kan-1-jpg.webp"],
    description: blocks(
      "จุดชมพระอาทิตย์ตกที่สวยที่สุดของภูเก็ต ไปถึงก่อนแดดร่มเพื่อจองมุมถ่ายรูปริมผา",
      "แวะประภาคารกาญจนาภิเษกที่อยู่บนแหลมเดียวกัน ด้านในมีนิทรรศการเรื่องการเดินเรือให้เดินดู",
      "ขากลับแวะหาดในหาน ให้เวลาเดินเล่นชายหาดสั้นๆ ก่อนส่งกลับ"
    ),
  },
  {
    title: "ซิตี้ทัวร์ ย่านเมืองเก่าภูเก็ต",
    price: 1250,
    duration: "1 วัน",
    capacity: 10,
    capacity_max: 20,
    startDate: "2026-09-09",
    timeOfTour: ["allDay"],
    specials: ["Halal", "english", "private"],
    images: ["Phuket-Tour-Company-01-1536x1024.jpg"],
    description: blocks(
      "เดินถนนถลาง ซอยรมณีย์ และย่านตึกชิโน-โปรตุกีส ฟังที่มาของเมืองภูเก็ตสมัยยุคเหมืองแร่ดีบุก",
      "มีไกด์ท้องถิ่นพาชิมของกินขึ้นชื่อระหว่างทาง โอ๊ะเอ๋ว หมี่ฮกเกี้ยน และกาแฟโบราณ",
      "กลุ่มเล็กไม่เกิน 20 คน เดินสบาย ถ่ายรูปได้ไม่ต้องแย่งมุม"
    ),
  },
  {
    title: "คาเฟ่ฮอปปิ้ง ภูเก็ต 1 วัน",
    price: 1450,
    duration: "1 วัน",
    capacity: 8,
    capacity_max: 16,
    startDate: "2026-09-10",
    timeOfTour: ["allDay"],
    specials: ["english", "private", "pickup"],
    images: [
      "CampusCoffeeRoaster-2.jpg",
      "473769682_464414003405562_4364280199899081780_n.jpg",
    ],
    description: blocks(
      "ตระเวน 4 คาเฟ่ในภูเก็ตที่คนท้องถิ่นไปกันจริง ตั้งแต่โรงคั่วกาแฟไปจนถึงคาเฟ่ไม้กลางสวน",
      "รวมเครื่องดื่ม 4 แก้วและของว่าง 2 ที่ มีรถรับส่งระหว่างร้านให้ตลอดวัน",
      "จำกัด 16 คนต่อรอบ เพราะบางร้านที่นั่งไม่เยอะ"
    ),
  },
  {
    title: "ตลาดงานคราฟต์ & ของฝากพื้นเมือง",
    price: 690,
    duration: "ครึ่งวัน",
    capacity: 14,
    capacity_max: 25,
    startDate: "2026-09-11",
    timeOfTour: ["morning"],
    specials: ["Halal", "kids"],
    images: ["473802350_464414043405558_2107770062742557877_n.jpg"],
    description: blocks(
      "เดินตลาดงานทำมือ ร้านเซรามิก ผ้าย้อมคราม และเครื่องประดับจากช่างในพื้นที่",
      "มีเวิร์กช็อปสั้น 30 นาทีให้ลองทำของกลับบ้านเอง เลือกได้ระหว่างปั้นดินหรือย้อมผ้า",
      "เหมาะพาเด็กไป เดินไม่ไกลและมีที่นั่งพักเป็นระยะ"
    ),
  },
];

const REVIEW_POOL = [
  { rating: 5, comment: "ไกด์ดูแลดีมาก อธิบายสนุก ไม่เร่ง ได้เวลาถ่ายรูปเต็มที่" },
  { rating: 4, comment: "คุ้มราคา อาหารกลางวันดีกว่าที่คิด แต่คนเยอะไปนิดช่วงเที่ยง" },
  { rating: 5, comment: "รถมารับตรงเวลา ทะเลสวยมาก จะกลับไปอีกแน่นอน" },
  { rating: 4, comment: "โดยรวมดี อยากให้เพิ่มเวลาที่จุดดำน้ำอีกสักหน่อย" },
  { rating: 5, comment: "พาลูกไปด้วย ทีมงานใส่ใจเด็กดีมาก ปลอดภัยตลอดทริป" },
  { rating: 3, comment: "วิวดี แต่วันที่ไปฝนตกเลยไม่ได้เห็นพระอาทิตย์ตก" },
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

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(`${options.method || "GET"} ${endpoint} -> ${response.status} ${JSON.stringify(payload)}`);
  }
  return payload;
}

async function createApiToken(adminJwt) {
  const { data } = await api(
    "/admin/api-tokens",
    {
      method: "POST",
      body: JSON.stringify({
        name: `seed-script-${Date.now()}`,
        description: "Temporary token used by scripts/seed-packages.js",
        type: "full-access",
        lifespan: null,
      }),
    },
    adminJwt
  );
  return data;
}

async function uploadImage(fileName, token) {
  const filePath = path.join(IMAGE_DIR, fileName);
  const buffer = fs.readFileSync(filePath);
  const mime = fileName.endsWith(".webp")
    ? "image/webp"
    : fileName.endsWith(".png")
      ? "image/png"
      : "image/jpeg";

  const form = new FormData();
  form.append("files", new Blob([buffer], { type: mime }), fileName);

  const [uploaded] = await api("/api/upload", { method: "POST", body: form }, token);
  return uploaded.id;
}

async function main() {
  const { data: adminAuth } = await api("/admin/login", {
    method: "POST",
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  });
  console.log("admin authenticated");

  const apiToken = await createApiToken(adminAuth.token);
  const token = apiToken.accessKey;
  console.log(`api token created (id ${apiToken.id})`);

  // Reviews need real users to attribute to; reuse whoever already exists.
  const users = await api("/api/users", {}, token);
  const reviewerIds = users.filter((user) => user.username !== "admin").map((user) => user.id);
  console.log(`found ${reviewerIds.length} reviewers`);

  // Upload each image once, even when several tours share it.
  const uploadedByName = new Map();
  for (const fileName of new Set(TOURS.flatMap((tour) => tour.images))) {
    uploadedByName.set(fileName, await uploadImage(fileName, token));
    console.log(`uploaded ${fileName}`);
  }

  let reviewCursor = 0;
  for (const tour of TOURS) {
    const { images, ...fields } = tour;
    const { data: created } = await api(
      "/api/packages",
      {
        method: "POST",
        body: JSON.stringify({
          data: {
            ...fields,
            isAvailable: "Available",
            images: images.map((name) => uploadedByName.get(name)),
          },
        }),
      },
      token
    );

    const reviewCount = 2 + (created.id % 2);
    for (let i = 0; i < reviewCount; i += 1) {
      const review = REVIEW_POOL[reviewCursor % REVIEW_POOL.length];
      reviewCursor += 1;
      await api(
        "/api/reviews",
        {
          method: "POST",
          body: JSON.stringify({
            data: {
              ...review,
              package: created.id,
              users_permissions_user: reviewerIds[reviewCursor % reviewerIds.length],
            },
          }),
        },
        token
      );
    }

    console.log(`created "${tour.title}" (id ${created.id}, ${images.length} images, ${reviewCount} reviews)`);
  }

  // Drop the leftover placeholders whose media files are gone.
  const { data: allPackages } = await api("/api/packages?pagination[limit]=100", {}, token);
  for (const pkg of allPackages) {
    if (["Test2", "02"].includes(pkg.attributes.title)) {
      await api(`/api/packages/${pkg.id}`, { method: "DELETE" }, token);
      console.log(`removed placeholder package "${pkg.attributes.title}" (id ${pkg.id})`);
    }
  }

  await api(`/admin/api-tokens/${apiToken.id}`, { method: "DELETE" }, adminAuth.token);
  console.log("api token revoked");
  console.log("\nseed complete");
}

main().catch((error) => {
  console.error("seed failed:", error.message);
  process.exit(1);
});
