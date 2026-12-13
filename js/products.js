const PRODUCTS_STORAGE_KEY = "atmosphero_products_v1";
const IS_API_MODE = window.location.protocol === "http:" || window.location.protocol === "https:";

function getCategorySvg(category) {
  const icons = {
    "ელექტრო ინსტრუმენტები": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90" fill="none"><rect x="20" y="28" width="54" height="24" rx="4" stroke="#18181b" stroke-width="3" fill="#ffffff"/><rect x="74" y="34" width="16" height="12" rx="2" stroke="#18181b" stroke-width="3" fill="#e4e4e0"/><line x1="90" y1="40" x2="108" y2="40" stroke="#ea580c" stroke-width="3.5" stroke-linecap="round"/><path d="M36 52L30 74H46L50 52" stroke="#18181b" stroke-width="3" fill="#ffffff"/><rect x="28" y="34" width="14" height="6" rx="1.5" fill="#ea580c"/></svg>`,
    "ხელის ინსტრუმენტები": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90" fill="none"><path d="M34 66L74 26" stroke="#18181b" stroke-width="6" stroke-linecap="round"/><path d="M70 22C75 17 84 17 89 22L81 30L86 35L94 27C99 32 99 41 94 46C88 52 78 51 73 45L67 39C62 34 64 27 70 22Z" stroke="#18181b" stroke-width="3" fill="#ffffff"/><circle cx="34" cy="66" r="6" fill="#ea580c"/></svg>`,
    "საზომი ხელსაწყოები": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90" fill="none"><rect x="24" y="24" width="72" height="42" rx="4" stroke="#18181b" stroke-width="3" fill="#ffffff"/><rect x="46" y="36" width="28" height="18" rx="2" stroke="#ea580c" stroke-width="2.5" fill="#fff7ed"/><circle cx="60" cy="45" r="4" fill="#ea580c"/><line x1="34" y1="24" x2="34" y2="34" stroke="#18181b" stroke-width="2.5"/><line x1="86" y1="24" x2="86" y2="34" stroke="#18181b" stroke-width="2.5"/></svg>`,
    "უსაფრთხოება": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90" fill="none"><path d="M26 56C26 36 41 22 60 22C79 22 94 36 94 56H26Z" stroke="#18181b" stroke-width="3" fill="#ffffff"/><rect x="20" y="54" width="80" height="8" rx="4" stroke="#18181b" stroke-width="3" fill="#ea580c"/><path d="M54 23V48M66 23V48" stroke="#18181b" stroke-width="2.5"/></svg>`
  };
  const svg = icons[category] || icons["ელექტრო ინსტრუმენტები"];
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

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

let cachedProducts = null;

function getLocalProducts() {
  try {
    const saved = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    // Fallback
  }
  return DEFAULT_PRODUCTS.slice();
}

function getProducts() {
  return cachedProducts || getLocalProducts();
}

async function fetchProducts() {
  if (IS_API_MODE) {
    try {
      const res = await fetch("/api/products");
      if (res.ok) {
        cachedProducts = await res.json();
        return cachedProducts;
      }
    } catch (e) {
      // Fallback to local if server is unreachable
    }
  }
  cachedProducts = getLocalProducts();
  return cachedProducts;
}

function saveLocalProducts(products) {
  cachedProducts = products;
  localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
}
