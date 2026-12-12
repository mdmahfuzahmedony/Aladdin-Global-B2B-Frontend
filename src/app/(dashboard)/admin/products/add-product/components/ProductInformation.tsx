"use client";


import * as appAuth from "@/lib/auth-session";
import { useEffect, useMemo, useState } from "react";

import type { ComponentType, Dispatch, SetStateAction } from "react";

import { ChevronDown, ChevronRight, Globe, Tag } from "lucide-react";

import ProductDescriptionEditor from "./product-field/ProductDescriptionEditor";
import { getFashionFieldComponent } from "./product-field/Fashion/fieldRegistry";

import type { ProductBasicInfo } from "../components/product-placement/types";

import { createClient } from "../../../../../../../lib/supabase-client";

// Grocery - Bakery & Biscuits
import Bread from "./product-field/Grocery/Bakery/Bread";
import CakeSweetsPies from "./product-field/Grocery/Bakery/CakeSweetsPies";
import ToastBakeryBiscuits from "./product-field/Grocery/Bakery/ToastBakeryBiscuits";
import HomeLivingCategoryField from "./product-field/HomeLiving/HomeLivingCategoryField";
import BooksStationeryDispatcher from "./product-field/BooksStationery/BooksStationeryDispatcher";
import HealthBeautyDispatcher from "./product-field/HealthBeauty/HealthBeautyDispatcher";
import ElectronicsDispatcher from "./product-field/Electronics/ElectronicsDispatcher";
import SportsFitnessDispatcher from "./product-field/SportsFitness/SportsFitnessDispatcher";
import GroceryDispatcher from "./product-field/Grocery/GroceryDispatcher";
import ToysDispatcher from "./product-field/Toys/ToysDispatcher";
import GiftsCraftsDispatcher from "./product-field/GiftsCrafts/GiftsCraftsDispatcher";
import AutomotiveDispatcher from "./product-field/Automotive/AutomotiveDispatcher";
import IndustrialMachineryDispatcher from "./product-field/IndustrialMachinery/IndustrialMachineryDispatcher";
import SoftwareServicesDispatcher from "./product-field/SoftwareServices/SoftwareServicesDispatcher";

// Grocery - Beverages
import Juice from "./product-field/Grocery/Beverages/Juice";
import MineralDrinks from "./product-field/Grocery/Beverages/MineralDrinks";
import SoftDrinks from "./product-field/Grocery/Beverages/SoftDrinks";
import EnergyDrinks from "./product-field/Grocery/Beverages/EnergyDrinks";
import SportsDrinks from "./product-field/Grocery/Beverages/sportsDrinks";
import SyrupsPowderDrinks from "./product-field/Grocery/Beverages/SyrupsPowderDrinks";
import TeaCoffee from "./product-field/Grocery/Beverages/TeaCoffee";

// Grocery - Cooking & Essentials
import Rice from "./product-field/Grocery/cooking and essential/Rice";
import LentilsChola from "./product-field/Grocery/cooking and essential/LentilsChola";
import AttaFlours from "./product-field/Grocery/cooking and essential/AttaFlours";
import SaltSugar from "./product-field/Grocery/cooking and essential/SaltSugar";
import CookingOil from "./product-field/Grocery/cooking and essential/Oil";
import SemaiSuji from "./product-field/Grocery/cooking and essential/SemaiSuji";
import CookingSpices from "./product-field/Grocery/cooking and essential/Spices";
import ReadyMix from "./product-field/Grocery/cooking and essential/ReadyMix";
import ColorsFlavours from "./product-field/Grocery/cooking and essential/ColorsFlavours";
import BakingIngredients from "./product-field/Grocery/cooking and essential/BakingIngredients";
import Oats from "./product-field/Grocery/cooking and essential/Oats";
import LeafyGreens from "./product-field/Grocery/cooking and essential/LeafyGreens";

// Grocery - Spices & Salt
import Salt from "./product-field/Grocery/Spices & Salt/Salt";
import Chili from "./product-field/Grocery/Spices & Salt/Chili";
import Turmeric from "./product-field/Grocery/Spices & Salt/Turmeric";
import Coriander from "./product-field/Grocery/Spices & Salt/Coriander";
import Cumin from "./product-field/Grocery/Spices & Salt/Cumin";
import GaramMasala from "./product-field/Grocery/Spices & Salt/Garam Masala";

// Grocery - Dairy, Eggs, Meat, Produce
import Milk from "./product-field/Grocery/Dairy & Eggs/Dairy/Milk";
import Eggs from "./product-field/Grocery/Dairy & Eggs/Eggs/Chicken Eggs";
import DairyGhee from "./product-field/Grocery/Dairy & Eggs/Dairy/Ghee";
import ButterSourCream from "./product-field/Grocery/Dairy & Eggs/Dairy/Butters Sour Cream";
import Cheese from "./product-field/Grocery/Dairy & Eggs/Dairy/Cheese";
import CondensedMilkCream from "./product-field/Grocery/Dairy & Eggs/Dairy/Condensed Milk and Cream";
import YogurtCurdsSweets from "./product-field/Grocery/Dairy & Eggs/Dairy/yofurt,curds and weets";
import Laban from "./product-field/Grocery/Dairy & Eggs/Dairy/laban";
import Lassi from "./product-field/Grocery/Dairy & Eggs/Dairy/Lacchi";
import Borhani from "./product-field/Grocery/Dairy & Eggs/Dairy/Borhani";
import IceCream from "./product-field/Grocery/Dairy & Eggs/Dairy/Ice Cream";
import Matha from "./product-field/Grocery/Dairy & Eggs/Dairy/Matha";
import UHTLiquidMilkPowder from "./product-field/Grocery/Dairy & Eggs/Dairy/UHT Liquid Milk Powder";
import DuckEggs from "./product-field/Grocery/Dairy & Eggs/Eggs/Duck Eggs";
import QuailEggs from "./product-field/Grocery/Dairy & Eggs/Eggs/Quail Eggs";
import FreshFish from "./product-field/Grocery/Meat & Fish/Fresh Fish";
import WaterFish from "./product-field/Grocery/Meat & Fish/Fresh Fish/Water Fish";
import SeaFish from "./product-field/Grocery/Meat & Fish/Fresh Fish/Sea Fish";
import DriedFish from "./product-field/Grocery/Meat & Fish/Fresh Fish/Dried Fish";
import FrozenFish from "./product-field/Grocery/Meat & Fish/Fresh Fish/Frozen Fish";
import ReadyToCookFish from "./product-field/Grocery/Meat & Fish/Fresh Fish/Ready-to-Cook Fish";
import FreshMeat from "./product-field/Grocery/Meat & Fish/Fresh Meat";
import FrozenMeat from "./product-field/Grocery/Meat & Fish/Fresh Meat/Frozen Meat";
import CookReadyMeat from "./product-field/Grocery/Meat & Fish/Fresh Meat/Cook-Ready Meat";
import Fruits from "./product-field/Grocery/Fruits and Vagetable/FreshFruits";
import Vegetables from "./product-field/Grocery/Fruits and Vagetable/FreshVegetables";
import FreshFruits from "./product-field/Grocery/Fruits and Vagetable/FreshFruits";
import FreshVegetables from "./product-field/Grocery/Fruits and Vagetable/FreshVegetables";

// Grocery - Snacks & Packaged
import Chips from "./product-field/Grocery/Snacks/Chips";
import Noodles from "./product-field/Grocery/Snacks/Noodles";
import CandyChocolate from "./product-field/Grocery/Snacks/CandyChocolate";
import DriedFruitsNuts from "./product-field/Grocery/Snacks/DriedFruitsNuts";
import ConfectioneryCandyChocolate from "./product-field/Grocery/Confectionneries/Candy and choclate";
import ConfectioneryDriedFruitsNutsSeeds from "./product-field/Grocery/Confectionneries/DriedFruites-Nuts-Seeds";
import Honey from "./product-field/Grocery/Canned & Packaged/Honey";
import Jam from "./product-field/Grocery/Canned & Packaged/Jam";
import Pickles from "./product-field/Grocery/Canned & Packaged/Pickles";
import Sauces from "./product-field/Grocery/Canned & Packaged/Sauces";
import ParathaRoti from "./product-field/Grocery/Frozen Canned/ParathaRoti";
import FrozenSnacks from "./product-field/Grocery/Frozen Canned/FrozenSnacks";
import FrozenFishMeat from "./product-field/Grocery/Frozen Canned/FrozenFishMeat";
import FrozenFruitsVegetables from "./product-field/Grocery/Frozen Canned/FrozenFruitsVegetables";
import MushroomCan from "./product-field/Grocery/Frozen Canned/MushroomCan";
import VegetableCan from "./product-field/Grocery/Frozen Canned/VegetableCan";
import FishCan from "./product-field/Grocery/Frozen Canned/FishCan";
import CannedFruitsSweets from "./product-field/Grocery/Frozen Canned/CannedFruitsSweets";

// Grocery - Household, Pet Care & General
import Cleaning from "./product-field/Grocery/Londry and household/Cleaning";
import Dishwashing from "./product-field/Grocery/Londry and household/Dishwashing";
import WashingPowder from "./product-field/Grocery/Londry and household/WashingPowder";
import WashingLiquid from "./product-field/Grocery/Londry and household/WashingLiquid";
import ToiletCleaners from "./product-field/Grocery/Londry and household/ToiletCleaners";
import FloorCleaners from "./product-field/Grocery/Londry and household/FloorCleaners";
import AirFresheners from "./product-field/Grocery/Londry and household/AirFresheners";
import GlassCleaners from "./product-field/Grocery/Londry and household/GlassCleaners";
import WoodCleaners from "./product-field/Grocery/Londry and household/WoodCleaners";
import PestControl from "./product-field/Grocery/Londry and household/PestControl";
import CleaningAccessories from "./product-field/Grocery/Londry and household/CleaningAccessories";
import PapersTissues from "./product-field/Grocery/Londry and household/PapersTissues";
import TrashBinBasket from "./product-field/Grocery/Londry and household/TrashBinBasket";
import TrashBagDisposables from "./product-field/Grocery/Londry and household/TrashBagDisposables";
import ShoeCare from "./product-field/Grocery/Londry and household/ShoeCare";
import PetFood from "./product-field/Grocery/Pet care/PetFood";
import BirdOtherPetFood from "./product-field/Grocery/Pet care/BirdOtherPetFood";
import CatFood from "./product-field/Grocery/Pet care/CatFood";
import DogFood from "./product-field/Grocery/Pet care/DogFood";
import PetAccessories from "./product-field/Grocery/Pet care/PetAccessories";
import PetHealthCare from "./product-field/Grocery/Pet care/PetHealthCare";
import RabbitFood from "./product-field/Grocery/Pet care/RabbitFood";

import BiryaniPulao from "./product-field/Grocery/Homemade and Resturent/BiryaniPulao";
import Burgers from "./product-field/Grocery/Homemade and Resturent/Burgers";
import Pizzas from "./product-field/Grocery/Homemade and Resturent/Pizzas";
import Pasta from "./product-field/Grocery/Homemade and Resturent/Pasta";
import Sandwiches from "./product-field/Grocery/Homemade and Resturent/Sandwiches";
import SoupsStews from "./product-field/Grocery/Homemade and Resturent/SoupsStews";
import FriedFoods from "./product-field/Grocery/Homemade and Resturent/FriedFoods";
import RoastChickenBeef from "./product-field/Grocery/Homemade and Resturent/RoastChickenBeef";
import GroceryGeneral from "./product-field/Grocery/Homemade and Resturent/GroceryGeneral";

// Grocery - Breakfast
import BreakfastBread from "./product-field/Grocery/BreakFast/Bread";
import Cereals from "./product-field/Grocery/BreakFast/cereals";
import BreakfastHoney from "./product-field/Grocery/BreakFast/Honey";
import Granola from "./product-field/Grocery/BreakFast/Granala";
import BreakfastSpreads from "./product-field/Grocery/BreakFast/Dips-Sppeads-Suuces";
import JamJelly from "./product-field/Grocery/BreakFast/Jam-jelly";
import LocalBreakfast from "./product-field/Grocery/BreakFast/LocalBreakfast";
import OatmealGrits from "./product-field/Grocery/BreakFast/Oatmeats and grits";

const supabase = createClient();

export type Category = {
  id: string;
  name: string;
  slug: string;
  type: string | null;
  fieldsConfig: unknown;
  parentId: string | null;
  image?: string | null;
  icon?: string | null;
};

type ProductSpecificComponent = ComponentType<any>;

const PRODUCT_COMPONENTS: Record<string, ProductSpecificComponent> = {
  // Bakery & Biscuits
  biscuits: ToastBakeryBiscuits,
  biscuit: ToastBakeryBiscuits,
  biscute: ToastBakeryBiscuits,
  cookies: ToastBakeryBiscuits,
  cookie: ToastBakeryBiscuits,
  bread: Bread,
  bun: CakeSweetsPies,
  cake: CakeSweetsPies,
  cakes: CakeSweetsPies,
  pastry: CakeSweetsPies,
  pie: CakeSweetsPies,
  pies: CakeSweetsPies,
  toast: ToastBakeryBiscuits,
  sweets: CakeSweetsPies,
  sweet: CakeSweetsPies,
  "cakes-and-sweets-pies": CakeSweetsPies,
  "toast-and-bakery-biscuits": ToastBakeryBiscuits,

  // Beverages
  tea: TeaCoffee,
  coffee: TeaCoffee,
  "tea-and-coffee": TeaCoffee,
  juice: Juice,
  "mineral-drinks": MineralDrinks,
  "mineral-water": MineralDrinks,
  water: MineralDrinks,
  "soft-drinks": SoftDrinks,
  beverage: SoftDrinks,
  beverages: SoftDrinks,
  drinks: SoftDrinks,
  "energy-drinks": EnergyDrinks,
  "sports-drinks": SportsDrinks,
  "syrups-and-powder-drinks": SyrupsPowderDrinks,

  // Cooking & Essentials
  rice: Rice,
  dal: LentilsChola,
  daal: LentilsChola,
  flour: AttaFlours,
  atta: AttaFlours,
  maida: AttaFlours,
  suji: SemaiSuji,
  oil: CookingOil,
  "soybean-oil": CookingOil,
  "mustard-oil": CookingOil,
  "olive-oil": CookingOil,
  ghee: CookingOil,
  salt: Salt,
  chili: Chili,
  turmeric: Turmeric,
  coriander: Coriander,
  cumin: Cumin,
  "garam-masala": GaramMasala,
  spices: GaramMasala,
  spice: GaramMasala,
  masala: GaramMasala,

  // Dairy & Eggs
  milk: Milk,
  dairy: Milk,
  eggs: Eggs,
  egg: Eggs,

  // Meat & Fish
  beef: FreshMeat,
  chicken: CookReadyMeat,
  mutton: FreshMeat,
  meat: FreshMeat,
  fish: FreshFish,

  // Produce
  fruits: Fruits,
  fruit: Fruits,
  "fresh-fruits": FreshFruits,
  vegetables: Vegetables,
  vegetable: Vegetables,
  "fresh-vegetables": FreshVegetables,

  // Snacks & Packaged
  chips: Chips,
  crisps: Chips,
  "candy-and-chocolate": CandyChocolate,
  chocolate: CandyChocolate,
  candy: CandyChocolate,
  toffee: CandyChocolate,
  "dried-fruits-nuts": DriedFruitsNuts,
  "dried-fruits-and-nuts": DriedFruitsNuts,
  nuts: DriedFruitsNuts,
  noodles: Noodles,
  noodle: Noodles,
  pasta: Noodles,
  macaroni: Noodles,
  honey: Honey,
  jam: Jam,
  pickles: Pickles,
  pickle: Pickles,
  sauces: Sauces,
  sauce: Sauces,
  ketchup: Sauces,
  "paratha-and-roti": ParathaRoti,
  "frozen-snacks": FrozenSnacks,
  "frozen-fish-and-meat": FrozenFishMeat,
  "frozen-fruits-and-vegetables": FrozenFruitsVegetables,
  "mushroom-can": MushroomCan,
  "vegetable-can": VegetableCan,
  "fish-can": FishCan,
  "canned-fruits-and-sweets": CannedFruitsSweets,

  // Household & Pet
  cleaning: Cleaning,
  "cleaning-and-detergents": Cleaning,
  "cleaning-supplies": Cleaning,
  detergent: Cleaning,
  household: Cleaning,
  dishwashing: Dishwashing,
  "washing-powder": WashingPowder,
  "washing-liquid": WashingLiquid,
  "toilet-cleaners": ToiletCleaners,
  "floor-cleaners": FloorCleaners,
  "air-fresheners": AirFresheners,
  "glass-cleaners": GlassCleaners,
  "wood-cleaners": WoodCleaners,
  "pest-control": PestControl,
  "cleaning-accessories": CleaningAccessories,
  "papers-and-tissues": PapersTissues,
  "trash-bin-and-basket": TrashBinBasket,
  "trash-bag-and-disposables": TrashBagDisposables,
  "shoe-care": ShoeCare,
  "pet-food": PetFood,
  "pet-care": PetFood,
  pet: PetFood,
  "bird-and-other-pet-food": BirdOtherPetFood,
  "cat-food": CatFood,
  "dog-food": DogFood,
  "pet-accessories": PetAccessories,
  "pet-halth-care": PetHealthCare,
  "rabbit-food": RabbitFood,
  "biryani-and-pulao": BiryaniPulao,
  burgers: Burgers,
  pizzas: Pizzas,
  sandwiches: Sandwiches,
  "soups-and-stews": SoupsStews,
  "fried-foods": FriedFoods,
  "roast-chicken-and-roast-beef": RoastChickenBeef,

  // General Grocery Fallback
  grocery: GroceryGeneral,
  food: GroceryGeneral,
};

const DAIRY_EGG_COMPONENTS: Record<string, ProductSpecificComponent> = {
  milk: Milk,
  ghee: DairyGhee,
  "butter-and-sour-cream": ButterSourCream,
  cheese: Cheese,
  "condensed-milk-and-cream": CondensedMilkCream,
  "uht-and-liquid-milk-and-milk-powder": UHTLiquidMilkPowder,
  "yogurt-curds-and-sweets": YogurtCurdsSweets,
  laban: Laban,
  "lablacchi-or-lassi": Lassi,
  lassi: Lassi,
  borhani: Borhani,
  "ice-cream": IceCream,
  matha: Matha,
  "chicken-eggs": Eggs,
  "duck-eggs": DuckEggs,
  "quail-eggs": QuailEggs,
};

const COOKING_ESSENTIAL_COMPONENTS: Record<string, ProductSpecificComponent> = {
  rice: Rice,
  dal: LentilsChola,
  daal: LentilsChola,
  "lentils-and-chola": LentilsChola,
  "atta-and-flours": AttaFlours,
  flour: AttaFlours,
  atta: AttaFlours,
  maida: AttaFlours,
  "salt-and-sugar": SaltSugar,
  salt: Salt,
  sugar: SaltSugar,
  oil: CookingOil,
  "soybean-oil": CookingOil,
  "mustard-oil": CookingOil,
  "olive-oil": CookingOil,
  "sunflower-oil": CookingOil,
  ghee: CookingOil,
  "shemai-and-suji": SemaiSuji,
  shemai: SemaiSuji,
  semai: SemaiSuji,
  suji: SemaiSuji,
  "ready-mix": ReadyMix,
  spices: CookingSpices,
  spice: CookingSpices,
  chili: Chili,
  turmeric: Turmeric,
  coriander: Coriander,
  cumin: Cumin,
  "garam-masala": GaramMasala,
  "colors-and-flavours": ColorsFlavours,
  "baking-ingredients": BakingIngredients,
  oats: Oats,
  fruits: Fruits,
  "leafy-greens": LeafyGreens,
  vegetables: Vegetables,
};

const FISH_MEAT_COMPONENTS: Record<string, ProductSpecificComponent> = {
  "fresh-fish": FreshFish,
  "water-fish": WaterFish,
  "sea-fish": SeaFish,
  "dried-fish": DriedFish,
  "frozen-fish": FrozenFish,
  "ready-to-cook-fish": ReadyToCookFish,
  "fresh-meat": FreshMeat,
  "frozen-meat": FrozenMeat,
  "cook-ready-meat": CookReadyMeat,
};

const CONFECTIONERY_COMPONENTS: Record<string, ProductSpecificComponent> = {
  "candy-and-chocolate": ConfectioneryCandyChocolate,
  "dried-fruits-nuts-and-seeds": ConfectioneryDriedFruitsNutsSeeds,
};

function normalizeCategoryName(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function findComponentForCategory(
  category: Category | undefined,
  categories: Category[],
): ProductSpecificComponent | null {
  if (!category?.name) return null;

  const key = normalizeCategoryName(category.name);
  const rawLower = category.name.toLowerCase();

  const parentNames: string[] = [];
  let parentId = category.parentId;
  while (parentId) {
    const parent = categories.find((item) => item.id === parentId);
    if (!parent) break;
    parentNames.push(parent.name);
    parentId = parent.parentId;
  }

  // Home & Living
  const isHomeLivingCategory =
    key === "home-and-living" ||
    key === "home-living" ||
    rawLower.includes("home & living") ||
    rawLower.includes("home and living") ||
    parentNames.some((name) => {
      const pKey = normalizeCategoryName(name);
      return (
        pKey === "home-and-living" ||
        pKey === "home-living" ||
        name.toLowerCase().includes("home & living") ||
        name.toLowerCase().includes("home and living")
      );
    });
  if (isHomeLivingCategory) {
    return HomeLivingCategoryField;
  }

  // Books & Stationery
  const isBookOrStationeryCategory =
    key === "books-and-stationery" ||
    key === "books-stationery" ||
    key === "books" ||
    key === "stationery" ||
    rawLower.includes("book") ||
    rawLower.includes("stationery") ||
    rawLower.includes("বই") ||
    rawLower.includes("স্টেশনারি") ||
    parentNames.some((name) => {
      const pKey = normalizeCategoryName(name);
      return (
        pKey === "books-and-stationery" ||
        pKey === "books-stationery" ||
        pKey === "books" ||
        pKey === "stationery" ||
        name.toLowerCase().includes("book") ||
        name.toLowerCase().includes("stationery") ||
        name.toLowerCase().includes("বই") ||
        name.toLowerCase().includes("স্টেশনারি")
      );
    });
  if (isBookOrStationeryCategory) {
    return BooksStationeryDispatcher;
  }

  // Health & Beauty (Medicine, Healthcare, Beauty, Skincare)
  const isHealthBeautyCategory =
    key === "health-and-beauty" ||
    key === "health-beauty" ||
    key === "beauty" ||
    key === "otc-medicine" ||
    key === "prescription-medicine" ||
    key === "healthcare-products" ||
    key === "diabetes-care" ||
    key === "dental-care" ||
    key === "herbal-and-ayurvedic" ||
    key === "devices-and-equipment" ||
    key === "sexual-wellness" ||
    key === "women-s-care" ||
    key === "womens-care" ||
    key === "men-s-care" ||
    key === "mens-care" ||
    key === "kid-s-care" ||
    key === "kids-care" ||
    rawLower.includes("health") ||
    rawLower.includes("beauty") ||
    rawLower.includes("medicine") ||
    rawLower.includes("skincare") ||
    rawLower.includes("cosmetic") ||
    rawLower.includes("ওষুধ") ||
    rawLower.includes("ঔষধ") ||
    rawLower.includes("রূপচর্চা") ||
    rawLower.includes("ফার্মেসি") ||
    parentNames.some((name) => {
      const pKey = normalizeCategoryName(name);
      return (
        pKey === "health-and-beauty" ||
        pKey === "health-beauty" ||
        pKey === "beauty" ||
        name.toLowerCase().includes("health") ||
        name.toLowerCase().includes("beauty") ||
        name.toLowerCase().includes("medicine") ||
        name.toLowerCase().includes("ওষুধ") ||
        name.toLowerCase().includes("রূপচর্চা")
      );
    });
  if (isHealthBeautyCategory) {
    return HealthBeautyDispatcher;
  }

  // Electronics & Electricals (Gadgets, Computers, Appliances, Wiring, Fans, AC, Lights, etc.)
  const isElectronicsCategory =
    key === "electronics" ||
    key === "electrical" ||
    key === "electronics-and-electricals" ||
    key === "electronics-electricals" ||
    key === "electronics-electrical" ||
    key === "consumer-electronics" ||
    key === "gadgets" ||
    key === "electrical-appliances" ||
    key === "home-appliances" ||
    key === "mobile-and-tablets" ||
    key === "computers-and-accessories" ||
    rawLower.includes("electronic") ||
    rawLower.includes("electrical") ||
    rawLower.includes("gadget") ||
    rawLower.includes("ইলেকট্রনিক্স") ||
    rawLower.includes("ইলেকট্রিক্যাল") ||
    rawLower.includes("গ্যাজেট") ||
    rawLower.includes("অ্যাপ্লায়েন্স") ||
    rawLower.includes("মোবাইল") ||
    rawLower.includes("ল্যাপটপ") ||
    rawLower.includes("কম্পিউটার") ||
    parentNames.some((name) => {
      const pKey = normalizeCategoryName(name);
      return (
        pKey === "electronics" ||
        pKey === "electrical" ||
        pKey === "electronics-and-electricals" ||
        pKey === "consumer-electronics" ||
        pKey === "gadgets" ||
        name.toLowerCase().includes("electronic") ||
        name.toLowerCase().includes("electrical") ||
        name.toLowerCase().includes("gadget") ||
        name.toLowerCase().includes("ইলেকট্রনিক্স") ||
        name.toLowerCase().includes("ইলেকট্রিক্যাল")
      );
    });
  if (isElectronicsCategory) {
    return ElectronicsDispatcher;
  }

  // Sports & Fitness Accessories (Cricket, Football, Gym, Workout, Yoga, etc.)
  const isSportsFitnessCategory =
    key === "sports" ||
    key === "fitness" ||
    key === "sports-and-fitness" ||
    key === "sports-fitness" ||
    key === "sports-accessories" ||
    key === "fitness-accessories" ||
    key === "sports-fitness-accessories" ||
    key === "sports-and-fitness-accessories" ||
    rawLower.includes("sport") ||
    rawLower.includes("fitness") ||
    rawLower.includes("gym") ||
    rawLower.includes("খেলা") ||
    rawLower.includes("ফিটনেস") ||
    rawLower.includes("জিম") ||
    parentNames.some((name) => {
      const pKey = normalizeCategoryName(name);
      return (
        pKey === "sports-and-fitness-accessories" ||
        pKey === "sports-fitness-accessories" ||
        pKey === "sports-fitness" ||
        pKey === "sports" ||
        pKey === "fitness" ||
        name.toLowerCase().includes("sport") ||
        name.toLowerCase().includes("fitness") ||
        name.toLowerCase().includes("gym") ||
        name.toLowerCase().includes("খেলা") ||
        name.toLowerCase().includes("ফিটনেস")
      );
    });
  if (
    isSportsFitnessCategory &&
    key !== "sports-drinks" &&
    !rawLower.includes("drinks") &&
    !rawLower.includes("পানীয়")
  ) {
    return SportsFitnessDispatcher;
  }

  // Toys & Games (Unified All-in-One Category Dispatcher)
  const isToysCategory =
    key === "toys-and-games" ||
    key === "toys-games" ||
    key === "toys-games-206xi" ||
    key === "toys" ||
    key === "kids-toys" ||
    key.includes("toy") ||
    rawLower.includes("toy") ||
    rawLower.includes("খেলনা") ||
    rawLower.includes("পুতুল") ||
    rawLower.includes("পাজল") ||
    parentNames.some((name) => {
      const pKey = normalizeCategoryName(name);
      return (
        pKey === "toys-and-games" ||
        pKey === "toys-games" ||
        pKey.includes("toy") ||
        name.toLowerCase().includes("toy") ||
        name.toLowerCase().includes("খেলনা")
      );
    });
  if (isToysCategory) {
    return ToysDispatcher;
  }

  // Gifts & Crafts (Unified All-in-One Category Dispatcher)
  const isGiftsCraftsCategory =
    key === "gifts-and-crafts" ||
    key === "gifts-crafts" ||
    key === "gifts-crafts-d1y5y" ||
    key === "gift-items" ||
    key.includes("gift") ||
    key.includes("craft") ||
    rawLower.includes("gift") ||
    rawLower.includes("craft") ||
    rawLower.includes("উপহার") ||
    rawLower.includes("হস্তশিল্প") ||
    parentNames.some((name) => {
      const pKey = normalizeCategoryName(name);
      return (
        pKey === "gifts-and-crafts" ||
        pKey === "gifts-crafts" ||
        pKey.includes("gift") ||
        pKey.includes("craft") ||
        name.toLowerCase().includes("gift") ||
        name.toLowerCase().includes("craft") ||
        name.toLowerCase().includes("উপহার") ||
        name.toLowerCase().includes("হস্তশিল্প")
      );
    });
  if (isGiftsCraftsCategory) {
    return GiftsCraftsDispatcher;
  }

  // Automotive — Cars & Motorcycles (Unified All-in-One Category Dispatcher)
  const isAutomotiveCategory =
    key === "automotive-cars-motorcycles" ||
    key === "automotive-cars-motorcycles-w8hnl" ||
    key === "automotive" ||
    key.includes("automotive") ||
    key.includes("motorcycle") ||
    rawLower.includes("automotive") ||
    rawLower.includes("গাড়ি") ||
    rawLower.includes("মোটরসাইকেল") ||
    parentNames.some((name) => {
      const pKey = normalizeCategoryName(name);
      return (
        pKey === "automotive-cars-motorcycles" ||
        pKey === "automotive-cars-motorcycles-w8hnl" ||
        pKey === "automotive" ||
        pKey.includes("automotive") ||
        pKey.includes("motorcycle") ||
        name.toLowerCase().includes("automotive") ||
        name.toLowerCase().includes("গাড়ি") ||
        name.toLowerCase().includes("মোটরসাইকেল")
      );
    });
  if (isAutomotiveCategory) {
    return AutomotiveDispatcher;
  }

  // Industrial, Commercial Equipment & Machinery
  const isIndustrialCategory =
    key.includes("industrial") ||
    key.includes("machinery") ||
    key.includes("commercial-equipment") ||
    rawLower.includes("industrial") ||
    rawLower.includes("machinery") ||
    rawLower.includes("equipment & machinery") ||
    rawLower.includes("যন্ত্রপাতি") ||
    rawLower.includes("ইন্ডাস্ট্রিয়াল") ||
    parentNames.some((name) => {
      const pKey = normalizeCategoryName(name);
      return (
        pKey.includes("industrial") ||
        pKey.includes("machinery") ||
        pKey.includes("commercial-equipment") ||
        name.toLowerCase().includes("industrial") ||
        name.toLowerCase().includes("machinery") ||
        name.toLowerCase().includes("যন্ত্রপাতি") ||
        name.toLowerCase().includes("ইন্ডাস্ট্রিয়াল")
      );
    });
  if (isIndustrialCategory) {
    return IndustrialMachineryDispatcher;
  }

  // Software & Services
  const isSoftwareServicesCategory =
    key.includes("software") ||
    key.includes("service") ||
    rawLower.includes("software") ||
    rawLower.includes("service") ||
    rawLower.includes("সফটওয়্যার") ||
    rawLower.includes("সার্ভিস") ||
    rawLower.includes("antivirus") ||
    rawLower.includes("programming") ||
    rawLower.includes("website") ||
    parentNames.some((name) => {
      const pKey = normalizeCategoryName(name);
      return (
        pKey.includes("software") ||
        pKey.includes("service") ||
        name.toLowerCase().includes("software") ||
        name.toLowerCase().includes("service") ||
        name.toLowerCase().includes("সফটওয়্যার") ||
        name.toLowerCase().includes("সার্ভিস")
      );
    });
  if (isSoftwareServicesCategory) {
    return SoftwareServicesDispatcher;
  }

  // Fashion
  const isFashionCategory =
    key === "fashion" ||
    rawLower.includes("fashion") ||
    parentNames.some((name) => {
      const pKey = normalizeCategoryName(name);
      return pKey === "fashion" || name.toLowerCase().includes("fashion");
    });
  if (isFashionCategory) {
    const fashionComponent = getFashionFieldComponent(category.name, parentNames);
    if (fashionComponent) return fashionComponent;
  }

  // Grocery & Food (Unified All-in-One Category Dispatcher)
  const isGroceryCategory =
    key === "grocery" ||
    key === "groceries" ||
    key === "food" ||
    key === "cooking-and-essential" ||
    key === "cooking-essential" ||
    key === "cooking-essentials" ||
    key === "beverages" ||
    key === "beverage" ||
    key === "drinks" ||
    key === "bakery" ||
    key === "bakery-and-biscuits" ||
    key === "bakery-biscuits" ||
    key === "snacks" ||
    key === "dairy-and-eggs" ||
    key === "dairy-eggs" ||
    key === "dairy" ||
    key === "eggs" ||
    key === "fish-and-meat" ||
    key === "meat-and-fish" ||
    key === "meat" ||
    key === "fish" ||
    key === "fruits-and-vegetables" ||
    key === "fruits-vegetables" ||
    key === "frozen-and-canned" ||
    key === "frozen-canned" ||
    key === "canned-and-packaged" ||
    key === "canned-packaged" ||
    key === "spices-and-salt" ||
    key === "spices-salt" ||
    key === "confectioneries" ||
    key === "confectionery" ||
    key === "breakfast" ||
    key === "pet-care" ||
    key === "londry-and-household" ||
    key === "laundry-and-household" ||
    key === "household" ||
    key === "cleaning" ||
    key === "homemade-and-resturent" ||
    key === "organic" ||
    key === "organice" ||
    rawLower.includes("grocer") ||
    rawLower.includes("মুদি") ||
    rawLower.includes("খাবার") ||
    rawLower.includes("খাদ্য") ||
    rawLower.includes("চাল") ||
    rawLower.includes("ডাল") ||
    rawLower.includes("তেল") ||
    rawLower.includes("মসলা") ||
    rawLower.includes("আটা") ||
    rawLower.includes("ময়দা") ||
    rawLower.includes("সুজি") ||
    rawLower.includes("লবণ") ||
    rawLower.includes("চিনি") ||
    rawLower.includes("বিস্কুট") ||
    rawLower.includes("বেকারি") ||
    rawLower.includes("স্ন্যাকস") ||
    rawLower.includes("পানীয়") ||
    rawLower.includes("ডেইরি") ||
    rawLower.includes("দুধ") ||
    parentNames.some((name) => {
      const pKey = normalizeCategoryName(name);
      return (
        pKey === "grocery" ||
        pKey === "food" ||
        pKey.includes("grocer") ||
        name.toLowerCase().includes("grocer") ||
        name.toLowerCase().includes("মুদি") ||
        name.toLowerCase().includes("food") ||
        name.toLowerCase().includes("beverage") ||
        name.toLowerCase().includes("cooking") ||
        name.toLowerCase().includes("bakery") ||
        name.toLowerCase().includes("dairy")
      );
    });

  if (
    isGroceryCategory &&
    key !== "sports-drinks" &&
    !rawLower.includes("sport")
  ) {
    return GroceryDispatcher;
  }

  const isDairyEggsCategory =
    key === "dairy-and-eggs" ||
    parentNames.some(
      (name) => normalizeCategoryName(name) === "dairy-and-eggs",
    );
  if (isDairyEggsCategory) {
    if (key === "dairy-and-eggs" || key === "dairy" || key === "eggs")
      return null;

    for (const name of [key, ...parentNames.map(normalizeCategoryName)]) {
      if (name === "dairy-and-eggs") break;

      const component = DAIRY_EGG_COMPONENTS[name];
      if (component) return component;
    }

    return null;
  }

  const isFishMeatCategory =
    key === "fish-and-meat" ||
    key === "meat-and-fish" ||
    parentNames.some((name) => {
      const parentKey = normalizeCategoryName(name);
      return parentKey === "fish-and-meat" || parentKey === "meat-and-fish";
    });
  if (isFishMeatCategory) {
    if (key === "fish-and-meat" || key === "meat-and-fish") return null;

    for (const name of [key, ...parentNames.map(normalizeCategoryName)]) {
      if (name === "fish-and-meat" || name === "meat-and-fish") break;

      const component = FISH_MEAT_COMPONENTS[name];
      if (component) return component;
    }

    return null;
  }

  const isConfectioneriesCategory =
    key === "confectioneries" ||
    parentNames.some(
      (name) => normalizeCategoryName(name) === "confectioneries",
    );
  if (isConfectioneriesCategory) {
    if (key === "confectioneries") return null;

    for (const name of [key, ...parentNames.map(normalizeCategoryName)]) {
      if (name === "confectioneries") break;

      const component = CONFECTIONERY_COMPONENTS[name];
      if (component) return component;
    }

    return null;
  }

  const isCookingEssentialsCategory =
    key === "cooking-essentials" ||
    key === "cooking-and-essentials" ||
    parentNames.some((name) => {
      const parentKey = normalizeCategoryName(name);
      return (
        parentKey === "cooking-essentials" ||
        parentKey === "cooking-and-essentials"
      );
    });
  if (isCookingEssentialsCategory) {
    if (key === "cooking-essentials" || key === "cooking-and-essentials")
      return null;

    for (const name of [key, ...parentNames.map(normalizeCategoryName)]) {
      if (name === "cooking-essentials" || name === "cooking-and-essentials")
        break;

      const component = COOKING_ESSENTIAL_COMPONENTS[name];
      if (component) return component;
    }

    return null;
  }

  const isCannedFrozenCategory =
    key === "canned-and-frozen" ||
    parentNames.some(
      (name) => normalizeCategoryName(name) === "canned-and-frozen",
    );
  if (isCannedFrozenCategory) {
    if (key === "canned-and-frozen") return null;

    for (const name of [key, ...parentNames.map(normalizeCategoryName)]) {
      if (name === "canned-and-frozen") break;

      const component = PRODUCT_COMPONENTS[name];
      if (component) return component;
    }

    return null;
  }

  const isLaundryHouseholdCategory =
    key === "laundry-and-household" ||
    parentNames.some(
      (name) => normalizeCategoryName(name) === "laundry-and-household",
    );
  if (isLaundryHouseholdCategory) {
    if (key === "laundry-and-household") return null;

    for (const name of [key, ...parentNames.map(normalizeCategoryName)]) {
      if (name === "laundry-and-household") break;

      const component = PRODUCT_COMPONENTS[name];
      if (component) return component;
    }

    return null;
  }

  const isPetCareCategory = parentNames.some(
    (name) => normalizeCategoryName(name) === "pet-care",
  );
  if (isPetCareCategory) {
    for (const name of [key, ...parentNames.map(normalizeCategoryName)]) {
      if (name === "pet-care") break;

      const component = PRODUCT_COMPONENTS[name];
      if (component) return component;
    }

    return null;
  }

  const isHomemadeRestaurantCategory =
    key === "homemade-and-restaurant" ||
    parentNames.some(
      (name) => normalizeCategoryName(name) === "homemade-and-restaurant",
    );
  if (isHomemadeRestaurantCategory) {
    if (key === "homemade-and-restaurant") return null;
    if (key === "pasta") return Pasta;

    for (const name of [key, ...parentNames.map(normalizeCategoryName)]) {
      if (name === "homemade-and-restaurant") break;

      const component = PRODUCT_COMPONENTS[name];
      if (component) return component;
    }

    return null;
  }

  const isBakeryCategory = parentNames.some(
    (name) => normalizeCategoryName(name) === "bakery",
  );
  if (isBakeryCategory) {
    if (key === "bread") return Bread;
    if (key === "cakes-and-sweets-pies") return CakeSweetsPies;
    if (key === "toast-and-bakery-biscuits") return ToastBakeryBiscuits;
    return null;
  }

  const isBeverageCategory = parentNames.some(
    (name) => normalizeCategoryName(name) === "beverages",
  );
  if (isBeverageCategory) {
    for (const name of [key, ...parentNames.map(normalizeCategoryName)]) {
      if (name === "beverages") break;

      const component = PRODUCT_COMPONENTS[name];
      if (component) return component;
    }

    return null;
  }

  const isSnacksCategory = parentNames.some(
    (name) => normalizeCategoryName(name) === "snacks-and-confectioneries",
  );
  if (isSnacksCategory) {
    for (const name of [key, ...parentNames.map(normalizeCategoryName)]) {
      if (name === "snacks-and-confectioneries") break;

      const component = PRODUCT_COMPONENTS[name];
      if (component) return component;
    }

    return null;
  }

  const isBreakfastCategory = parentNames.some(
    (name) => normalizeCategoryName(name) === "breakfast",
  );
  if (isBreakfastCategory) {
    if (key.includes("cereal")) return Cereals;
    if (key.includes("granola") || key.includes("granala")) return Granola;
    if (
      key.includes("oatmeal") ||
      key.includes("oatmeat") ||
      key.includes("grit") ||
      key === "oats"
    )
      return OatmealGrits;
    if (key.includes("jam") || key.includes("jelly")) return JamJelly;
    if (key.includes("honey") || rawLower.includes("মধু"))
      return BreakfastHoney;
    if (key.includes("spread") || key.includes("dip") || key.includes("sauce"))
      return BreakfastSpreads;
    if (key.includes("local-breakfast")) return LocalBreakfast;
    if (key.includes("bread") || key.includes("ruti") || key.includes("roti"))
      return BreakfastBread;
  }

  // 1. Direct match in registry
  if (PRODUCT_COMPONENTS[key]) {
    return PRODUCT_COMPONENTS[key];
  }

  const fashionComponent = getFashionFieldComponent(category.name, parentNames);
  if (fashionComponent) return fashionComponent;

  // Helper matcher for words/tokens separated by '-'
  const hasWord = (word: string) =>
    new RegExp(`(?:^|-)${word}(?:-|$)`, "i").test(key);

  // 2. Household, Cleaning & Pet Care
  if (
    hasWord("clean") ||
    hasWord("cleaner") ||
    hasWord("cleaning") ||
    hasWord("detergent") ||
    hasWord("wash") ||
    hasWord("washing") ||
    hasWord("harpic") ||
    hasWord("wheel") ||
    hasWord("surf") ||
    hasWord("toilet") ||
    hasWord("tissue") ||
    hasWord("dishwashing")
  ) {
    return Cleaning;
  }

  if (
    hasWord("pet") ||
    hasWord("cat") ||
    hasWord("dog") ||
    key.includes("pet-food") ||
    key.includes("cat-food") ||
    key.includes("dog-food")
  ) {
    return PetFood;
  }

  // 3. Bakery
  if (
    key.includes("biscuit") ||
    key.includes("biscute") ||
    rawLower.includes("বিস্কুট") ||
    hasWord("cracker") ||
    hasWord("crackers")
  ) {
    return ToastBakeryBiscuits;
  }
  if (key.includes("cookie")) return ToastBakeryBiscuits;
  if (hasWord("toast")) return ToastBakeryBiscuits;
  if (hasWord("bread") || hasWord("ruti") || hasWord("roti")) return Bread;
  if (
    hasWord("bun") ||
    hasWord("cake") ||
    hasWord("cakes") ||
    hasWord("pastry") ||
    hasWord("pie") ||
    hasWord("pies") ||
    hasWord("sweet") ||
    hasWord("sweets") ||
    rawLower.includes("মিষ্টি")
  )
    return CakeSweetsPies;

  // 4. Beverages
  if (
    hasWord("tea") ||
    rawLower.includes("চা") ||
    key.includes("black-tea") ||
    key.includes("green-tea")
  )
    return TeaCoffee;
  if (hasWord("coffee")) return TeaCoffee;
  if (hasWord("juice")) return Juice;
  if (hasWord("water") || rawLower.includes("পানি")) return MineralDrinks;
  if (hasWord("energy") || key.includes("energy-drink")) return EnergyDrinks;
  if (
    hasWord("drink") ||
    hasWord("drinks") ||
    hasWord("beverage") ||
    hasWord("beverages") ||
    hasWord("soda")
  )
    return SoftDrinks;

  // 5. Cooking, Grains & Oil
  if (
    hasWord("rice") ||
    hasWord("chal") ||
    hasWord("chawl") ||
    rawLower.includes("চাল")
  )
    return Rice;
  if (
    hasWord("dal") ||
    hasWord("daal") ||
    hasWord("lentil") ||
    rawLower.includes("ডাল")
  )
    return LentilsChola;
  if (
    hasWord("atta") ||
    hasWord("flour") ||
    hasWord("maida") ||
    hasWord("suji") ||
    rawLower.includes("আটা") ||
    rawLower.includes("ময়দা")
  )
    return AttaFlours;
  if (hasWord("mustard") || key.includes("mustard-oil")) return CookingOil;
  if (hasWord("olive") || key.includes("olive-oil")) return CookingOil;
  if (
    hasWord("oil") ||
    hasWord("tel") ||
    rawLower.includes("তেল") ||
    key.includes("soybean-oil")
  )
    return CookingOil;
  if (hasWord("ghee") || rawLower.includes("ঘি")) return CookingOil;

  // 6. Spices & Salt
  if (hasWord("salt") || rawLower.includes("লবণ")) return Salt;
  if (hasWord("chili") || hasWord("chilli") || rawLower.includes("মরিচ"))
    return Chili;
  if (hasWord("turmeric") || rawLower.includes("হলুদ")) return Turmeric;
  if (hasWord("coriander") || rawLower.includes("ধনিয়া")) return Coriander;
  if (hasWord("cumin") || rawLower.includes("জিরা")) return Cumin;
  if (
    hasWord("masala") ||
    hasWord("spice") ||
    hasWord("spices") ||
    rawLower.includes("মসলা")
  )
    return GaramMasala;

  // 7. Dairy & Eggs
  if (hasWord("milk") || hasWord("dairy") || rawLower.includes("দুধ"))
    return Milk;
  if (
    hasWord("egg") ||
    hasWord("eggs") ||
    rawLower.includes("ডিম") ||
    key.includes("chicken-egg")
  )
    return Eggs;

  // 8. Meat & Fish
  if (hasWord("beef") || rawLower.includes("গরু")) return FreshMeat;
  if (hasWord("chicken") || rawLower.includes("মুরগি")) return CookReadyMeat;
  if (hasWord("mutton") || rawLower.includes("খাসি")) return FreshMeat;
  if (hasWord("fish") || rawLower.includes("মাছ")) return FreshFish;

  // 9. Fresh Produce
  if (hasWord("fruit") || hasWord("fruits") || rawLower.includes("ফল"))
    return Fruits;
  if (
    hasWord("vegetable") ||
    hasWord("vegetables") ||
    rawLower.includes("সবজি")
  )
    return Vegetables;

  // 10. Snacks & Packaged Food
  if (
    hasWord("chip") ||
    hasWord("chips") ||
    hasWord("crisp") ||
    hasWord("nacho")
  )
    return Chips;
  if (
    hasWord("noodle") ||
    hasWord("noodles") ||
    hasWord("pasta") ||
    hasWord("macaroni") ||
    hasWord("maggi") ||
    hasWord("ramen")
  )
    return Noodles;
  if (hasWord("honey") || rawLower.includes("মধু")) return Honey;
  if (hasWord("jam") || hasWord("jelly")) return Jam;
  if (hasWord("pickle") || hasWord("pickles") || rawLower.includes("আচার"))
    return Pickles;
  if (hasWord("sauce") || hasWord("sauces") || hasWord("ketchup"))
    return Sauces;

  // Ancestor / Parent Check
  let currentParentId = category.parentId;
  while (currentParentId) {
    const parent = categories.find((c) => c.id === currentParentId);
    if (!parent) break;
    const parentKey = normalizeCategoryName(parent.name);
    if (PRODUCT_COMPONENTS[parentKey]) {
      return PRODUCT_COMPONENTS[parentKey];
    }
    if (
      parentKey.includes("grocery") ||
      parentKey.includes("food") ||
      parentKey.includes("essential") ||
      parentKey.includes("bakery") ||
      parentKey.includes("snack")
    ) {
      return GroceryGeneral;
    }
    currentParentId = parent.parentId;
  }

  // 13. Default to General Grocery if name mentions grocery / food / snack / bakery
  if (
    key.includes("grocery") ||
    key.includes("food") ||
    key.includes("snack") ||
    key.includes("bakery")
  ) {
    return GroceryGeneral;
  }

  return null;
}

type CategoryTreeItemProps = {
  category: Category;
  categories: Category[];
  level: number;
  openCategoryIds: string[];
  selectedCategoryId?: string;
  onToggleCategory: (category: Category) => void;
  onSelectCategory: (category: Category) => void;
};

function CategoryTreeItem({
  category,
  categories,
  level,
  openCategoryIds,
  selectedCategoryId,
  onToggleCategory,
  onSelectCategory,
}: CategoryTreeItemProps) {
  const children = categories.filter((item) => item.parentId === category.id);

  const hasChildren = children.length > 0;
  const isOpen = openCategoryIds.includes(category.id);
  const isSelected = selectedCategoryId === category.id;

  return (
    <div>
      <div
        className={[
          "flex items-center rounded-lg transition",
          isSelected ? "bg-amber-50" : "hover:bg-slate-50",
        ].join(" ")}
        style={{
          paddingLeft: `${12 + level * 20}px`,
        }}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => onToggleCategory(category)}
            aria-label={`${isOpen ? "Collapse" : "Expand"} ${category.name}`}
            aria-expanded={isOpen}
            className="flex h-9 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 hover:text-slate-700"
          >
            {isOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
          </button>
        ) : (
          <span className="w-8 shrink-0" />
        )}

        <button
          type="button"
          onClick={() => onSelectCategory(category)}
          aria-pressed={isSelected}
          className={[
            "min-w-0 flex-1 truncate rounded-lg px-2 py-2.5 text-left transition",
            level === 0 ? "text-sm font-semibold" : "text-xs font-medium",
            isSelected
              ? "font-semibold text-amber-900"
              : level === 0
                ? "text-slate-700"
                : "text-slate-600",
          ].join(" ")}
        >
          {category.name}
        </button>
      </div>

      {hasChildren && isOpen && (
        <div>
          {children.map((child) => (
            <CategoryTreeItem
              key={child.id}
              category={child}
              categories={categories}
              level={level + 1}
              openCategoryIds={openCategoryIds}
              selectedCategoryId={selectedCategoryId}
              onToggleCategory={onToggleCategory}
              onSelectCategory={onSelectCategory}
            />
          ))}
        </div>
      )}
    </div>
  );
}

type ProductInformationProps = {
  form: ProductBasicInfo;
  isCategoryOpen: boolean;
  openCategoryIds: string[];
  onToggleCategory: () => void;
  onCategorySelect: (category: Category) => void;
  setOpenCategoryIds: Dispatch<SetStateAction<string[]>>;
  onTitleChange: (value: string) => void;
  onFieldChange: (field: keyof ProductBasicInfo, value: string) => void;
  productAttributes: Record<string, any>;
  setProductAttributes: Dispatch<SetStateAction<Record<string, any>>>;

  // Product Coupon
  couponEnabled: boolean;
  setCouponEnabled: Dispatch<SetStateAction<boolean>>;
  couponName: string;
  setCouponName: Dispatch<SetStateAction<string>>;
  couponDiscount: string;
  setCouponDiscount: Dispatch<SetStateAction<string>>;
};

export const WORLD_COUNTRIES = [
  "বাংলাদেশ (Bangladesh)",
  "চীন (China)",
  "ভারত (India)",
  "ভিয়েতনাম (Vietnam)",
  "মালয়েশিয়া (Malaysia)",
  "থাইল্যান্ড (Thailand)",
  "তুরস্ক (Turkey)",
  "ইন্দোনেশিয়া (Indonesia)",
  "পাকিস্তান (Pakistan)",
  "জাপান (Japan)",
  "দক্ষিণ কোরিয়া (South Korea)",
  "সংযুক্ত আরব আমিরাত (UAE)",
  "সৌদি আরব (Saudi Arabia)",
  "যুক্তরাষ্ট্র (USA)",
  "যুক্তরাজ্য (UK)",
  "জার্মানি (Germany)",
  "ইতালি (Italy)",
  "ফ্রান্স (France)",
  "স্পেন (Spain)",
  "পর্তুগাল (Portugal)",
  "ব্রাজিল (Brazil)",
  "মিশর (Egypt)",
  "অস্ট্রেলিয়া (Australia)",
  "কানাডা (Canada)",
  "সিঙ্গাপুর (Singapore)",
  "তাইওয়ান (Taiwan)",
  "শ্রীলঙ্কা (Sri Lanka)",
  "নেপাল (Nepal)",
  "রাশিয়া (Russia)",
  "ইরান (Iran)",
];

export default function ProductInformation({
  form,
  isCategoryOpen,
  openCategoryIds,
  onToggleCategory,
  onCategorySelect,
  setOpenCategoryIds,
  onTitleChange,
  onFieldChange,
  productAttributes,
  setProductAttributes,

  couponEnabled,
  setCouponEnabled,
  couponName,
  setCouponName,
  couponDiscount,
  setCouponDiscount,
}: ProductInformationProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);
  const [categoryError, setCategoryError] = useState("");
  const [isCustomCountry, setIsCustomCountry] = useState(false);

  const currentCountry =
    productAttributes?.countryOfOrigin || productAttributes?.origin || "";
  const isCustomCountryActive =
    isCustomCountry ||
    Boolean(currentCountry && !WORLD_COUNTRIES.includes(currentCountry));

  const handleCountrySelect = (val: string) => {
    if (val === "__custom__") {
      setIsCustomCountry(true);
      return;
    }
    setIsCustomCountry(false);
    setProductAttributes((prev) => ({
      ...prev,
      countryOfOrigin: val,
      origin: val,
    }));
  };

  const handleCustomCountryChange = (val: string) => {
    setProductAttributes((prev) => ({
      ...prev,
      countryOfOrigin: val,
      origin: val,
    }));
  };

  const currentBrand = String(
    productAttributes?.brand ||
      productAttributes?.brandMaker ||
      productAttributes?.brandName ||
      ""
  );

  const handleBrandChange = (val: string) => {
    setProductAttributes((prev) => ({
      ...prev,
      brand: val,
      brandMaker: val,
      brandName: val,
    }));
  };

  useEffect(() => {
    let mounted = true;

    async function fetchCategories() {
      try {
        setIsLoadingCategories(true);
        setCategoryError("");

        const {
          data: { session },
          error: sessionError,
        } = await appAuth.getAuthSession();

        if (sessionError) {
          throw sessionError;
        }

        if (!session?.access_token) {
          throw new Error("You are not logged in.");
        }

        const API_BASE_URL =
          process.env.NEXT_PUBLIC_API_URL;

        const response = await fetch(`${API_BASE_URL}/api/categories`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            "Content-Type": "application/json",
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data?.error || data?.message || "Failed to load categories.",
          );
        }

        const categoryList = Array.isArray(data?.data) ? data.data : [];

        if (mounted) {
          setCategories(categoryList);
        }
      } catch (error) {
        console.error("CATEGORY FETCH ERROR:", error);

        if (mounted) {
          setCategoryError(
            error instanceof Error
              ? error.message
              : "Failed to load categories.",
          );
        }
      } finally {
        if (mounted) {
          setIsLoadingCategories(false);
        }
      }
    }

    fetchCategories();

    return () => {
      mounted = false;
    };
  }, []);

  const rootCategories = useMemo(() => {
    return categories
      .filter((category) => !category.parentId)
      .sort((a, b) => {
        const aIsGrocery = /grocer|মুদি/i.test(a.name);
        const bIsGrocery = /grocer|মুদি/i.test(b.name);
        if (aIsGrocery && !bIsGrocery) return -1;
        if (!aIsGrocery && bIsGrocery) return 1;
        return a.name.localeCompare(b.name);
      });
  }, [categories]);

  const selectedCategory = useMemo(() => {
    if (!form.categoryId) {
      return undefined;
    }

    return categories.find((category) => category.id === form.categoryId);
  }, [categories, form.categoryId]);

  const getAncestorIds = (categoryId: string) => {
    const ancestorIds: string[] = [];

    let current = categories.find((category) => category.id === categoryId);

    while (current?.parentId) {
      ancestorIds.push(current.parentId);

      const parentId = current.parentId;

      current = categories.find((category) => category.id === parentId);
    }

    return ancestorIds;
  };

  const handleToggleCategory = (category: Category) => {
    const hasChildren = categories.some(
      (item) => item.parentId === category.id,
    );

    if (!hasChildren) {
      return;
    }

    const isOpen = openCategoryIds.includes(category.id);

    if (!isOpen) {
      const ancestorIds = getAncestorIds(category.id);

      setOpenCategoryIds((prev) => {
        const next = new Set(prev);

        ancestorIds.forEach((id) => next.add(id));
        next.add(category.id);

        return Array.from(next);
      });

      return;
    }

    const descendantIds: string[] = [];

    const findDescendants = (parentId: string) => {
      categories.forEach((item) => {
        if (item.parentId === parentId) {
          descendantIds.push(item.id);
          findDescendants(item.id);
        }
      });
    };

    findDescendants(category.id);

    setOpenCategoryIds((prev) =>
      prev.filter((id) => id !== category.id && !descendantIds.includes(id)),
    );
  };

  const handleSelectCategory = (category: Category) => {
    onCategorySelect(category);
    setProductAttributes((prev) => {
      const countryOfOrigin = prev?.countryOfOrigin || prev?.origin;
      return countryOfOrigin ? { countryOfOrigin, origin: countryOfOrigin } : {};
    });
  };

  const ProductSpecificComponent = useMemo(() => {
    return findComponentForCategory(selectedCategory, categories);
  }, [selectedCategory, categories]);

  const handleCouponToggle = () => {
    if (couponEnabled) {
      setCouponEnabled(false);
      setCouponName("");
      setCouponDiscount("");
      return;
    }

    setCouponEnabled(true);
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-sm font-semibold text-slate-800">
          Product Information
        </h2>

        <p className="mt-1 text-xs text-slate-400">
          Add the basic information and category for this product.
        </p>
      </div>

      <div className="space-y-6 p-5">
        {/* Product Title */}
        <div>
          <label
            htmlFor="product-title"
            className="mb-2 block text-xs font-semibold text-slate-700"
          >
            Product Title
          </label>

          <input
            id="product-title"
            type="text"
            value={form.title ?? ""}
            onChange={(event) => onTitleChange(event.target.value)}
            placeholder="Enter product title"
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-300 focus:border-[#D6A419]"
          />
        </div>

        {/* Product Slug */}
        <div>
          <label
            htmlFor="product-slug"
            className="mb-2 block text-xs font-semibold text-slate-700"
          >
            Product Slug
          </label>

          <input
            id="product-slug"
            type="text"
            value={form.slug ?? ""}
            onChange={(event) => onFieldChange("slug", event.target.value)}
            placeholder="product-slug"
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-300 focus:border-[#D6A419]"
          />
        </div>

        {/* Product SKU and Brand Name */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Product SKU */}
          <div>
            <label
              htmlFor="product-sku"
              className="mb-2 block text-xs font-semibold text-slate-700"
            >
              Product SKU
            </label>

            <input
              id="product-sku"
              type="text"
              value={form.sku ?? ""}
              onChange={(event) => onFieldChange("sku", event.target.value)}
              placeholder="Enter product SKU"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-300 focus:border-[#D6A419]"
            />
          </div>

          {/* Product Brand */}
          <div>
            <label
              htmlFor="product-brand"
              className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
            >
              <Tag size={14} className="text-[#D6A419]" />
              <span>Product Brand (ব্র্যান্ডের নাম)</span>
            </label>

            <input
              id="product-brand"
              type="text"
              value={currentBrand}
              onChange={(event) => handleBrandChange(event.target.value)}
              placeholder="যেমন: Samsung, Nike, Nestle, Michelin, Motul..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-300 focus:border-[#D6A419]"
            />
          </div>
        </div>

        {/* Country of Origin (উৎপাদনকারী দেশ) */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="country-of-origin"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
            >
              <Globe size={14} className="text-[#D6A419]" />
              <span>উৎপাদনকারী দেশ (Country of Origin)</span>
            </label>
            <button
              type="button"
              onClick={() => setIsCustomCountry(!isCustomCountryActive)}
              className="text-[11px] font-medium text-[#D6A419] hover:underline"
            >
              {isCustomCountryActive ? "তালিকা থেকে বাছুন" : "অন্য দেশ লিখুন"}
            </button>
          </div>

          {isCustomCountryActive ? (
            <input
              id="country-of-origin"
              type="text"
              value={currentCountry}
              onChange={(e) => handleCustomCountryChange(e.target.value)}
              placeholder="যেকোনো দেশের নাম লিখুন (যেমন: Turkey, Italy, Vietnam...)"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-300 focus:border-[#D6A419]"
            />
          ) : (
            <select
              id="country-of-origin"
              value={currentCountry}
              onChange={(e) => handleCountrySelect(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition focus:border-[#D6A419]"
            >
              <option value="">দেশ নির্বাচন করুন (Select Country of Origin)</option>
              {WORLD_COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              <option value="__custom__">+ অন্য দেশ কাস্টম লিখুন (Custom Country)...</option>
            </select>
          )}
          <p className="mt-1 text-[11px] text-slate-400">
            যেকোনো দেশের পণ্য নির্বাচন করুন। দেশ সিলেক্ট করলে পণ্যের তথ্যে &quot;Country of Origin&quot; প্রদর্শিত হবে।
          </p>
        </div>

        {/* Short Description */}
        <div>
          <label
            htmlFor="short-description"
            className="mb-2 block text-xs font-semibold text-slate-700"
          >
            Short Description
          </label>

          <textarea
            id="short-description"
            value={form.shortDescription ?? ""}
            onChange={(event) =>
              onFieldChange("shortDescription", event.target.value)
            }
            placeholder="Write a short description..."
            rows={4}
            className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-300 focus:border-[#D6A419]"
          />
        </div>

        {/* Description */}
        <div>
          <label className="mb-2 block text-xs font-semibold text-slate-700">
            Product Description
          </label>

          <ProductDescriptionEditor
            value={form.description ?? ""}
            onChange={(value: string) => onFieldChange("description", value)}
          />
        </div>

        {/* Category */}
        <div>
          <label className="mb-2 block text-xs font-semibold text-slate-700">
            Category
          </label>

          <button
            type="button"
            onClick={onToggleCategory}
            className="flex h-10 w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 text-left text-xs text-slate-700 outline-none transition hover:border-slate-300 focus:border-[#D6A419]"
          >
            <span>{selectedCategory?.name || "Select product category"}</span>

            {isCategoryOpen ? (
              <ChevronDown size={16} className="text-slate-400" />
            ) : (
              <ChevronRight size={16} className="text-slate-400" />
            )}
          </button>

          {isCategoryOpen && (
            <div className="mt-2 max-h-[420px] overflow-y-auto rounded-lg border border-slate-200 bg-white p-2">
              {isLoadingCategories ? (
                <div className="px-3 py-6 text-center text-xs text-slate-400">
                  Loading categories...
                </div>
              ) : categoryError ? (
                <div className="px-3 py-6 text-center text-xs text-red-500">
                  {categoryError}
                </div>
              ) : rootCategories.length === 0 ? (
                <div className="px-3 py-6 text-center text-xs text-slate-400">
                  No categories found.
                </div>
              ) : (
                rootCategories.map((category) => (
                  <CategoryTreeItem
                    key={category.id}
                    category={category}
                    categories={categories}
                    level={0}
                    openCategoryIds={openCategoryIds}
                    selectedCategoryId={selectedCategory?.id}
                    onToggleCategory={handleToggleCategory}
                    onSelectCategory={handleSelectCategory}
                  />
                ))
              )}
            </div>
          )}
        </div>

        {/* Selected Category */}
        {selectedCategory && (
          <div className="rounded-lg border border-[#D6A419]/30 bg-[#D6A419]/5 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Selected Category
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {selectedCategory.name}
                </p>
              </div>

              <span className="rounded-md bg-white px-2 py-1 text-[10px] font-medium text-slate-500">
                {selectedCategory.slug}
              </span>
            </div>
          </div>
        )}

        {/* Product Specific Information */}
        {selectedCategory && (
          <div className="border-t border-slate-200 pt-6">
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-slate-800">
                Product Specific Information
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Add information specific to the selected product category.
              </p>
            </div>

            {ProductSpecificComponent ? (
              <ProductSpecificComponent
                value={productAttributes}
                onChange={setProductAttributes}
                categoryName={selectedCategory?.name ?? ""}
              />
            ) : (
              <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center">
                <p className="text-xs text-slate-500">
                  No product-specific information available for this category.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Product Coupon */}
        <div className="border-t border-slate-200 pt-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">
                Product Coupon
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Add an optional fixed discount coupon for this product.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={couponEnabled}
              onClick={handleCouponToggle}
              className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                couponEnabled ? "bg-[#D6A419]" : "bg-slate-300"
              }`}
            >
              <span
                className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                  couponEnabled ? "left-6" : "left-1"
                }`}
              />
            </button>
          </div>

          {couponEnabled && (
            <div className="mt-5 space-y-4 rounded-lg border border-[#D6A419]/30 bg-[#D6A419]/5 p-4">
              <div>
                <label
                  htmlFor="product-coupon-name"
                  className="mb-2 block text-xs font-semibold text-slate-700"
                >
                  Coupon Name
                </label>

                <input
                  id="product-coupon-name"
                  type="text"
                  value={couponName}
                  onChange={(event) =>
                    setCouponName(
                      event.target.value.toUpperCase().replace(/\s+/g, ""),
                    )
                  }
                  placeholder="e.g. SAVE50"
                  maxLength={40}
                  required={couponEnabled}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-300 focus:border-[#D6A419]"
                />
              </div>

              <div>
                <label
                  htmlFor="product-coupon-discount"
                  className="mb-2 block text-xs font-semibold text-slate-700"
                >
                  Discount Amount (৳)
                </label>

                <input
                  id="product-coupon-discount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={couponDiscount}
                  onChange={(event) => setCouponDiscount(event.target.value)}
                  placeholder="e.g. 50"
                  required={couponEnabled}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-300 focus:border-[#D6A419]"
                />

                <p className="mt-2 text-[11px] text-slate-500">
                  Enter the fixed discount amount in Taka.
                </p>
              </div>

              <div className="rounded-lg bg-white p-3">
                <p className="text-xs text-slate-500">Coupon Preview</p>

                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className="break-all text-sm font-bold text-slate-800">
                    {couponName || "YOURCOUPON"}
                  </span>

                  <span className="shrink-0 text-sm font-semibold text-green-700">
                    ৳{couponDiscount || "0"} OFF
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
