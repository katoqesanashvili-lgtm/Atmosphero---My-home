const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = process.env.PORT || 3000;
const ROOT_DIR = __dirname;
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT_DIR, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const UPLOADS_DIR = process.env.UPLOADS_DIR || path.join(ROOT_DIR, "uploads");
const TOKEN_SECRET = process.env.SESSION_SECRET || "atmosphero-change-this-secret-in-production";

const DEFAULT_PRODUCTS = [
  {
    id: 1,
    name: "აკუმულატორული ბურღი-სახრახნისი 20V",
    brand: "DEWALT PRO",
    category: "ელექტრო ინსტრუმენტები",
    price: 420,
    image: "",
    badge: "პოპულარული",
    description: "მძლავრი უჯაგრისო ძრავით, 2x 4.0Ah აკუმულატორით და სწრაფი დამტენით პროფესიონალური სამუშაოებისთვის.",
    specs: {
      "ძაბვა": "20V Li-Ion",
      "ბრუნვის მომენტი": "65 ნ·მ",
      "სიჩქარეები": "2 რეჟიმი (0–2000 ბრ/წთ)",
      "გარანტია": "24 თვე"
    }
  },
  {
    id: 2,
    name: "პერფორატორი SDS-Plus 1100W",
    brand: "BOSCH HEAVY",
    category: "ელექტრო ინსტრუმენტები",
    price: 580,
    image: "",
    badge: "პროფი",
    description: "ბეტონის, აგურისა და ქვის ეფექტური ბურღვისა და ნგრევისთვის. ანტივიბრაციული სახელურით.",
    specs: {
      "სიმძლავრე": "1100 W",
      "დარტყმის ენერგია": "3.6 ჯოული",
      "მაქს. ბურღვა ბეტონში": "28 მმ",
      "გარანტია": "24 თვე"
    }
  },
  {
    id: 3,
    name: "კუთხსახეხი (ბალგარკა) 125მმ 1400W",
    brand: "MAKITA",
    category: "ელექტრო ინსტრუმენტები",
    price: 310,
    image: "",
    badge: "აქცია",
    description: "მეტალისა და ქვის ჭრისა და გაპრიალებისთვის, მტვრისგან დაცული ძრავით და რბილი სტარტით.",
    specs: {
      "სიმძლავრე": "1400 W",
      "დისკის დიამეტრი": "125 მმ",
      "ბრუნვა": "11,000 ბრ/წთ",
      "გარანტია": "18 თვე"
    }
  },
  {
    id: 4,
    name: "ლაზერული თარაზო 360° მწვანე სხივით",
    brand: "LEICA PRO",
    category: "საზომი ხელსაწყოები",
    price: 490,
    image: "",
    badge: "სიახლე",
    description: "მაღალი სიზუსტის 3-სიბრტყიანი მწვანე ლაზერი, კარგად ხილვადი ნათელ შენობებშიც.",
    specs: {
      "სიზუსტე": "±0.2 მმ/მ",
      "მოქმედების რადიუსი": "40 მეტრი",
      "დაცვის კლასი": "IP54",
      "კომპლექტაცია": "შტატივი და ქეისი"
    }
  },
  {
    id: 5,
    name: "ლაზერული მანძილმზომი 100მ",
    brand: "BOSCH",
    category: "საზომი ხელსაწყოები",
    price: 265,
    image: "",
    badge: "პოპულარული",
    description: "სწრაფი და ზუსტი გაზომვა ფართობის, მოცულობისა და პითაგორას ფუნქციებით.",
    specs: {
      "გაზომვის დიაპაზონი": "0.05 – 100 მ",
      "სიზუსტე": "±1.5 მმ",
      "ეკრანი": "განათებული LCD",
      "წონა": "120 გრ"
    }
  },
  {
    id: 6,
    name: "ხელის ინსტრუმენტების ნაკრები 108 ნაჭრიანი",
    brand: "STANLEY",
    category: "ხელის ინსტრუმენტები",
    price: 295,
    image: "",
    badge: "საუკეთესო ფასი",
    description: "ქრომ-ვანადიუმის ფოლადის გასაღებები, ტრეშოტკები და თავაკები გამძლე ჩემოდანში.",
    specs: {
      "მასალა": "Cr-V ფოლადი",
      "რაოდენობა": "108 ერთეული",
      "ქეისი": "გამძლე პლასტმასი",
      "გარანტია": "12 თვე"
    }
  },
  {
    id: 7,
    name: "პროფესიონალური ჩაქუჩი და სტეპლერი კომპლექტი",
    brand: "MILWAUKEE",
    category: "ხელის ინსტრუმენტები",
    price: 145,
    image: "",
    badge: "პროფი",
    description: "ერგონომიული რეზინის სახელური, ვიბრაციის შემცირება და მაღალი გამძლეობა.",
    specs: {
      "თავის წონა": "560 გრ",
      "სახელური": "ფიბერგლასი + რეზინა",
      "დანიშნულება": "სამშენებლო / სადურგლო",
      "გარანტია": "12 თვე"
    }
  },
  {
    id: 8,
    name: "სამშენებლო ჩაფხუტი და დამცავი სათვალე",
    brand: "3M SAFETY",
    category: "უსაფრთხოება",
    price: 85,
    image: "",
    badge: "სერტიფიცირებული",
    description: "ევროპული სტანდარტის EN397 დამცავი ჩაფხუტი ვენტილაციით და ნაკაწრგამძლე სათვალით.",
    specs: {
      "სტანდარტი": "EN397 / EN166",
      "რეგულირება": "52–62 სმ",
      "მასალა": "ABS პოლიმერი",
      "ფერი": "ყვითელი / თეთრი"
    }
  },
  {
    id: 9,
    name: "წრიული ხერხი 185მმ 1600W",
    brand: "DEWALT PRO",
    category: "ელექტრო ინსტრუმენტები",
    price: 460,
    image: "",
    badge: "პროფი",
    description: "ზუსტი და სუფთა ჭრა ხის, ფანერისა და MDF-ის მასალებზე, 45° დახრის რეგულირებით.",
    specs: {
      "სიმძლავრე": "1600 W",
      "ჭრის სიღრმე (90°)": "65 მმ",
      "დისკი": "185 მმ, 24 კბილი",
      "გარანტია": "24 თვე"
    }
  }
];

function ensureStorage() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    const initial = {
      products: DEFAULT_PRODUCTS,
      admins: [],
      orders: [],
      messages: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf8");
  }
}

function readDb() {
  ensureStorage();
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}

function writeDb(db) {
  ensureStorage();
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf8");
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password, stored) {
  const [salt, key] = String(stored).split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(key, "hex"), Buffer.from(derived, "hex"));
}

function createToken(payload) {
  const data = Buffer.from(
    JSON.stringify({ ...payload, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", TOKEN_SECRET).update(data).digest("base64url");
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes(".")) return null;
  const [data, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", TOKEN_SECRET).update(data).digest("base64url");
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const payload = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (payload.exp && payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function getAuthAdmin(req) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  return verifyToken(token);
}

function saveDataUrlImage(dataUrl) {
  if (!dataUrl || typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/")) {
    return dataUrl || "";
  }
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,(.+)$/i);
  if (!match) return "";
  const ext = match[1].toLowerCase() === "jpeg" ? "jpg" : match[1].toLowerCase();
  const buffer = Buffer.from(match[2], "base64");
  const filename = `prod-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
  return `/uploads/${filename}`;
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(data));
}

function parseBody(req, maxBytes = 8 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon"
};

function serveStatic(req, res, pathname) {
  const cleanPath = pathname === "/" ? "/index.html" : pathname;
  const resolved = cleanPath.startsWith("/uploads/")
    ? path.join(UPLOADS_DIR, path.basename(cleanPath))
    : path.normalize(path.join(ROOT_DIR, cleanPath));
  if (!resolved.startsWith(ROOT_DIR) && !resolved.startsWith(UPLOADS_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  // Never serve server.js, package.json, or data/db.json publicly
  const rel = path.relative(ROOT_DIR, resolved).replace(/\\/g, "/");
  if (rel === "server.js" || rel === "package.json" || rel.startsWith("data/")) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  fs.readFile(resolved, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("გვერდი ვერ მოიძებნა");
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = decodeURIComponent(url.pathname);
  const method = req.method;

  try {
    // --- AUTH API ---
    if (pathname === "/api/auth/status" && method === "GET") {
      const db = readDb();
      return sendJson(res, 200, { hasAdmins: db.admins.length > 0 });
    }

    if (pathname === "/api/auth/register" && method === "POST") {
      const { name, email, password } = await parseBody(req);
      if (!name || !email || !password || password.length < 6) {
        return sendJson(res, 400, { error: "შეავსეთ ყველა ველი (პაროლი მინ. 6 სიმბოლო)." });
      }
      const db = readDb();
      if (db.admins.length > 0) {
        return sendJson(res, 403, { error: "ადმინისტრატორი უკვე რეგისტრირებულია. ახალი რეგისტრაცია დახურულია." });
      }
      const normEmail = String(email).trim().toLowerCase();
      if (db.admins.some((a) => a.email === normEmail)) {
        return sendJson(res, 409, { error: "ამ ელფოსტით ადმინისტრატორი უკვე რეგისტრირებულია." });
      }
      const admin = {
        id: Date.now(),
        name: String(name).trim(),
        email: normEmail,
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString()
      };
      db.admins.push(admin);
      writeDb(db);
      const token = createToken({ id: admin.id, name: admin.name, email: admin.email });
      return sendJson(res, 201, { token, admin: { name: admin.name, email: admin.email } });
    }

    if (pathname === "/api/auth/login" && method === "POST") {
      const { email, password } = await parseBody(req);
      const db = readDb();
      const normEmail = String(email || "").trim().toLowerCase();
      const admin = db.admins.find((a) => a.email === normEmail);
      if (!admin || !verifyPassword(String(password || ""), admin.passwordHash)) {
        return sendJson(res, 401, { error: "ელფოსტა ან პაროლი არასწორია." });
      }
      const token = createToken({ id: admin.id, name: admin.name, email: admin.email });
      return sendJson(res, 200, { token, admin: { name: admin.name, email: admin.email } });
    }

    if (pathname === "/api/auth/me" && method === "GET") {
      const admin = getAuthAdmin(req);
      if (!admin) return sendJson(res, 401, { error: "ავტორიზაცია საჭიროა." });
      return sendJson(res, 200, { admin: { name: admin.name, email: admin.email } });
    }

    // --- PRODUCTS API ---
    if (pathname === "/api/products" && method === "GET") {
      const db = readDb();
      return sendJson(res, 200, db.products);
    }

    if (pathname === "/api/products" && method === "POST") {
      if (!getAuthAdmin(req)) return sendJson(res, 401, { error: "ავტორიზაცია საჭიროა." });
      const body = await parseBody(req);
      if (!body.name || !body.brand || !body.category || !body.price) {
        return sendJson(res, 400, { error: "შეავსეთ აუცილებელი ველები." });
      }
      const db = readDb();
      const nextId = db.products.reduce((m, p) => Math.max(m, Number(p.id) || 0), 0) + 1;
      const imagePath = saveDataUrlImage(body.image);
      const product = {
        id: nextId,
        name: String(body.name).trim(),
        brand: String(body.brand).trim(),
        category: String(body.category).trim(),
        price: Number(body.price),
        image: imagePath,
        badge: String(body.badge || "ახალი").trim(),
        description: String(body.description || "").trim(),
        specs: body.specs && typeof body.specs === "object" ? body.specs : {}
      };
      db.products.unshift(product);
      writeDb(db);
      return sendJson(res, 201, product);
    }

    if (pathname === "/api/products/reset" && method === "POST") {
      if (!getAuthAdmin(req)) return sendJson(res, 401, { error: "ავტორიზაცია საჭიროა." });
      const db = readDb();
      db.products = DEFAULT_PRODUCTS.slice();
      writeDb(db);
      return sendJson(res, 200, db.products);
    }

    const productMatch = pathname.match(/^\/api\/products\/(\d+)$/);
    if (productMatch) {
      const productId = Number(productMatch[1]);
      if (method === "PUT") {
        if (!getAuthAdmin(req)) return sendJson(res, 401, { error: "ავტორიზაცია საჭიროა." });
        const body = await parseBody(req);
        const db = readDb();
        const idx = db.products.findIndex((p) => p.id === productId);
        if (idx === -1) return sendJson(res, 404, { error: "პროდუქტი ვერ მოიძებნა." });
        const existing = db.products[idx];
        const newImage = body.image ? saveDataUrlImage(body.image) : existing.image;
        db.products[idx] = {
          ...existing,
          name: String(body.name || existing.name).trim(),
          brand: String(body.brand || existing.brand).trim(),
          category: String(body.category || existing.category).trim(),
          price: body.price !== undefined ? Number(body.price) : existing.price,
          badge: body.badge !== undefined ? String(body.badge).trim() : existing.badge,
          description: body.description !== undefined ? String(body.description).trim() : existing.description,
          image: newImage,
          specs: body.specs && typeof body.specs === "object" ? body.specs : existing.specs
        };
        writeDb(db);
        return sendJson(res, 200, db.products[idx]);
      }

      if (method === "DELETE") {
        if (!getAuthAdmin(req)) return sendJson(res, 401, { error: "ავტორიზაცია საჭიროა." });
        const db = readDb();
        db.products = db.products.filter((p) => p.id !== productId);
        writeDb(db);
        return sendJson(res, 200, { ok: true });
      }
    }

    // --- ORDERS API ---
    if (pathname === "/api/orders" && method === "POST") {
      const { customerName, phone, address, items } = await parseBody(req);
      if (!customerName || !phone || !Array.isArray(items) || items.length === 0) {
        return sendJson(res, 400, { error: "შეავსეთ სახელი, ტელეფონი და კალათა." });
      }
      const db = readDb();
      const total = items.reduce((s, i) => s + Number(i.price) * Number(i.qty), 0);
      const order = {
        id: Date.now(),
        customerName: String(customerName).trim(),
        phone: String(phone).trim(),
        address: String(address || "").trim(),
        items,
        total,
        status: "ახალი",
        createdAt: new Date().toISOString()
      };
      db.orders.unshift(order);
      writeDb(db);
      return sendJson(res, 201, order);
    }

    if (pathname === "/api/orders" && method === "GET") {
      if (!getAuthAdmin(req)) return sendJson(res, 401, { error: "ავტორიზაცია საჭიროა." });
      const db = readDb();
      return sendJson(res, 200, db.orders);
    }

    // --- CONTACT MESSAGES API ---
    if (pathname === "/api/contact" && method === "POST") {
      const { name, phone, message } = await parseBody(req);
      if (!name || !phone || !message) {
        return sendJson(res, 400, { error: "შეავსეთ ყველა ველი." });
      }
      const db = readDb();
      const entry = {
        id: Date.now(),
        name: String(name).trim(),
        phone: String(phone).trim(),
        message: String(message).trim(),
        createdAt: new Date().toISOString()
      };
      db.messages.unshift(entry);
      writeDb(db);
      return sendJson(res, 201, entry);
    }

    if (pathname === "/api/messages" && method === "GET") {
      if (!getAuthAdmin(req)) return sendJson(res, 401, { error: "ავტორიზაცია საჭიროა." });
      const db = readDb();
      return sendJson(res, 200, db.messages);
    }

    // --- STATIC FILES ---
    serveStatic(req, res, pathname);
  } catch (err) {
    sendJson(res, 500, { error: err.message || "სერვერის შეცდომა" });
  }
});

ensureStorage();
server.listen(PORT, () => {
  console.log(`Atmosphero server running at http://localhost:${PORT}`);
});
