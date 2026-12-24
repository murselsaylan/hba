import { games, escapeHTML as e } from "./data";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
const main = document.querySelector("main");
export const instagram = "https://instagram.com/notastudiotr";
const external = (label, url = instagram, style = "") =>
  `<a class="button ${style}" href="${url}" target="_blank" rel="noopener noreferrer">${label}<span aria-hidden="true">↗</span></a>`;
let context = null,
  stage = null,
  cityJourney = null,
  token = 0;
const preference = matchMedia("(prefers-reduced-motion: reduce)");
let motionOverride = null;
try {
  motionOverride = localStorage.getItem("nas-motion");
} catch {}
const reduced = () =>
  motionOverride === "off" || (motionOverride !== "on" && preference.matches);
function heading(kicker, title, description = "") {
  return `<div class="page-head"><div class="eyebrow">${kicker}</div><h1>${title}</h1>${description ? `<p>${description}</p>` : ""}</div>`;
}
function gameCard(g) {
  return `<a class="game-card reveal" href="#/games/${g.id}"><div class="card-image"><img src="${g.image}" alt="${e(g.name)} oyun görüntüsü" width="1024" height="500" loading="lazy"><span class="image-arrow">↗</span></div><div class="game-card-body"><div class="game-title"><h3>${g.name}</h3><span class="badge">${g.status}</span></div><p>${g.subtitle}</p><div class="card-bottom"><span>${g.tags.slice(0, 2).join(" / ")}</span><b>Oyunu keşfet ↗</b></div></div></a>`;
}
// Unannounced game: the picture file itself is blurred and no name appears in the code.
function secretCard() {
  return `<a class="game-card secret-card reveal" href="${instagram}" target="_blank" rel="noopener noreferrer"><div class="card-image"><img src="img/gizli.jpg" alt="Henüz açıklanmayan oyunun bulanık görüntüsü" width="1024" height="500" loading="lazy"><span class="secret-mark" aria-hidden="true">?</span><span class="image-arrow">↗</span></div><div class="game-card-body"><div class="game-title"><h3 aria-label="Gizli oyun">???</h3><span class="badge">Çok yakında</span></div><p>Aşağıda bir şey var.</p><div class="card-bottom"><span>Gizli / Mobil</span><b>İlk sen öğren ↗</b></div></div></a>`;
}
function gamesSection() {
  return `<section class="container section games-section" id="games"><div class="section-heading reveal"><div><div class="eyebrow">01 — OYUNLARIMIZ</div><h2>Aynı masadan.<br>Bambaşka dünyalar.</h2></div><p class="section-description">Merakla başlıyor.<br>Bir tur daha diye devam ediyor.</p></div><div class="all-games">${games.map(gameCard).join("")}${secretCard()}</div></section>`;
}
function participation() {
  return `<section class="community-section"><div class="container section"><div class="section-heading reveal"><div><div class="eyebrow">02 — TOPLULUK</div><h2>Söz sende.<br>Cevap bizde.</h2></div><a class="text-link" href="#/community">Nasıl katılırım? ↗</a></div><div class="participation-grid"><article class="panel reveal"><span class="number">01 / BİR FİKİR</span><h3>“Şöyle olsa?”</h3><p>Oyunda görmek istediğin şeyi Instagram’daki oyun paylaşımının altına yaz. Hangi oyundan söz ettiğini de ekle.</p>${external("Fikrini paylaş", instagram, "outline")}</article><article class="panel reveal"><span class="number">02 / BİR AN</span><h3>Bu nasıl oldu?</h3><p>Komik bir teslimat, son anda kurtardığın bir tur. Oyun görüntünü paylaşırken @notastudiotr’yi etiketle.</p>${external("Stüdyoyu bul", instagram, "outline")}</article><article class="panel dark reveal"><span class="number">03 / BİR SORUN</span><h3>Bir yerde takıldın mı?</h3><p>Oyun adını, cihaz modelini, sürümü ve sorunun nasıl oluştuğunu mesajla anlat. Kişisel bilgi paylaşma.</p>${external("Hata bildir", instagram, "orange")}</article></div></div></section>`;
}
function cityTour(kind) {
  const content = {
    intro: {
      label: "NOT A STUDIO",
      title: "Bağımsız oyunlar.<br>Ortak hikâyeler.",
      copy: "Türkiye’den, tek kişiyle. Merakla başlayan ve seninle büyüyen bir oyun stüdyosu.",
      num: "01 / STÜDYO",
    },
    ride: {
      label: "NOT A STUDIO / OYUNLARIMIZ",
      title: "Aynı stüdyodan.<br>Bambaşka dünyalara.",
      copy: "HBA, HOLO ve LIMORA. Her oyunda başka bir fikir, aynı bağımsız ruh.",
      num: "02 / OYUNLAR",
    },
    outro: {
      label: "NOT A STUDIO / TOPLULUK",
      title: "not a studio.<br>Sen de karış.",
      copy: "Oyunları keşfet. Fikrini paylaş. Bir sonraki hikâyede senin de izin olsun.",
      num: "03 / TOPLULUK",
    },
  }[kind];
  return `<section class="city-journey city-${kind}" data-city="${kind}" aria-label="${content.label}"><div class="city-sticky"><div class="city-frame" aria-hidden="true"><img class="city-poster" src="img/hba.jpg" alt="" width="1280" height="720"></div><div class="city-shade"></div><div class="city-coordinate"><span>NOT A STUDIO</span><span>${content.num}</span></div><div class="city-copy"><span class="eyebrow">${content.label}</span><${kind === "intro" ? "h1" : "h2"}>${content.title}</${kind === "intro" ? "h1" : "h2"}><p>${content.copy}</p>${kind === "intro" ? `<div class="intro-game-links"><a class="button orange" href="#/games">Oyunları keşfet ↗</a><div class="intro-downloads"><span>HBA’yı indir</span>${games[0].platforms.map((p) => external(p.name, p.url, "glass")).join("")}</div><nav class="intro-game-nav" aria-label="Oyunlara hızlı erişim">${games.map((g) => `<a href="#/games/${g.id}">${g.name} ↗</a>`).join("")}<a href="#/games" aria-label="Gizli oyun, çok yakında">??? ↗</a></nav>${reduced() ? '<button class="motion-play" data-motion-play>3D deneyimi aç ↗</button>' : ""}</div>` : ""}${kind === "outro" ? `<div class="actions"><a class="button orange" href="#/games">Bir oyun seç ↗</a>${external("Hikâyeye katıl", instagram, "glass")}</div>` : ""}</div><div class="city-bottom"><span>BAĞIMSIZ OYUNLAR. ORTAK HİKÂYELER.</span><span class="city-meter"><i></i></span><span>KAYDIRARAK İLERLE ↓</span></div></div></section>`;
}
function home() {
  return `${cityTour("intro")}<section class="experience" id="experience" aria-label="Oyunların üç boyutlu keşfi"><div class="scene-sticky"><div id="scene-host" aria-hidden="true"><img class="scene-poster" src="img/hba.jpg" alt="" width="1280" height="720" fetchpriority="high"></div><div class="scene-grain" aria-hidden="true"></div><div class="scene-top"><span>NOT A STUDIO — OYUN EVRENLERİ</span><span id="scene-caption">01 / HBA</span></div><div class="scene-bottom"><span id="scene-status">OYUNLARI KEŞFET</span><span class="scene-progress"><i></i></span><span>KAYDIRARAK KEŞFET ↓</span></div><span class="scene-word" aria-hidden="true">HBA</span></div><article class="chapter" data-world="0"><div class="chapter-copy"><span class="chapter-number">01 / HBA</span><h2>Mesai başladı.<br>Mahalle hazır değil.</h2><p>Bir hamam böceği. Bir motor. Normal olmayan bir iş günü. Paket bir şekilde teslim edilecek.</p><div class="actions"><a class="button orange" href="#/games/hba">HBA’yı keşfet <span>↗</span></a>${games[0].platforms.map((p) => external(p.name, p.url, "glass")).join("")}</div><small>HAMAM BÖCEĞİ KURYE / MOBİL / YAYINDA</small></div></article><article class="chapter" data-world="1"><div class="chapter-copy"><span class="chapter-number">02 / HOLO</span><h2>İki küre.<br>Bir tur daha.</h2><p>Tek dokunuş. Kusursuz zamanlama. Ritmi bul, engellerin arasından geç. Sonra yeniden dene.</p><div class="actions"><a class="button cyan" href="#/games/holo">HOLO’yu keşfet <span>↗</span></a></div><small>REFLEKS & RİTİM / MOBİL / YAYINDA</small></div></article><article class="chapter" data-world="2"><div class="chapter-copy"><span class="chapter-number">03 / LIMORA</span><h2>Bir oda.<br>Ötesinde bir dünya.</h2><p>Birbirine bağlı odalar, geride bırakılan izler. Üzerinde çalıştığımız yeni dünyanın kapısı aralanıyor.</p><div class="actions"><a class="button light" href="#/games/limora">LIMORA’ya göz at <span>↗</span></a></div><small>KEŞİF / GELİŞTİRİLİYOR</small></div></article></section><div class="ticker" aria-hidden="true"><span>OYNA</span><i>✳</i><span>FİKRİNİ PAYLAŞ</span><i>✳</i><span>BİR TUR DAHA</span><i>✳</i><span>NOT A STUDIO</span></div>${gamesSection()}${cityTour("ride")}${participation()}<section class="container section"><div class="studio-story"><div class="eyebrow reveal">03 — MASANIN BU TARAFI</div><h2 class="reveal">Stüdyo değil.<br><span class="muted">Ama her gün</span><br>oyun yapıyor.</h2><div class="studio-story-copy reveal"><p>Fikri bulan, kodu yazan, videoyu kurgulayan ve gece üçte bug kovalayan aynı kişi.</p><p>Tek başına başlıyor. Sen oynadıkça, yorum yaptıkça ve fikir bıraktıkça hikâye büyüyor.</p>${external("Mutfağı Instagram’da gör", instagram, "outline")}</div></div></section><section class="container section"><div class="join-banner reveal"><div><div class="eyebrow">BU HİKÂYEYE DAHİLSİN.</div><h2>Oyun bitse de<br>sohbet devam etsin.</h2><p>Yeni görüntüler, geliştirme notları ve fikirlerin için @notastudiotr.</p></div>${external("Instagram’da buluşalım")}</div></section>${cityTour("outro")}`;
}
function gameDetail(id) {
  const g = games.find((g) => g.id === id);
  if (!g) return notFound();
  return `<section class="container section game-detail"><a class="text-link" href="#/games">← Tüm oyunlar</a><div class="split page-head"><div><div class="eyebrow">NOT A STUDIO / ${g.status}</div><h1 class="game-name">${g.name}</h1><h2>${g.subtitle}</h2><p>${g.description}</p><div class="tags">${g.tags.map((x) => `<span>${x}</span>`).join("")}</div></div><aside class="panel reveal"><h3>${g.platforms.length ? "Oynamaya hazır mısın?" : "Bir dünya kuruluyor."}</h3>${g.platforms.length ? `<p>Doğrudan mağazadan indir. Üyelik gerekmiyor.</p><div class="platforms">${g.platforms.map((p) => external(p.name, p.url, "orange")).join("")}</div>` : `<p>LIMORA geliştirme aşamasında. Henüz indirilebilir bir sürüm yok.</p>${external("Gelişimini takip et", instagram, "outline")}`}</aside></div>${g.id === "hba" ? '<section class="model-viewer-shell"><div id="model-viewer"><img class="scene-poster" src="img/hba.jpg" alt="HBA kurye ve motor görüntüsü" width="1280" height="720"></div><div class="model-controls"><label for="model-angle">KURYEYİ İNCELE · DÖNDÜR</label><input id="model-angle" type="range" min="0" max="100" value="0" aria-label="Kuryeyi döndür"></div><span class="model-caption">OYUN PARÇALARINDAN WEB SAHNESİ</span></section>' : ""}<div class="game-gallery reveal"><img class="game-detail-image" src="${g.image}" alt="${g.name} gerçek oyun görüntüsü" width="1280" height="720"><span class="gallery-caption">${g.name} — OYUN GÖRÜNTÜSÜ</span></div><div class="detail-community reveal"><div><div class="eyebrow">OYUNUN HİKÂYESİNE KATIL</div><h2>Senin fikrin ne?</h2><p>Önerini, oyun anını veya yaşadığın sorunu Instagram’dan paylaş. Mesajına ${g.name} yazmayı unutma.</p></div>${external("Sohbete katıl", instagram, "outline")}</div></section>`;
}
function community() {
  return `<section class="container section">${heading("STÜDYO / TOPLULUK", "Oyun burada<br>devam ediyor.", "Oyna, keşfet, bir fikir bırak. Topluluk sohbetini Instagram’da sürdürüyoruz.")}<div class="community-spotlight reveal"><div><span class="eyebrow">BULUŞMA NOKTAMIZ</span><h2>@notastudiotr</h2><p>Oyunlardan yeni görüntüler, geliştirme paylaşımları ve yorumların. Seni de bekliyoruz.</p>${external("Instagram’ı aç", instagram, "orange")}</div><div class="community-symbol" aria-hidden="true">↗</div></div></section>${participation()}<section class="container section"><div class="process"><article class="reveal"><span>01</span><h3>Önerini yaz.</h3><p>İlgili oyun paylaşımına yorum bırak veya mesaj gönder. Hangi oyundan bahsettiğini belirt.</p></article><article class="reveal"><span>02</span><h3>Gelişimini takip et.</h3><p>Stüdyonun yayınladığı geliştirme paylaşımlarını takip et. Her öneri kesin bir geliştirme sözü değildir.</p></article><article class="reveal"><span>03</span><h3>İyi geçinelim.</h3><p>Eleştirini oyuna yönelt. Kişisel bilgi paylaşma ve diğer oyunculara saygılı ol.</p></article></div></section>`;
}
function updates(page) {
  return `<section class="container section">${heading(page === "roadmap" ? "GELİŞTİRME / YOL HARİTASI" : "STÜDYODAN / GELİŞTİRME GÜNLÜĞÜ", page === "roadmap" ? "Sırada ne var?" : "Mutfağa bir göz at.", page === "roadmap" ? "Kabul edilen geliştirme kararları ve yeni oyun haberleri stüdyonun paylaşımlarında." : "Oyunların gelişimi, yeni görüntüler ve alınan kararlar doğrudan stüdyodan.")}<div class="community-spotlight reveal"><div><h2>Güncel haberler<br>Instagram’da.</h2><p>Henüz bu sayfaya eklenmiş doğrulanmış bir ${page === "roadmap" ? "yol haritası kaydı" : "geliştirme günlüğü"} yok. Yeni paylaşımları @notastudiotr üzerinden takip edebilirsin.</p>${external("Stüdyo paylaşımlarına git", instagram, "orange")}</div><span class="community-symbol" aria-hidden="true">✳</span></div></section>`;
}
function privacy() {
  return `<article class="container section prose">${heading("STÜDYO / GİZLİLİK", "Sade bir site.<br>Açık bir yaklaşım.")}<h2>Bu sitede hesap açmıyorsun.</h2><p>Site kendi giriş sistemini, yorum veritabanını, dosya yüklemesini veya ziyaretçi analitiğini kullanmaz. Oyunları keşfedip doğrudan mağazalarına gidebilirsin.</p><h2>Hareket tercihin</h2><p>Animasyon tercihini hatırlamak için yalnızca tarayıcında yerel bir ayar saklanır. Bu ayar bir sunucuya gönderilmez. Cihazının “hareketi azalt” tercihi varsayılan olarak dikkate alınır.</p><h2>Dış bağlantılar</h2><p>Instagram ve uygulama mağazalarını açtığında ilgili platformun gizlilik koşulları geçerlidir. Oyunların gizlilik politikalarına kendi mağaza sayfalarından ulaşabilirsin.</p><h2>Barındırma</h2><p>Site GitHub Pages için hazırlanmıştır. Barındırma hizmetinin teknik erişim kayıtları kendi politikalarına tabidir. Bu site HBA veya HOLO’nun Supabase veritabanına bağlanmaz.</p></article>`;
}
function notFound() {
  return `<section class="container section">${heading("NOT A STUDIO", "Bu kapı başka yere çıktı.", "Aradığın sayfa burada yok. Oyunlar ve stüdyo paylaşımları için keşfe dön.")}<a class="button" href="#/">Keşfe dön ↗</a></section>`;
}
async function animate(version) {
  context = gsap.context(() => {
    if (reduced()) return;
    if (document.querySelector(".title-mask>span"))
      gsap.from(".title-mask>span", {
        yPercent: 110,
        rotate: 3,
        duration: 1.05,
        stagger: 0.13,
        ease: "power4.out",
      });
    if (document.querySelector(".intro-item"))
      gsap.from(".intro-item", {
        opacity: 0,
        y: 18,
        duration: 0.8,
        stagger: 0.13,
        delay: 0.25,
      });
    if (document.querySelector(".page-head>*"))
      gsap.from(".page-head>*", {
        y: 24,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
      });
    document.querySelectorAll(".reveal").forEach((el) =>
      gsap.from(el, {
        opacity: 0,
        y: 45,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      }),
    );
  });
  const viewer = document.querySelector("#model-viewer");
  const host = document.querySelector("#scene-host") || viewer;
  if (!host) return;
  document.body.classList.toggle(
    "reduced-motion",
    Boolean(reduced() || navigator.connection?.saveData),
  );
  if (reduced() || navigator.connection?.saveData) return;
  try {
    const { createExperience } = await import("./worlds");
    if (version !== token) return;
    const experience = await createExperience(host, {
      viewer: Boolean(viewer),
    });
    if (version !== token) {
      experience.dispose();
      return;
    }
    stage = experience;
    if (viewer) {
      const input = document.querySelector("#model-angle");
      input.oninput = () => stage?.setWorld(0, Number(input.value) / 100);
      return;
    }
    const words = ["HBA", "HOLO", "LIMORA"];
    document.querySelectorAll(".chapter").forEach((chapter, index) => {
      ScrollTrigger.create({
        trigger: chapter,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => {
          if (
            self.isActive ||
            (index === 0 &&
              self.progress === 0 &&
              window.scrollY <= self.start + 1)
          ) {
            stage?.setWorld(index, self.progress);
            document.querySelector(".scene-word").textContent = words[index];
            document.querySelector("#scene-caption").textContent =
              `0${index + 1} / ${words[index]}`;
            document.querySelector(".scene-progress i").style.transform =
              `scaleX(${(index + self.progress) / 3})`;
          }
        },
      });
    });
    ScrollTrigger.refresh();
  } catch (error) {
    if (host.isConnected) {
      document.body.classList.add("reduced-motion");
      host.dataset.fallback = "true";
      const status = document.querySelector("#scene-status");
      if (status) status.textContent = "OYUN GÖRÜNTÜLERİYLE KEŞFET";
    }
    console.warn("3D görüntü yerine oyun görseli kullanılıyor:", error.message);
  }
}
function route() {
  token++;
  stage?.dispose();
  stage = null;
  cityJourney?.dispose();
  cityJourney = null;
  context?.revert();
  ScrollTrigger.getAll().forEach((t) => t.kill());
  document.body.classList.remove("reduced-motion");
  const [page, id] = location.hash.replace(/^#\/?/, "").split("/");
  main.innerHTML = !page
    ? home()
    : page === "games"
      ? id
        ? gameDetail(id)
        : `<section class="container section">${heading("NOT A STUDIO / OYUNLAR", "Küçük stüdyo.<br>Büyük merak.", "HBA ve HOLO yayında. LIMORA’nın dünyası gelişiyor.")}<div class="all-games">${games.map(gameCard).join("")}${secretCard()}</div></section>`
      : page === "hba"
        ? gameDetail("hba")
        : [
              "community",
              "profile",
              "admin",
              "guidelines",
              "entry",
              "players",
            ].includes(page)
          ? community()
          : ["roadmap", "devlogs"].includes(page)
            ? updates(page)
            : page === "privacy"
              ? privacy()
              : notFound();
  document.title = `${{ games: id?.toUpperCase() || "Oyunlar", community: "Topluluk", roadmap: "Yol haritası", devlogs: "Stüdyodan" }[page] || "Oyuna sen de karış."} — Not a Studio`;
  document
    .querySelectorAll(".bottom-nav a")
    .forEach((a) =>
      a.setAttribute(
        "aria-current",
        a.dataset.nav === (page || "home") ? "page" : "false",
      ),
    );
  window.scrollTo(0, 0);
  animate(token);
  mountCity(token);
}
window.addEventListener("hashchange", route);
function motionButton() {
  const b = document.querySelector("#motion-toggle");
  b.setAttribute("aria-pressed", String(!reduced()));
  b.textContent = reduced() ? "Hareketi aç" : "Hareketi azalt";
}
document.querySelector("#motion-toggle").onclick = () => {
  motionOverride = reduced() ? "on" : "off";
  try {
    localStorage.setItem("nas-motion", motionOverride);
  } catch {}
  motionButton();
  route();
};
preference.addEventListener("change", () => {
  motionButton();
  route();
});
document.addEventListener("click", (ev) => {
  if (ev.target.closest("[data-motion-play]")) {
    document.querySelector("#motion-toggle").click();
    return;
  }
  const a = ev.target.closest("[data-scroll]");
  if (!a) return;
  ev.preventDefault();
  document
    .getElementById(a.dataset.scroll)
    ?.scrollIntoView({ behavior: reduced() ? "instant" : "smooth" });
});
motionButton();
route();

async function mountCity(version) {
  const sections = [...document.querySelectorAll(".city-journey")];
  if (reduced() || navigator.connection?.saveData) return;
  try {
    const { createCityJourneys } = await import("./city-journeys");
    if (version !== token) return;
    const journey = await createCityJourneys(sections, {
      isCurrent: () => version === token,
    });
    if (version !== token) {
      journey.dispose();
      return;
    }
    cityJourney = journey;
  } catch (error) {
    if (version !== token) return;
    for (const section of sections) section.dataset.fallback = "true";
    console.warn(
      "Mahalle sahnesi yerine oyun görseli kullanılıyor:",
      error.message,
    );
  }
}
