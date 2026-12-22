/**
 * Saytdagi (corp_front) soxta katalog bilan bir xil manba: admin demo bazasi shundan quriladi.
 * Backend ulanganda bu fayl o'chiriladi.
 */
import { toCyrillic } from "@/i18n/translit";
import type { LocalizedText } from "@/i18n/types";

function tx(uz: string, ru: string, en: string): LocalizedText {
  return { uz, "uz-Cyrl": toCyrillic(uz), ru, en };
}

export function img(id: string, w = 800) {
  return `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop`;
}

export type GenderSlug = "female" | "male" | "kids";
export type SeasonSlug = "winter" | "spring" | "summer" | "autumn";

export interface Gender {
  slug: GenderSlug;
  name: LocalizedText;
  image: string;
}

export interface AgeCategory {
  slug: string;
  gender: GenderSlug;
  name: LocalizedText;
  minMonths: number;
  maxMonths: number;
}

export interface Season {
  slug: SeasonSlug;
  name: LocalizedText;
  image: string;
}

export interface ClothingType {
  slug: string;
  name: LocalizedText;
}

export interface ProductFile {
  name: string;
  type: "Pdf" | "Image";
  pages: number;
  sizeKb: number;
}

export interface Product {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  price: number;
  sizeRange: string;
  age: string;
  type: string;
  seasons: SeasonSlug[];
  images: string[];
  files: ProductFile[];
  views: number;
  createdAt: string;
}

export const GENDERS: Gender[] = [
  { slug: "female", name: tx("Ayollar", "Женщинам", "Women"), image: img("1752794673269-dc356838c5fd", 700) },
  { slug: "male", name: tx("Erkaklar", "Мужчинам", "Men"), image: img("1617137968427-85924c800a22", 700) },
  { slug: "kids", name: tx("Bolalar", "Детям", "Kids"), image: img("1503944583220-79d8926ad5e2", 700) },
];

const Y = 12; // oy
export const AGE_CATEGORIES: AgeCategory[] = [
  { slug: "f-teen", gender: "female", name: tx("Qizlar (12–17)", "Девушки (12–17)", "Teen girls (12–17)"), minMonths: 12 * Y, maxMonths: 17 * Y },
  { slug: "f-young", gender: "female", name: tx("Yosh ayollar (18–30)", "Молодые (18–30)", "Young women (18–30)"), minMonths: 18 * Y, maxMonths: 30 * Y },
  { slug: "f-adult", gender: "female", name: tx("Ayollar (30–50)", "Женщины (30–50)", "Women (30–50)"), minMonths: 30 * Y, maxMonths: 50 * Y },
  { slug: "f-senior", gender: "female", name: tx("50 yoshdan katta", "Старше 50", "50+"), minMonths: 50 * Y, maxMonths: 99 * Y },
  { slug: "m-teen", gender: "male", name: tx("O'smirlar (12–17)", "Подростки (12–17)", "Teen boys (12–17)"), minMonths: 12 * Y, maxMonths: 17 * Y },
  { slug: "m-young", gender: "male", name: tx("Yigitlar (18–30)", "Молодые (18–30)", "Young men (18–30)"), minMonths: 18 * Y, maxMonths: 30 * Y },
  { slug: "m-adult", gender: "male", name: tx("Erkaklar (30–50)", "Мужчины (30–50)", "Men (30–50)"), minMonths: 30 * Y, maxMonths: 50 * Y },
  { slug: "m-senior", gender: "male", name: tx("50 yoshdan katta", "Старше 50", "50+"), minMonths: 50 * Y, maxMonths: 99 * Y },
  { slug: "k-baby", gender: "kids", name: tx("Chaqaloqlar (0–1)", "Малыши (0–1)", "Babies (0–1)"), minMonths: 0, maxMonths: Y },
  { slug: "k-toddler", gender: "kids", name: tx("1–3 yosh", "1–3 года", "1–3 years"), minMonths: Y, maxMonths: 3 * Y },
  { slug: "k-pre", gender: "kids", name: tx("3–7 yosh", "3–7 лет", "3–7 years"), minMonths: 3 * Y, maxMonths: 7 * Y },
  { slug: "k-school", gender: "kids", name: tx("7–12 yosh", "7–12 лет", "7–12 years"), minMonths: 7 * Y, maxMonths: 12 * Y },
];

export const SEASONS: Season[] = [
  { slug: "winter", name: tx("Qish", "Зима", "Winter"), image: img("1614093643263-7ebf3d099724", 600) },
  { slug: "spring", name: tx("Bahor", "Весна", "Spring"), image: img("1556066138-cfac27159329", 600) },
  { slug: "summer", name: tx("Yoz", "Лето", "Summer"), image: img("1705518072779-eaf101a185a4", 600) },
  { slug: "autumn", name: tx("Kuz", "Осень", "Autumn"), image: img("1760883956955-31d8adb4e6d9", 600) },
];

export const CLOTHING_TYPES: ClothingType[] = [
  { slug: "dress", name: tx("Ko'ylak", "Платье", "Dress") },
  { slug: "shirt", name: tx("Erkaklar ko'ylagi", "Рубашка", "Shirt") },
  { slug: "blouse", name: tx("Bluzka", "Блузка", "Blouse") },
  { slug: "pants", name: tx("Shim", "Брюки", "Trousers") },
  { slug: "jacket", name: tx("Kurtka", "Куртка", "Jacket") },
  { slug: "coat", name: tx("Palto", "Пальто", "Coat") },
  { slug: "suit", name: tx("Kostyum", "Костюм", "Suit") },
  { slug: "tshirt", name: tx("Futbolka", "Футболка", "T-shirt") },
  { slug: "sweater", name: tx("Sviter va trikotaj", "Свитер и трикотаж", "Knitwear") },
  { slug: "abaya", name: tx("Abaya", "Абая", "Abaya") },
  { slug: "skirt", name: tx("Yubka", "Юбка", "Skirt") },
  { slug: "hoodie", name: tx("Xudi", "Худи", "Hoodie") },
];

function files(slug: string, pages: number): ProductFile[] {
  return [
    { name: `${slug}-lekalo.pdf`, type: "Pdf", pages, sizeKb: 380 + pages * 64 },
    { name: `${slug}-yoriqnoma.pdf`, type: "Pdf", pages: 4, sizeKb: 920 },
    { name: `${slug}-bichish-sxemasi.jpg`, type: "Image", pages: 1, sizeKb: 640 },
  ];
}

type Seed = Omit<Product, "id" | "files"> & { pages: number };

const W: SeasonSlug = "winter", SP: SeasonSlug = "spring", SU: SeasonSlug = "summer", AU: SeasonSlug = "autumn";
const ALL = [W, SP, SU, AU];

function p(
  slug: string, price: number, sizeRange: string, age: string, type: string, seasons: SeasonSlug[],
  images: string[], views: number, createdAt: string, pages: number, name: LocalizedText, description: LocalizedText,
): Seed {
  return { slug, price, sizeRange, age, type, seasons, images, views, createdAt, pages, name, description };
}

const SEEDS: Seed[] = [
  // ---------------- AYOLLAR (yopiq, uzun kiyimlar) ----------------
  p("ayollar-bej-abaya", 119000, "42–56", "f-adult", "abaya", [SP, SU, AU], ["1760083545495-b297b1690672"], 2640, "2026-12-21", 20,
    tx("Bej abaya, kashtali", "Бежевая абая с вышивкой", "Beige embroidered abaya"),
    tx("Tik siluetli, yenglari keng uzun abaya. Old qismi va yenglarida kashta uchun alohida detal berilgan.",
      "Длинная абая прямого силуэта с широкими рукавами. Детали под вышивку на полочке и рукавах даны отдельно.",
      "A long straight-cut abaya with wide sleeves, with separate pieces for front and sleeve embroidery.")),
  p("ayollar-kulrang-abaya", 99000, "42–54", "f-young", "abaya", ALL, ["1752794673269-dc356838c5fd"], 1980, "2026-12-14", 16,
    tx("Kundalik kulrang abaya", "Повседневная серая абая", "Everyday grey abaya"),
    tx("Har kuni kiyish uchun yengil, erkin abaya. Krep va shtapel matolar uchun mos.",
      "Лёгкая свободная абая на каждый день. Подходит для крепа и штапеля.",
      "A light, loose abaya for everyday wear. Works with crepe and rayon.")),
  p("ayollar-toq-kok-abaya", 109000, "40–52", "f-young", "abaya", [SP, AU], ["1762605135326-5c4bcc5ef006"], 1450, "2026-11-30", 18,
    tx("To'q ko'k ochiq abaya", "Тёмно-синяя распашная абая", "Navy open-front abaya"),
    tx("Ichidan ko'ylak bilan kiyiladigan ochiq old abaya. Yoqasi va yeng uchlari qaytarma.",
      "Распашная абая, носится поверх платья. Воротник и низ рукавов с отворотами.",
      "An open-front abaya worn over a dress, with a turned-back collar and cuffs.")),
  p("ayollar-uzun-yengil-palto", 129000, "42–54", "f-adult", "coat", [SP, AU], ["1762605135376-ae5af70a5628"], 1720, "2026-12-09", 24,
    tx("Uzun yengil palto", "Длинное лёгкое пальто", "Long light coat"),
    tx("To'piqqacha uzun, belbog'li yengil palto. Bahor va kuz uchun, astar ixtiyoriy.",
      "Лёгкое пальто в пол с поясом. Для весны и осени, подкладка по желанию.",
      "A floor-length belted light coat for spring and autumn; lining optional.")),
  p("ayollar-qora-abaya-oq-bezak", 139000, "42–56", "f-adult", "abaya", ALL, ["1772474557170-4818d01d7bca"], 2210, "2026-12-03", 22,
    tx("Qora abaya, oq bezakli", "Чёрная абая с белой отделкой", "Black abaya with white trim"),
    tx("Bort bo'ylab kontrast bezakli klassik qora abaya. Bezak tasmasi uchun alohida lekalo bor.",
      "Классическая чёрная абая с контрастной отделкой по борту. Лекало отделочной полосы прилагается.",
      "A classic black abaya with contrast trim along the front edge; trim pattern included.")),
  p("ayollar-kashtali-qora-abaya", 149000, "42–56", "f-senior", "abaya", ALL, ["1772474511860-9cef46d98ea6", "1772474500365-c2c520545f44"], 1890, "2026-11-22", 24,
    tx("Kashtali qora abaya", "Чёрная абая с вышивкой", "Black embroidered abaya"),
    tx("Tantanali kunlar uchun kashtali abaya. Yeng uchlari to'r bilan bezatiladi.",
      "Нарядная абая с вышивкой для торжеств. Низ рукавов отделывается кружевом.",
      "An embroidered abaya for special occasions, with lace-trimmed cuffs.")),
  p("ayollar-qora-uzun-koylak", 89000, "40–52", "f-young", "dress", [AU, W], ["1591089079607-73a2d0343394"], 2380, "2026-11-12", 16,
    tx("Qora uzun ko'ylak", "Чёрное длинное платье", "Black long dress"),
    tx("Uzun yengli, to'piqqacha yopiq ko'ylak. Ro'mol bilan kiyishga mos, belida burma.",
      "Закрытое платье в пол с длинным рукавом и сборкой по талии. Хорошо сочетается с платком.",
      "A modest floor-length dress with long sleeves and a gathered waist; pairs well with a headscarf.")),
  p("ayollar-oq-bluzka", 45000, "40–52", "f-teen", "blouse", [SP, SU], ["1585728748176-455ac5eed962"], 1340, "2026-10-28", 8,
    tx("Uzun yengli oq bluzka", "Белая блузка с длинным рукавом", "White long-sleeve blouse"),
    tx("Erkin bichimli, uzun yengli bluzka. Maktab va kundalik kiyim uchun oddiy lekalo.",
      "Блузка свободного кроя с длинным рукавом. Простое лекало для школы и на каждый день.",
      "A loose long-sleeve blouse, a simple pattern for school and everyday wear.")),
  p("ayollar-gulli-uzun-koylak", 69000, "40–50", "f-teen", "dress", [SP, SU], ["1640154852340-9de73a0643a8"], 1610, "2026-12-17", 14,
    tx("Gulli uzun ko'ylak", "Длинное платье в цветочек", "Long floral dress"),
    tx("Yengil gulli matodan uzun ko'ylak, yenglari uzun va keng. Yoz uchun qulay.",
      "Длинное платье из лёгкой ткани в цветочек с длинными широкими рукавами. Удобно летом.",
      "A long dress in light floral fabric with long, wide sleeves. Comfortable in summer.")),
  p("ayollar-belbogli-palto", 149000, "42–56", "f-adult", "coat", [AU, W, SP], ["1539533113208-f6df8cc8b543", "1539533018447-63fcce2678e3"], 2050, "2026-12-19", 28,
    tx("Belbog'li klassik palto", "Классическое пальто с поясом", "Classic belted coat"),
    tx("Tizzadan pastgacha uzun, belbog'li palto. Astar, cho'ntak va yoqa lekalolari to'liq.",
      "Пальто ниже колена с поясом. Полный комплект лекал подкладки, карманов и воротника.",
      "A below-the-knee belted coat with a full set of lining, pocket and collar pieces.")),
  p("ayollar-katak-palto", 139000, "42–54", "f-young", "coat", [AU, W], ["1485968579580-b6d095142e6e"], 1890, "2026-11-18", 26,
    tx("Katak naqshli palto", "Пальто в клетку", "Checked coat"),
    tx("To'g'ri siluetli katak palto. Jun va kashemir matolar uchun.",
      "Пальто в клетку прямого силуэта. Для шерсти и кашемира.",
      "A straight-cut checked coat for wool and cashmere.")),
  p("ayollar-trikotaj-sviter", 49000, "42–54", "f-adult", "sweater", [AU, W], ["1773747310662-e7cc9e681226"], 1270, "2026-10-20", 7,
    tx("Erkin trikotaj sviter", "Свободный трикотажный свитер", "Loose knit sweater"),
    tx("Tushirilgan yelkali issiq sviter. Trikotaj mato bilan ishlashni o'rganish uchun yaxshi.",
      "Тёплый свитер со спущенным плечом. Хорош для знакомства с трикотажем.",
      "A warm drop-shoulder sweater, good for learning to sew with knits.")),
  p("ayollar-naqshli-kardigan", 55000, "44–56", "f-senior", "sweater", [AU, SP], ["1758981400298-78cd18eb6793"], 980, "2026-10-12", 8,
    tx("Naqshli kardigan", "Кардиган с узором", "Patterned cardigan"),
    tx("Tugmali, uzun yengli kardigan. Yoqa qismidagi naqsh uchun alohida detal.",
      "Кардиган на пуговицах с длинным рукавом. Кокетка с узором дана отдельной деталью.",
      "A button-up long-sleeve cardigan with a separate patterned yoke piece.")),
  p("ayollar-trikotaj-poncho", 0, "42–56", "f-adult", "sweater", [AU, W], ["1434389677669-e08b4cac3105"], 4310, "2026-12-05", 6,
    tx("Trikotaj poncho", "Трикотажное пончо", "Knit poncho"),
    tx("Boshlovchilar uchun eng oson lekalo: bitta detal, bir necha chok. Issiq trikotajdan tikiladi.",
      "Самое простое лекало для начинающих: одна деталь и несколько швов. Из тёплого трикотажа.",
      "The easiest pattern for beginners: one piece and a few seams, in warm knit fabric.")),
  p("ayollar-kechki-uzun-koylak", 99000, "42–52", "f-adult", "dress", [AU, W], ["1668028554553-f83cac89ce0f"], 1530, "2026-11-08", 20,
    tx("Kechki uzun ko'ylak", "Вечернее длинное платье", "Long evening dress"),
    tx("Uzun yengli, yopiq yoqali kechki ko'ylak. Etagi keng, to'piqqacha.",
      "Вечернее платье с длинным рукавом и закрытым воротом. Широкая юбка в пол.",
      "An evening dress with long sleeves, a high neckline and a full floor-length skirt.")),
  p("ayollar-naqshli-uzun-koylak", 79000, "40–52", "f-young", "dress", [SP, SU], ["1762376128087-bc29c6df08c0"], 1180, "2026-10-05", 16,
    tx("Naqshli uzun ko'ylak", "Длинное платье с узором", "Long patterned dress"),
    tx("Erkin bichimli uzun ko'ylak, yenglari keng. Yengil shoyi va shtapel uchun.",
      "Длинное платье свободного кроя с широкими рукавами. Для лёгкого шёлка и штапеля.",
      "A loose long dress with wide sleeves for light silk and rayon.")),
  p("ayollar-plisse-uzun-yubka", 0, "40–52", "f-teen", "skirt", [SP, AU], ["1552874869-5c39ec9288dc"], 3570, "2026-11-26", 5,
    tx("Plisse uzun yubka", "Длинная юбка плиссе", "Long pleated skirt"),
    tx("Rezinkali belli uzun yubka, tikish juda oson. Boshlovchilar uchun tekin lekalo.",
      "Длинная юбка на резинке, шьётся очень просто. Бесплатное лекало для начинающих.",
      "A long elastic-waist skirt that is very easy to sew. A free pattern for beginners.")),

  // ---------------- ERKAKLAR ----------------
  p("erkaklar-chinos-shim", 55000, "44–56", "m-young", "pants", [SP, SU, AU], ["1473966968600-fa801b869a1a"], 2210, "2026-12-10", 12,
    tx("Chinos shim", "Брюки чинос", "Chino trousers"),
    tx("Kundalik chinos: yon va orqa cho'ntaklar, zamok. Gabardin va paxta uchun.",
      "Повседневные чиносы: боковые и задний карманы, молния. Для габардина и хлопка.",
      "Everyday chinos with side and back pockets and a zip fly. For gabardine and cotton.")),
  p("erkaklar-charm-kurtka", 129000, "46–58", "m-adult", "jacket", [SP, AU], ["1487222477894-8943e31ef7b2"], 1670, "2026-11-20", 24,
    tx("Charm kurtka", "Кожаная куртка", "Leather jacket"),
    tx("Klassik erkaklar charm kurtkasi. Eko-charm va zamsh uchun moslashtirilgan.",
      "Классическая мужская кожаная куртка, адаптирована под экокожу и замшу.",
      "A classic men's leather jacket adapted for faux leather and suede.")),
  p("erkaklar-bayker-kurtka", 119000, "44–56", "m-young", "jacket", [SP, AU], ["1520975954732-35dd22299614"], 1980, "2026-12-15", 22,
    tx("Bayker kurtka", "Косуха", "Biker jacket"),
    tx("Qiyshiq zamokli bayker kurtka. Yoqa va manjetlar alohida detal.",
      "Косуха с косой молнией. Воротник и манжеты даны отдельно.",
      "A biker jacket with an asymmetric zip; collar and cuffs are separate pieces.")),
  p("erkaklar-bomber", 89000, "42–54", "m-teen", "jacket", [SP, AU], ["1591047139829-d91aecb6caea"], 2450, "2026-10-30", 16,
    tx("Bomber kurtka", "Бомбер", "Bomber jacket"),
    tx("Rezinkali manjet va etakli bomber. O'smirlar orasida mashhur model.",
      "Бомбер с трикотажными манжетами и низом. Популярен у подростков.",
      "A bomber with ribbed cuffs and hem, popular with teens.")),
  p("erkaklar-klassik-koylagi", 65000, "38–46", "m-adult", "shirt", ALL, ["1596755094514-f87e34085b2c", "1602810318383-e386cc2a3ccf"], 3120, "2026-11-25", 14,
    tx("Klassik erkaklar ko'ylagi", "Классическая мужская рубашка", "Classic men's shirt"),
    tx("Ofis va kundalik uchun klassik ko'ylak: qaytarma yoqa, manjet, ikki xil uzunlik.",
      "Классическая рубашка: отложной воротник, манжеты, две длины.",
      "A classic shirt with a turn-down collar, cuffs and two lengths.")),
  p("erkaklar-klassik-kostyum", 149000, "46–58", "m-adult", "suit", [AU, W, SP], ["1617137968427-85924c800a22"], 1410, "2026-12-21", 32,
    tx("Ko'k klassik kostyum", "Синий классический костюм", "Blue classic suit"),
    tx("Pidjak va shimdan iborat kostyum. Astar, bort va cho'ntaklar lekalosi to'liq.",
      "Костюм из пиджака и брюк. Полный комплект лекал подкладки, борта и карманов.",
      "A two-piece suit with a full set of lining, facing and pocket pieces.")),
  p("erkaklar-bazaviy-futbolka", 39000, "44–58", "m-young", "tshirt", [SU], ["1622519407650-3df9883f76a5", "1583743814966-8936f5b7be1a"], 3560, "2026-12-08", 6,
    tx("Bazaviy futbolka", "Базовая футболка", "Basic T-shirt"),
    tx("Har bir garderobda bo'ladigan oddiy futbolka. Kulirka va interlok uchun.",
      "Базовая футболка для каждого гардероба. Для кулирки и интерлока.",
      "The basic tee every wardrobe needs. For single jersey and interlock.")),
  p("erkaklar-oversize-futbolka", 0, "42–54", "m-teen", "tshirt", [SU], ["1576566588028-4147f3842f27"], 5020, "2026-11-10", 5,
    tx("Oversize futbolka", "Футболка оверсайз", "Oversized T-shirt"),
    tx("Tushirilgan yelkali keng futbolka. Birinchi tikish tajribasi uchun ideal.",
      "Свободная футболка со спущенным плечом. Идеальна для первого опыта шитья.",
      "A loose dropped-shoulder tee, ideal for your first sewing project.")),
  p("erkaklar-zamsh-kurtka", 119000, "46–58", "m-adult", "jacket", [SP, AU], ["1776843370483-4f793bc14739"], 1240, "2026-12-18", 22,
    tx("Zamsh kurtka", "Замшевая куртка", "Suede jacket"),
    tx("Tugmali, ko'krak cho'ntakli zamsh kurtka. Sun'iy zamsh uchun ham mos.",
      "Замшевая куртка на пуговицах с нагрудными карманами. Подходит и для искусственной замши.",
      "A button-up suede jacket with chest pockets; also suits faux suede.")),
  p("erkaklar-qora-kostyum", 139000, "44–56", "m-young", "suit", ALL, ["1618886614638-80e3c103d31a"], 1760, "2026-12-01", 30,
    tx("Qora slim kostyum", "Чёрный приталенный костюм", "Black slim suit"),
    tx("Tanaga yaqin bichimli zamonaviy kostyum. To'y va tadbirlar uchun.",
      "Современный приталенный костюм для свадеб и мероприятий.",
      "A modern slim-fit suit for weddings and events.")),
  p("erkaklar-kollej-kurtka", 95000, "42–54", "m-teen", "jacket", [SP, AU], ["1771310972800-f4878291b231"], 1390, "2026-11-15", 18,
    tx("Kollej kurtkasi", "Куртка в стиле колледж", "Varsity jacket"),
    tx("Kontrast yengli kollej uslubidagi kurtka. Rezinkali yoqa, manjet va etak.",
      "Куртка в студенческом стиле с контрастными рукавами и трикотажной отделкой.",
      "A varsity-style jacket with contrast sleeves and ribbed collar, cuffs and hem.")),
  p("erkaklar-yengil-kurtka", 99000, "44–56", "m-young", "jacket", [SP, AU], ["1617114919297-3c8ddb01f599"], 1580, "2026-10-25", 18,
    tx("Yengil kuzgi kurtka", "Лёгкая осенняя куртка", "Light autumn jacket"),
    tx("Zamokli, ko'krak cho'ntakli yengil kurtka. Gabardin va paxta uchun.",
      "Лёгкая куртка на молнии с нагрудными карманами. Для габардина и хлопка.",
      "A light zip jacket with chest pockets for gabardine and cotton.")),
  p("erkaklar-klassik-shim", 59000, "44–58", "m-adult", "pants", ALL, ["1618001789159-ffffe6f96ef2"], 1320, "2026-10-18", 12,
    tx("Klassik baland belli shim", "Классические брюки с высокой посадкой", "Classic high-waist trousers"),
    tx("Baland belli, burmali klassik shim. Podtyajka tugmalari uchun joy belgilangan.",
      "Классические брюки с высокой посадкой и защипами. Отмечены места для пуговиц подтяжек.",
      "Pleated high-waist trousers with marked positions for brace buttons.")),
  p("erkaklar-jinsi-kurtka", 89000, "44–56", "m-young", "jacket", [SP, AU], ["1611312449408-fcece27cdbb7"], 2140, "2026-12-12", 18,
    tx("Jinsi kurtka", "Джинсовая куртка", "Denim jacket"),
    tx("Klassik jinsi kurtka: ko'krak cho'ntaklari, qopqoqlar va bel tasmasi.",
      "Классическая джинсовая куртка: нагрудные карманы с клапанами и пояс.",
      "A classic denim jacket with flap chest pockets and a waistband.")),
  p("erkaklar-parka", 135000, "46–58", "m-adult", "jacket", [W, AU], ["1548883354-94bcfe321cbb"], 1690, "2026-11-28", 26,
    tx("Kapyushonli parka", "Парка с капюшоном", "Hooded parka"),
    tx("Uzaytirilgan, kapyushonli qishki parka. Utepliteli va astar lekalosi bilan.",
      "Удлинённая зимняя парка с капюшоном. С лекалами утеплителя и подкладки.",
      "A longer winter parka with a hood, including insulation and lining pieces.")),
  p("erkaklar-katak-pidjak", 129000, "48–60", "m-senior", "suit", [AU, W], ["1598915850252-fb07ad1e6768"], 870, "2026-10-08", 24,
    tx("Katak pidjak", "Пиджак в клетку", "Checked blazer"),
    tx("Klassik bichimli katak pidjak. Katta o'lchamlar uchun moslashtirilgan.",
      "Пиджак в клетку классического кроя, адаптирован для больших размеров.",
      "A classic checked blazer adapted for larger sizes.")),
  p("erkaklar-trikotaj-sviter", 49000, "46–58", "m-adult", "sweater", [AU, W], ["1611312449297-a69dc9c3987b"], 1450, "2026-11-05", 7,
    tx("Trikotaj sviter", "Трикотажный свитер", "Knit sweater"),
    tx("Dumaloq yoqali issiq sviter. Trikotaj va flis uchun.",
      "Тёплый свитер с круглым вырезом. Для трикотажа и флиса.",
      "A warm crew-neck sweater for knits and fleece.")),
  p("erkaklar-v-yoqali-jemper", 52000, "48–60", "m-senior", "sweater", [AU, W, SP], ["1599032909736-0155c1d43a6c"], 920, "2026-09-28", 7,
    tx("V yoqali jemper", "Джемпер с V-вырезом", "V-neck jumper"),
    tx("Ko'ylak ustidan kiyiladigan klassik jemper. Ingichka trikotaj uchun.",
      "Классический джемпер поверх рубашки. Для тонкого трикотажа.",
      "A classic jumper to wear over a shirt, for fine knits.")),
  p("erkaklar-gulf-sviter", 45000, "44–56", "m-young", "sweater", [W, AU], ["1642886512785-b5fee9faad7f"], 1680, "2026-12-06", 6,
    tx("Baland yoqali sviter (gulf)", "Водолазка", "Turtleneck"),
    tx("Tanaga yaqin baland yoqali sviter. Elastik trikotaj uchun.",
      "Облегающая водолазка для эластичного трикотажа.",
      "A close-fitting turtleneck for stretch knits.")),
  p("erkaklar-oversize-xudi", 59000, "44–58", "m-teen", "hoodie", [AU, W, SP], ["1688111421205-a0a85415b224"], 2890, "2026-12-16", 9,
    tx("Oversize xudi", "Худи оверсайз", "Oversized hoodie"),
    tx("Kapyushonli keng xudi, old cho'ntak bilan. Futer va flis uchun.",
      "Свободное худи с капюшоном и карманом-кенгуру. Для футера и флиса.",
      "A loose hoodie with a kangaroo pocket, for French terry and fleece.")),

  // ---------------- BOLALAR ----------------
  p("bolalar-futbolka", 29000, "98–128", "k-pre", "tshirt", [SU], ["1503944583220-79d8926ad5e2"], 1320, "2026-12-17", 5,
    tx("Bolalar futbolkasi", "Детская футболка", "Kids' T-shirt"),
    tx("Keng bo'yinli, yumshoq chokli bolalar futbolkasi. O'lchamlar bo'y bo'yicha.",
      "Детская футболка с широкой горловиной и мягкими швами. Размеры по росту.",
      "A kids' tee with a wide neckline and soft seams. Sized by height.")),
  p("qizcha-bluzka", 35000, "116–152", "k-school", "blouse", [SP, SU], ["1518831959646-742c3a14ebf7"], 980, "2026-11-05", 8,
    tx("Qizcha uchun bluzka", "Блузка для девочки", "Girl's blouse"),
    tx("Maktab va bayram uchun yengil bluzka, yoqa va yeng ikki variantda.",
      "Лёгкая блузка для школы и праздника, воротник и рукава в двух вариантах.",
      "A light blouse for school and special days, with two collar and sleeve options.")),
  p("bolalar-kardigan", 45000, "92–122", "k-pre", "sweater", [AU, W], ["1519238263530-99bdd11df2ea"], 1150, "2026-12-02", 9,
    tx("Bolalar kardigani", "Детский кардиган", "Kids' cardigan"),
    tx("Tugmali issiq kardigan, cho'ntaklari bilan. Trikotaj va flis uchun.",
      "Тёплый кардиган на пуговицах с карманами. Для трикотажа и флиса.",
      "A warm button-up cardigan with pockets, for knit and fleece.")),
  p("chaqaloq-futbolka", 0, "56–86", "k-baby", "tshirt", [SP, SU], ["1622290291468-a28f7a7dc6a8"], 3890, "2026-12-19", 4,
    tx("Chaqaloq futbolkasi", "Футболка для малыша", "Baby T-shirt"),
    tx("Yelkasi ochiladigan chaqaloq futbolkasi. Choklari tashqarida, teriga tegmaydi.",
      "Футболка для малыша с застёжкой на плече. Швы наружу, не натирают.",
      "A baby tee with a shoulder opening; outward seams won't rub the skin.")),
  p("bolalar-trikotaj-kurtka", 55000, "98–128", "k-pre", "jacket", [SP, AU], ["1529598993581-b025f3f79f9c"], 1240, "2026-11-24", 10,
    tx("Tugmali trikotaj kurtka", "Трикотажная куртка на пуговицах", "Button knit jacket"),
    tx("Yumshoq futerdan tugmali kurtka. Salqin bahor va kuz kunlari uchun.",
      "Куртка на пуговицах из мягкого футера для прохладной весны и осени.",
      "A button-up jacket in soft French terry for cool spring and autumn days.")),
  p("bolalar-qishki-kurtka", 85000, "92–128", "k-pre", "jacket", [W], ["1759473434572-64c4bfd8cb31"], 1870, "2026-12-11", 16,
    tx("Bolalar qishki kurtkasi", "Детская зимняя куртка", "Kids' winter jacket"),
    tx("Kapyushonli issiq kurtka, utepliteli va astari bilan. Yengi rezinkali.",
      "Тёплая куртка с капюшоном, утеплителем и подкладкой. Рукава на резинке.",
      "A warm hooded jacket with insulation, lining and elastic cuffs.")),
  p("bolalar-xudi", 39000, "116–152", "k-school", "hoodie", [SP, AU], ["1783995343924-437ff98c8e4f"], 1560, "2026-12-07", 7,
    tx("Bolalar xudisi", "Детское худи", "Kids' hoodie"),
    tx("Kapyushonli xudi, old cho'ntak bilan. Maktab yoshidagi bolalar uchun.",
      "Худи с капюшоном и карманом для детей школьного возраста.",
      "A hoodie with a front pocket for school-age kids.")),
  p("ogil-bola-kurtka", 69000, "92–122", "k-pre", "jacket", [SP, AU], ["1758782213532-bbb5fd89885e"], 890, "2026-10-22", 12,
    tx("O'g'il bola kurtkasi", "Куртка для мальчика", "Boy's jacket"),
    tx("Zamokli yengil kurtka, yoqasi tik. Paxta va gabardin uchun.",
      "Лёгкая куртка на молнии со стойкой. Для хлопка и габардина.",
      "A light zip jacket with a stand collar, for cotton and gabardine.")),
  p("qizcha-qizil-koylak", 59000, "104–146", "k-school", "dress", [AU, W, SP], ["1578897366846-358bb1c2412a", "1578897367107-2828e351c8a8"], 2310, "2026-12-20", 12,
    tx("Bayramona qizil ko'ylak", "Нарядное красное платье", "Red party dress"),
    tx("Uzun yengli, volanli bayramona ko'ylak. Etagi uch qavatli.",
      "Нарядное платье с длинным рукавом и воланами, трёхъярусная юбка.",
      "A long-sleeve party dress with ruffles and a three-tier skirt.")),
  p("qizcha-tyul-koylak", 55000, "98–128", "k-pre", "dress", [AU, W], ["1759313560255-0458c8f4e615"], 1720, "2026-11-29", 10,
    tx("Tyul etakli ko'ylak", "Платье с фатиновой юбкой", "Tulle skirt dress"),
    tx("Uzun yengli ko'ylak, etagi bir necha qavat tyuldan. Bayramlar uchun.",
      "Платье с длинным рукавом и многослойной юбкой из фатина. Для праздников.",
      "A long-sleeve dress with a layered tulle skirt for celebrations.")),
  p("qizcha-yozgi-sarafan", 32000, "80–104", "k-toddler", "dress", [SU], ["1611003967145-fb3960072424"], 1080, "2026-10-15", 6,
    tx("Yozgi sarafan", "Летний сарафан", "Summer pinafore dress"),
    tx("Kichkintoylar uchun yengil sarafan. Orqasida tugmalar, tikish oson.",
      "Лёгкий сарафан для малышей с пуговицами на спинке. Шьётся легко.",
      "A light pinafore for toddlers with back buttons. Easy to sew.")),
  p("chaqaloq-bodi", 0, "56–86", "k-baby", "tshirt", ALL, ["1622290319146-7b63df48a635"], 3240, "2026-11-19", 4,
    tx("Chaqaloq bodisi", "Боди для малыша", "Baby bodysuit"),
    tx("Pastdan knopkali chaqaloq bodisi. Yumshoq kulirka uchun, tekin lekalo.",
      "Боди для малыша с кнопками снизу. Для мягкой кулирки, бесплатное лекало.",
      "A baby bodysuit with bottom snaps, for soft jersey. A free pattern.")),
  p("chaqaloq-toplami", 49000, "56–80", "k-baby", "tshirt", ALL, ["1768693602418-260d828b878d"], 1460, "2026-12-13", 9,
    tx("Chaqaloq to'plami (5 detal)", "Комплект для новорождённого (5 вещей)", "Newborn set (5 pieces)"),
    tx("Bodi, shimcha, shapka, tirnoqcha va paypoq: tug'ruqxonaga to'liq to'plam lekalosi.",
      "Боди, ползунки, шапочка, царапки и носочки: полный комплект в роддом.",
      "Bodysuit, trousers, hat, mittens and socks: a complete going-home set.")),
  p("bolalar-jinsi-kurtka", 49000, "86–116", "k-toddler", "jacket", [SP, AU], ["1606841466616-795c2c8dec72"], 1130, "2026-11-02", 10,
    tx("Bolalar jinsi kurtkasi", "Детская джинсовая куртка", "Kids' denim jacket"),
    tx("Kichkintoylar uchun klassik jinsi kurtka, ko'krak cho'ntaklari bilan.",
      "Классическая джинсовая куртка для малышей с нагрудными карманами.",
      "A classic denim jacket for toddlers with chest pockets.")),
  p("qizcha-oq-bayram-koylak", 65000, "98–134", "k-pre", "dress", [SP, SU], ["1620774760711-caa4c94d683a"], 1940, "2026-12-04", 12,
    tx("Oq bayramona ko'ylak", "Белое нарядное платье", "White party dress"),
    tx("Keng etakli bayramona ko'ylak, beli lenta bilan. Atlas va to'r uchun.",
      "Нарядное платье с пышной юбкой и лентой по талии. Для атласа и кружева.",
      "A party dress with a full skirt and ribbon waist, for satin and lace.")),
  p("qizcha-malika-koylagi", 79000, "110–146", "k-school", "dress", [SP, SU], ["1618232468971-54188a224417"], 2560, "2026-11-16", 14,
    tx("Malika ko'ylagi", "Платье принцессы", "Princess dress"),
    tx("Puflangan yengli, ko'p qavatli etakli bayram ko'ylagi. Kashtali belbog' bilan.",
      "Праздничное платье с рукавами-фонариками, многослойной юбкой и вышитым поясом.",
      "A celebration dress with puff sleeves, a layered skirt and an embroidered belt.")),
  p("qizcha-gulli-koylak", 35000, "80–110", "k-toddler", "dress", [SU, SP], ["1562438995-20c8bc11d4a9"], 1010, "2026-10-10", 7,
    tx("Gulli yozgi ko'ylak", "Летнее платье в цветочек", "Floral summer dress"),
    tx("Yengil paxtadan kichkintoylar ko'ylagi, belida burma.",
      "Платье для малышей из лёгкого хлопка со сборкой по талии.",
      "A toddler dress in light cotton with a gathered waist.")),
];

export const PRODUCTS: Product[] = SEEDS.map(({ pages, images, ...rest }, i) => ({
  ...rest,
  id: String(i + 1),
  images: images.map((id) => img(id)),
  files: files(rest.slug, pages),
}));

/** Eng yangi 6 tasi "Yangi" belgisini oladi */
const NEW_IDS = new Set(
  [...PRODUCTS].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6).map((p) => p.id),
);

export const HERO_IMAGES = {
  rack: img("1490481651871-ab68de25d43d", 1200),
  coats: img("1512436991641-6745cdb1723f", 1200),
  flatlay: img("1525507119028-ed4c629a60a3", 1200),
};

// --- yordamchilar ---

export const isNew = (p: Product) => NEW_IDS.has(p.id);
export const ageOf = (slug: string) => AGE_CATEGORIES.find((a) => a.slug === slug)!;
export const typeOf = (slug: string) => CLOTHING_TYPES.find((c) => c.slug === slug)!;
export const genderOf = (p: Product) => ageOf(p.age).gender;
export const findProduct = (idOrSlug: string) => PRODUCTS.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
