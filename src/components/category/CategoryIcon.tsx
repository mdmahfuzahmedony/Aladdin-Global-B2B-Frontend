
"use client";

import {
  Baby,
  Backpack,
  BookOpen,
  BriefcaseBusiness,
  Camera,
  Car,
  Cake,
  Carrot,
  Coffee,
  Cookie,
  CupSoda,
  Drumstick,
  Dumbbell,
  Egg,
  Fish,
  Footprints,
  Flower2,
  Gamepad2,
  Gift,
  Gem,
  Grid2X2,
  Heart,
  HeartPlus,
  HeartPulse,
  House,
  Laptop,
  Milk,
  Music,
  Package,
  PawPrint,
  Plane,
  Paintbrush,
  Pill,
  Shirt,
  ShoppingBag,
  ShoppingBasket,
  SprayCan,
  Sofa,
  Smartphone,
  Snowflake,
  Sparkles,
  Stethoscope,
  Utensils,
  Watch,
  Wheat,
  Wrench,
  type LucideIcon,
} from "lucide-react";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  backpack: Backpack,
  "basket-shopping": ShoppingBasket,
  book: BookOpen,
  "book-open": BookOpen,
  camera: Camera,
  cake: Cake,
  carrot: Carrot,
  coffee: Coffee,
  cookie: Cookie,
  couch: Sofa,
  "cup-soda": CupSoda,
  drumstick: Drumstick,
  egg: Egg,
  fish: Fish,
  footprints: Footprints,
  gamepad: Gamepad2,
  "gamepad-2": Gamepad2,
  gift: Gift,
  gem: Gem,
  heart: Heart,
  "heart-pulse": HeartPulse,
  house: House,
  home: House,
  laptop: Laptop,
  milk: Milk,
  "mobile-screen-button": Smartphone,
  smartphone: Smartphone,
  music: Music,
  package: Package,
  paw: PawPrint,
  "paw-print": PawPrint,
  plane: Plane,
  shirt: Shirt,
  "shopping-basket": ShoppingBasket,
  snowflake: Snowflake,
  sparkles: Sparkles,
  "screwdriver-wrench": Wrench,
  utensils: Utensils,
  watch: Watch,
  wheat: Wheat,
  baby: Baby,
  "briefcase-business": BriefcaseBusiness,
  briefcase: BriefcaseBusiness,
  dumbbell: Dumbbell,
  "grid-2x2": Grid2X2,
  wrench: Wrench,
  car: Car,
  "shopping-bag": ShoppingBag,
  "flower-2": Flower2,
  "heart-plus": HeartPlus,
  paintbrush: Paintbrush,
  pill: Pill,
  "spray-can": SprayCan,
  stethoscope: Stethoscope,
};

const CATEGORY_ICON_ASSETS: Record<string, string> = {
  spa: "/category-icons/spa.png",
};

const CATEGORY_ICON_SUGGESTIONS: Record<string, readonly string[]> = {
  wheat: ["wheat", "cake", "cookie", "shopping-basket"],
  cake: ["cake", "cookie", "wheat", "coffee"],
  "cup-soda": ["cup-soda", "coffee", "milk", "cookie"],
  coffee: ["coffee", "cup-soda", "cookie", "cake"],
  egg: ["egg", "milk", "carrot", "shopping-basket"],
  milk: ["milk", "egg", "coffee", "shopping-basket"],
  fish: ["fish", "drumstick", "carrot", "shopping-basket"],
  drumstick: ["drumstick", "fish", "egg", "shopping-basket"],
  carrot: ["carrot", "wheat", "egg", "fish"],
  cookie: ["cookie", "cake", "coffee", "cup-soda"],
  snowflake: ["snowflake", "fish", "milk", "cup-soda"],
  utensils: ["utensils", "coffee", "egg", "carrot"],
  footprints: ["footprints", "shirt", "backpack", "watch"],
  watch: ["watch", "smartphone", "backpack", "gift"],
  backpack: ["backpack", "shopping-bag", "briefcase-business", "gift"],
  shirt: ["shirt", "footprints", "backpack", "watch"],
  smartphone: ["smartphone", "laptop", "camera", "gamepad-2"],
  "shopping-basket": ["shopping-basket", "carrot", "milk", "wheat"],
  "heart-pulse": ["spa", "pill", "stethoscope", "heart-plus"],
  spa: ["spa", "pill", "stethoscope", "heart-plus"],
  sparkles: ["sparkles", "flower-2", "paintbrush", "spray-can"],
  house: ["house", "couch", "utensils", "shopping-bag"],
  car: ["car", "wrench", "package", "grid-2x2"],
  "book-open": ["book-open", "gift", "briefcase-business", "laptop"],
  music: ["music", "gamepad-2", "camera", "smartphone"],
  dumbbell: ["dumbbell", "footprints", "watch", "gamepad-2"],
  plane: ["plane", "backpack", "camera", "watch"],
  gem: ["gem", "watch", "gift", "shopping-bag"],
  baby: ["baby", "gift", "backpack", "shirt"],
  "paw-print": ["paw-print", "fish", "shopping-basket", "gift"],
  "briefcase-business": ["briefcase-business", "laptop", "book-open", "package"],
  wrench: ["wrench", "car", "house", "package"],
  "gamepad-2": ["gamepad-2", "smartphone", "laptop", "gift"],
};

export function getCategoryIconSuggestions(name: string): readonly string[] {
  return (
    CATEGORY_ICON_SUGGESTIONS[getCategoryIconForName(name)] ?? [
      "shopping-bag",
      "package",
      "gift",
      "grid-2x2",
    ]
  );
}

function normalizeCategoryName(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\u0980-\u09FF]+/g, " ")
    .trim();
}

function isHealthBeautyCategory(name: string): boolean {
  const value = ` ${normalizeCategoryName(name)} `;
  return (
    (value.includes(" health ") && value.includes(" beauty ")) ||
    (value.includes(" স্বাস্থ্য ") && value.includes(" সৌন্দর্য "))
  );
}

export function getCategoryIconForName(name: string): string {
  const value = ` ${normalizeCategoryName(name)} `;

  if (isHealthBeautyCategory(name)) return "spa";

  const rules: [string[], string][] = [
    [["bread", "breads", "loaf", "loaves", "রুটি"], "wheat"],
    [["bakery", "bakeries", "cake", "cakes", "pastry", "pastries", "বেকারি", "কেক"], "cake"],
    [["beverage", "beverages", "drink", "drinks", "juice", "juices", "soda", "water", "পানীয়", "জুস"], "cup-soda"],
    [["coffee", "coffees", "tea", "কফি", "চা"], "coffee"],
    [["egg", "eggs", "ডিম"], "egg"],
    [["dairy", "milk", "cheese", "cheeses", "yogurt", "yogurts", "দুধ", "দুগ্ধ", "চিজ"], "milk"],
    [["fish", "fishes", "seafood", "মাছ", "সামুদ্রিক"], "fish"],
    [["meat", "meats", "chicken", "beef", "poultry", "মাংস", "মুরগি", "গরুর"], "drumstick"],
    [["fruit", "fruits", "vegetable", "vegetables", "produce", "ফল", "সবজি", "শাক"], "carrot"],
    [["snack", "snacks", "cookie", "cookies", "biscuit", "biscuits", "chocolate", "স্ন্যাক", "বিস্কুট"], "cookie"],
    [["frozen", "ice cream", "হিমায়িত", "আইসক্রিম"], "snowflake"],
    [["grain", "grains", "rice", "flour", "wheat", "cereal", "cereals", "চাল", "আটা", "শস্য"], "wheat"],
    [["cooking", "oil", "oils", "spice", "spices", "condiment", "condiments", "রান্না", "তেল", "মসলা"], "utensils"],
    [["footwear", "shoe", "shoes", "sandal", "sandals", "boot", "boots", "sneaker", "sneakers", "জুতা"], "footprints"],
    [["watch", "clock", "ঘড়ি"], "watch"],
    [["bag", "backpack", "luggage", "ব্যাগ"], "backpack"],
    [["fashion", "clothing", "apparel", "garment", "dress", "পোশাক", "ফ্যাশন", "জামা"], "shirt"],
    [["electronics", "electronic", "mobile", "phone", "laptop", "computer", "gadget", "ইলেকট্রনিক", "মোবাইল", "ফোন", "কম্পিউটার", "গ্যাজেট"], "smartphone"],
    [["grocery", "food", "supermarket", "মুদি", "খাবার", "ফুড", "গ্রোসারি"], "shopping-basket"],
    [["health", "medical", "medicine", "pharmacy", "স্বাস্থ্য", "মেডিকেল", "ওষুধ", "ফার্মেসি"], "heart-pulse"],
    [["beauty", "cosmetic", "skincare", "makeup", "সৌন্দর্য", "কসমেটিক"], "sparkles"],
    [["home", "furniture", "decor", "kitchen", "বাড়ি", "হোম", "ফার্নিচার", "রান্নাঘর"], "house"],
    [["automotive", "automobile", "car", "vehicle", "motorcycle", "bike", "গাড়ি", "অটোমোবাইল", "মোটরসাইকেল"], "car"],
    [["book", "books", "stationery", "education", "বই", "স্টেশনারি", "শিক্ষা"], "book-open"],
    [["music", "musical", "instrument", "সঙ্গীত", "বাদ্যযন্ত্র"], "music"],
    [["sports", "sport", "fitness", "gym", "খেলা", "স্পোর্টস", "ফিটনেস"], "dumbbell"],
    [["travel", "tour", "hotel", "flight", "ট্রাভেল", "ভ্রমণ"], "plane"],
    [["jewelry", "jewellery", "gold", "diamond", "জুয়েলারি", "গহনা"], "gem"],
    [["baby", "kids", "toy", "toys", "শিশু", "বাচ্চা", "খেলনা"], "baby"],
    [["pet", "pets", "animal", "পোষা", "প্রাণী"], "paw-print"],
    [["office", "business", "corporate", "অফিস", "ব্যবসা"], "briefcase-business"],
    [["tool", "tools", "hardware", "টুলস", "হার্ডওয়্যার"], "wrench"],
    [["game", "gaming", "video game", "গেম", "গেমিং"], "gamepad-2"],
  ];

  return (
    rules.find(([keywords]) =>
      keywords.some((keyword) =>
        value.includes(` ${normalizeCategoryName(keyword)} `),
      ),
    )?.[1] ?? "shopping-bag"
  );
}

export function isCustomCategoryIconUrl(icon?: string | null): boolean {
  if (!icon) return false;
  const trimmed = icon.trim();
  return (
    /^https?:\/\//i.test(trimmed) ||
    trimmed.startsWith("/") ||
    /^data:image\//i.test(trimmed)
  );
}

export default function CategoryIcon({
  icon,
  name = "",
  size = 20,
  className,
}: {
  icon?: string | null;
  name?: string;
  size?: number;
  className?: string;
}) {
  const isHealthBeauty = isHealthBeautyCategory(name);
  const iconToRender =
    isHealthBeauty &&
    (!icon || icon === "sparkles" || icon === "heart-pulse")
      ? "spa"
      : icon || getCategoryIconForName(name);
  const imageSource =
    CATEGORY_ICON_ASSETS[iconToRender] ??
    (isCustomCategoryIconUrl(iconToRender) ? iconToRender.trim() : null);

  if (imageSource) {
    return (
      <img
        src={imageSource}
        alt={name}
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className={`shrink-0 rounded-sm object-contain ${className ?? ""}`}
        aria-hidden="true"
      />
    );
  }

  const Icon =
    CATEGORY_ICONS[iconToRender] ??
    ShoppingBag;

  return (
    <Icon
      size={size}
      className={className}
      aria-hidden="true"
    />
  );
}
