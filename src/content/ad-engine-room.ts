import plainChatgpt from "@/assets/aer/plain-chatgpt.webp";
import excelExport from "@/assets/aer/excel-export.webp";
import excelFormula from "@/assets/aer/excel-formula.webp";
import excelBeach from "@/assets/aer/excel-beach.webp";
import sofaCloth from "@/assets/aer/sofa-cloth.webp";
import sofaDog from "@/assets/aer/sofa-dog.webp";
import cleanBurner from "@/assets/aer/clean-burner.webp";
import cleanOven from "@/assets/aer/clean-oven.webp";
import mugPeel from "@/assets/aer/mug-peel.webp";
import mugShelf from "@/assets/aer/mug-shelf.webp";
import motorBarn from "@/assets/aer/motor-barn.webp";
import motorMovie from "@/assets/aer/motor-movie.webp";
import motorVacancy from "@/assets/aer/motor-vacancy.webp";
import motorLot from "@/assets/aer/motor-lot.webp";
import motorNeighbors from "@/assets/aer/motor-neighbors.webp";
import motorLake from "@/assets/aer/motor-lake.webp";
import motorDad from "@/assets/aer/motor-dad.webp";
import nails1 from "@/assets/aer/nails-1.webp";
import nails2 from "@/assets/aer/nails-2.webp";
import nails3 from "@/assets/aer/nails-3.webp";
import nails4 from "@/assets/aer/nails-4.webp";

/*
 * The examples and the results on /ad-engine-room.
 *
 * EXAMPLES. The Excel course, the sofa covers, the cleaning company and the mugs are made up, and the page says so; what the
 * system answered about them is real (2 January 2027, the Angle Finder's own runs), and so are the complaints, read on the pages it
 * gave as sources. Their pictures were drawn with Muse Image 2 from those angles. The ChatGPT ad is the first answer of OpenAI's own
 * models (gpt-6.3-astra and gpt-image-2) to one plain sentence, that day. The Motor Portraits ads came out of his ad studio on 31 December 2026.
 *
 * RESULTS are his own store's, pulled live on 2 January 2027 for 1 July to 31 December 2026: sales and orders from Shopify, ads from
 * Meta and Google. The store goes by its alias only (sci-fi crew portrait store): never its name, its franchise or its pictures.
 * Most of its best-selling ads are older than the studio, so the page says that they taught the system, never that it made them.
 * Pull every figure again before changing one, and change the homepage with it (Hero.tsx, CaseStudies.tsx).
 */
type Ad = { img: string; alt: string; title: string; body: string };

export const chatgpt = {
  img: plainChatgpt,
  alt: "A green and white advert headed Excel course for accountants, with a laptop, four icons, a price badge and a list of benefits",
  opens: "Are you tired of spending hours on spreadsheets, repetitive calculations, and manual reports?",
  faults: [
    "It never asked who the accountants are or what they've already tried.",
    "Any Excel course could run it, including the cheaper ones.",
    "It promises lifetime access. Nobody told it that.",
  ],
};

export const tried = [
  { what: "Free tutorials", failed: "They show the steps. Then you open your own sheet and freeze." },
  { what: "A general course", failed: "The exercises didn't tie it all together, one student wrote." },
  { what: "Asking ChatGPT", failed: "The formula looks right, and somebody still has to check it." },
  { what: "The old monthly file", failed: "One company's had been wrong for a year before anybody noticed." },
];

export const course: Ad[] = [
  { img: excelExport, alt: "Advert: a tidy paper tray above a box bursting with receipts. Their file is tidy. Bring yours. Excel for accountants, on your own files", title: "For the one who watches tutorials", body: "Following along on somebody's tidy file doesn't show you what to do with yours." },
  { img: excelFormula, alt: "Advert: a till roll with two rows cut out beside a fountain pen. No error. Neat total. Two rows missing. Excel for accountants", title: "For the one who asks AI for formulas", body: "AI can write the formula, but it's your name under the figure." },
  { img: excelBeach, alt: "Advert: a phone on a beach towel with the message: Which tab do I paste the bank file into? Day two of your holiday. Excel for accountants", title: "For the one nobody can replace", body: "If only you can run the month-end file, you never really leave the office." },
];

export const hero: { img: string; alt: string }[] = [
  { img: motorMovie, alt: "Advert styled as a 1980s video box: Starring Dad's truck. The hero of your childhood, painted on canvas" },
  { img: cleanOven, alt: "Advert seen from inside a clean oven: a landlord peers in. He will look in here. Move-out cleaning in Riga" },
  { img: sofaDog, alt: "Advert: a big dog lies on a green sofa under a sign that says no dogs on the sofa. He did not agree. Washable stretch sofa covers" },
  { img: excelBeach, alt: course[2].alt },
];

/** One ad from start to finish: what the studio wrote down for it, in its own words or shorter. */
export const barn = {
  img: motorBarn,
  alt: "Advert in an old barn: Best in Barn, your old truck, painted on canvas, with a blue ribbon beside the portrait",
  parts: [
    ["Who buys", "A man with an old truck he will never sell."],
    ["His reason", "He has always thought that faded paint deserved a ribbon."],
    ["The picture", "A county fair poster, printed on the boards of a barn. No people, so he puts himself there."],
    ["The text", "Five versions. One of them starts: \"The judging was brief. There was one entry.\""],
    ["The check", "A second AI, which hadn't made it, gave it 92 out of 100. After that it came to me for a yes."],
  ] as [string, string][],
};

export const motor: Ad[] = [
  { img: motorMovie, alt: hero[0].alt, title: "For the grown-up child", body: "Other kids had action heroes on TV. They had Dad's pickup." },
  { img: motorLot, alt: "Advert in an empty car park at dusk: You park way out here. Cars loved like yours get a portrait", title: "For the careful owner", body: "He walks 200 yards to keep a shopping cart away from his paint. Somebody finally calls that love." },
  { img: motorVacancy, alt: "Advert with a red neon motel sign over a leather couch: Vacancy over the couch. Your motorcycle, painted on canvas", title: "For the rider", body: "His bike has slept outside a lot of motels. It's time it got the best spot in the house." },
  { img: motorNeighbors, alt: "Advert: a driveway photo beside the finished portrait. What the neighbors see. What you see. Your car, painted on canvas", title: "For the proud owner", body: "Everybody else walks past an old car. He never did." },
  { img: motorLake, alt: "Advert: Lake season, all winter. Your boat, painted on canvas", title: "For the boat owner", body: "The boat spends the winter under a cover, and so does his mood." },
  { img: motorDad, alt: "Advert: Hold for Dad. His truck's portrait, yours to claim", title: "For the one who buys for Dad", body: "He says he doesn't need anything. He has never said that about the truck." },
];

export const nails = {
  imgs: [nails1, nails2, nails3, nails4],
  alts: [
    "Card 1: Three kids. So why did Dad hang four nails?",
    "Card 2: The fourth came on every family vacation.",
    "Card 3: She's 40. Dad still washes her every Sunday.",
    "Card 4: Dad's favorite. The family wagon, painted on canvas.",
  ],
};

export const others: { name: string; found: string; ads: [Ad, Ad] }[] = [
  {
    name: "Washable sofa covers",
    found: "People scrub at a mark until it's bigger than before. \"I tried getting it out as you can see it got worse,\" one of them wrote.",
    ads: [
      { img: sofaCloth, alt: "Advert: half a stained beige sofa, half the same sofa in a red stretch cover. Put the cloth down. Stretch sofa covers that go in the wash", title: "Stop scrubbing", body: "You don't have to get a stain out to stop seeing it." },
      { img: sofaDog, alt: hero[2].alt, title: "The dog is allowed back", body: "A rule nobody in the house was keeping anyway." },
    ],
  },
  {
    name: "Home cleaning in Riga",
    found: "A family paid for a cleaning and then washed for five hours themselves. The radiators, the burners and the lamp had been left as they were.",
    ads: [
      { img: cleanBurner, alt: "Advert: a gloved hand lifts a burner off a clean hob and shows the dirt under it. Nice floor. Now lift a burner. Home cleaning in Riga, job by job", title: "The jobs that get skipped", body: "A shiny floor hides everything the cleaner didn't touch." },
      { img: cleanOven, alt: hero[1].alt, title: "Handing back the keys", body: "If you don't arrange the cleaning, somebody else will, and names the price." },
    ],
  },
  {
    name: "Handmade mugs",
    found: "The picture on a printed mug came off in the dishwasher. The shop sent a new one, and the picture came off that one too.",
    ads: [
      { img: mugPeel, alt: "Advert: a printed holiday mug with a peeling picture beside a blue glazed mug. The holiday photo left. The mug stayed. Handmade mugs, the colour is the glaze", title: "Nothing on it to peel", body: "A mug is bought for its looks, and the dishwasher decides how long they last." },
      { img: mugShelf, alt: "Advert: a shelf of ugly giveaway mugs with one handmade mug in front. How many of these did you choose? One handmade mug, picked by you", title: "The one you take first", body: "Most mugs in a cupboard got there by accident." },
    ],
  },
];

export const months: [string, number][] = [["Jul", 6380], ["Aug", 13032], ["Sep", 13820], ["Oct", 17813], ["Nov", 58906], ["Dec", 71202]];

/** 707 Meta ads that got any money: the ten best brought 62% of 2,623 sales; 540 sold nothing and took $3,479 of $57,342. */
export const ads707 = { top: 10, sold: 157, none: 540 };

export const lessons: { ad: string; sales: number; cost?: string; back?: string; rule: string }[] = [
  { ad: "A buyer holding the portrait, with a Christmas offer", sales: 415, cost: "$21.56", back: "$3.00", rule: "Show a real buyer with the product in their hands." },
  { ad: "A walk up to the wall, filmed through the buyer's eyes", sales: 308, cost: "$20.00", back: "$3.03", rule: "Test a winner again in every shop. This one brought my other stores three sales." },
  { ad: "The photo they send next to the portrait they get", sales: 173, cost: "$19.63", back: "$2.69", rule: "Show both ends of the promise in one picture." },
  { ad: "A plain phone photo from a buyer", sales: 137, cost: "$13.03", back: "$3.43", rule: "Try the unpolished one too. This had the lowest cost per sale of the five." },
  { ad: "Eight buyers' portraits to swipe through", sales: 122, cost: "$16.49", back: "$3.62", rule: "Show the range, so people find somebody like them." },
  { ad: "A picture with the words \"better than I expected\"", sales: 2, rule: "Judge an ad by its sales. This one had the best click rate of them all." },
];
