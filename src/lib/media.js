import { API_URL } from "../config";
import diwali from "../assets/images/events/diwali.svg";
import diwaliLights from "../assets/images/events/diwali-lights.svg";
import deepam from "../assets/images/deepa.png";
import holi from "../assets/images/events/holi.svg";
import navratri from "../assets/images/dandiya.webp";
import dussehra from "../assets/images/events/dussehra.svg";
import ganesh from "../assets/images/events/ganesh.svg";
import janmashtami from "../assets/images/events/janmashtami.svg";
import rakhi from "../assets/images/events/rakhi.svg";
import sankranti from "../assets/images/events/sankranti.svg";
import lohri from "../assets/images/events/lohri.svg";
import pongal from "../assets/images/events/pongal.svg";
import shivratri from "../assets/images/events/shivratri.svg";
import onam from "../assets/images/events/onam.svg";
import gurupurnima from "../assets/images/events/gurupurnima.svg";
import yoga from "../assets/images/events/yoga.svg";
import logo from "../assets/images/logo.png";

/**
 * Built-in images an event can use instead of uploading one.
 * `theme` is the card colour suggested when the image is picked.
 */
export const EVENT_PRESETS = {
  diwali: { label: "Diwali", src: diwali, theme: "maroon" },
  "diwali-lights": { label: "Diwali Lights", src: diwaliLights, theme: "royal" },
  deepam: { label: "Classic Diya", src: deepam, theme: "maroon" },
  navratri: { label: "Navratri / Garba", src: navratri, theme: "saffron" },
  dussehra: { label: "Dussehra", src: dussehra, theme: "maroon" },
  holi: { label: "Holi", src: holi, theme: "holi" },
  ganesh: { label: "Ganesh Chaturthi", src: ganesh, theme: "saffron" },
  janmashtami: { label: "Janmashtami", src: janmashtami, theme: "royal" },
  rakhi: { label: "Raksha Bandhan", src: rakhi, theme: "holi" },
  sankranti: { label: "Makar Sankranti", src: sankranti, theme: "saffron" },
  lohri: { label: "Lohri", src: lohri, theme: "saffron" },
  pongal: { label: "Pongal", src: pongal, theme: "emerald" },
  shivratri: { label: "Maha Shivratri", src: shivratri, theme: "royal" },
  onam: { label: "Onam", src: onam, theme: "emerald" },
  gurupurnima: { label: "Guru Purnima", src: gurupurnima, theme: "royal" },
  yoga: { label: "Yoga Day", src: yoga, theme: "emerald" },
  logo: { label: "SHS Logo", src: logo, theme: "maroon" },
};

// Older events stored these keys; "deepa" events now show the new Diwali artwork.
export const LEGACY_KEYS = { deepa: "diwali", dandiya: "navratri" };

export const presetKey = (value) => LEGACY_KEYS[value] ?? value;

export const isPresetImage = (value) => Boolean(EVENT_PRESETS[presetKey(value)]);

/** Turns a stored image value (preset key, relative upload path or full URL) into a usable src. */
export const mediaUrl = (value, fallback = EVENT_PRESETS.diwali.src) => {
  if (!value) return fallback;
  const preset = EVENT_PRESETS[presetKey(value)];
  if (preset) return preset.src;
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith("/")) return `${API_URL}${value}`;
  return fallback;
};

/** Cloudinary can resize on the fly; other URLs are returned unchanged. */
export const sizedUrl = (url, width) => {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) return mediaUrl(url);
  return url.replace("/upload/", `/upload/c_limit,w_${width},q_auto,f_auto/`);
};
