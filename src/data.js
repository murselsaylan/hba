export const games = [
  {
    id: "hba",
    name: "HBA",
    subtitle: "Hamam Böceği Kurye",
    image: "img/hba.jpg",
    accent: "#ff6a1a",
    status: "Yayında",
    description:
      "Motoruna atla, siparişi kap, mahalleyi birbirine kat. Terlik fırlatan teyzeler, peşine düşen polis, ortasına daldığın düğünler. Paket bir şekilde teslim edilecek.",
    tags: ["Açık dünya", "Absürt macera", "Mobil"],
    platforms: [
      {
        name: "Google Play",
        url: "https://play.google.com/store/apps/details?id=com.fitifiti.hamambocegi",
        verified: true,
      },
      {
        name: "App Store",
        url: "https://apps.apple.com/app/id6834629150",
        verified: true,
      },
    ],
  },
  {
    id: "holo",
    name: "HOLO",
    subtitle: "İki küre. Tek nabız.",
    image: "img/holo.jpg",
    accent: "#19c6dc",
    status: "Yayında",
    description:
      "Tek dokunuşla iki küreyi yönet. Dar koridorları, hareketli duvarları ve lazerleri aş. Ritmi yakala; bir tur daha oyna.",
    tags: ["Refleks", "Ritim", "Tek dokunuş"],
    platforms: [
      {
        name: "Google Play",
        url: "https://play.google.com/store/apps/details?id=com.hologame.holo",
        verified: true,
      },
      {
        name: "App Store",
        url: "https://apps.apple.com/app/id6819440077",
        verified: true,
      },
    ],
  },
  {
    id: "limora",
    name: "LIMORA",
    subtitle: "Find Out",
    image: "img/limora.jpg",
    accent: "#dad6c7",
    status: "Geliştiriliyor",
    description:
      "Birbirine bağlı küp odalar üzerine bir keşif oyunu geliştiriyoruz. Odanı düzenlemek, iz bırakmak ve başkalarının sakladıklarını bulmak bu dünyanın hedefleri arasında.",
    tags: ["Keşif", "Ortak dünya hedefi", "Geliştirme aşamasında"],
    platforms: [],
  },
];
export const escapeHTML = (value = "") =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export function safeURL(value) {
  try {
    const u = new URL(value);
    return u.protocol === "https:" ? u.href : "";
  } catch {
    return "";
  }
}
