export const ADMIN_ORDERS_KEY = "quickkart-admin-orders";
export const ADMIN_PRODUCTS_KEY = "quickkart-admin-products";
export const ADMIN_PROFILE_KEY = "quickkart-admin-profile";
export const CART_KEY = "quickkart-cart";
export const WISHLIST_KEY = "quickkart-wishlist";
export const CUSTOMER_ORDERS_KEY = "quickkart-customer-orders";
export const CUSTOMER_PROFILE_KEY = "quickkart-customer-profile";

export const readStoredValue = (key, fallback) => {
  try {
    const storedValue = localStorage.getItem(key);
    return storedValue === null ? fallback : JSON.parse(storedValue);
  } catch (error) {
    console.error(`Could not read ${key} from browser storage.`, error);
    return fallback;
  }
};

export const writeStoredValue = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

export const readImageAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("The selected image could not be read."));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error("The selected image could not be read."));
    reader.readAsDataURL(file);
  });
