// save codes: 16 characters, without 0, 1, I and O because they are easy to mix up
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), n => LETTERS[n % 32]).join("");
export const isCode = code => typeof code === "string" && /^[A-HJ-NP-Z2-9]{16}$/.test(code);
export const cleanCode = text => text.toUpperCase().replace(/[^A-Z0-9]/g, "");
export const showCode = code => code.match(/.{4}/g).join("-");
