// The Helios Library: reference pages, not marketing.
//
// Two rules, both inherited from the rest of the site:
// - No market statistic is published without a source and the date it was read.
// - Where a number depends on an assumption, the assumption is printed beside it.
// Arithmetic that comes from the site's own model is labelled as such, so it can
// be checked against the tools.

import { GRANTS } from "./solar-calculator";

export const SECTIONS = [
  {
    id: "solar",
    label: "Solar panels",
    title: "Solar panels, explained without the sales pitch",
    blurb:
      "What the panels do, what the roof has to do, how the seasons change the answer, and the claims worth checking.",
  },
  {
    id: "batteries",
    label: "Battery storage",
    title: "Battery storage, and what it is actually for",
    blurb:
      "Capacity, chemistry, efficiency and lifespan, then the arithmetic that decides whether a battery pays for itself.",
  },
  {
    id: "ev",
    label: "Electric vehicles",
    title: "Electric vehicles and charging",
    blurb:
      "The vocabulary, the charging speeds that matter at home, battery wear, and what a mile actually costs.",
  },
  {
    id: "home-energy",
    label: "Home energy",
    title: "Your home before your kit",
    blurb:
      "Bills, EPCs, heat loss, insulation and heating. The order in which a home gets cheaper to run.",
  },
  {
    id: "tariffs",
    label: "Tariffs and export",
    title: "Tariffs, import and export",
    blurb:
      "Flat rates, time-of-use windows, Economy 7, Agile, Tracker and the Smart Export Guarantee, and how they interact.",
  },
  {
    id: "grants",
    label: "Grants and legal",
    title: "Grants, VAT and the paperwork",
    blurb:
      "Which schemes exist, what they do and do not pay for, the VAT deadline, and the certificates to hold on to.",
  },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

export type Block =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "list"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "links"; items: { label: string; url: string; note?: string }[] }
  | { type: "callout"; title: string; text: string };

export type Source = { label: string; url: string; read: string };

export type Article = {
  slug: string;
  section: SectionId;
  title: string;
  description: string;
  updated: string;
  readMinutes: number;
  blocks: Block[];
  sources?: Source[];
  tool?: { href: string; label: string };
  related?: string[];
};

// ---------- sources, checked on 28 November 2026 ----------

const SRC_VAT: Source = {
  label: "HMRC, Energy-saving materials and heating equipment (VAT Notice 708/6)",
  url: "https://www.gov.uk/guidance/vat-on-energy-saving-materials-and-heating-equipment-notice-7086",
  read: "read 28 November 2026",
};
const SRC_SEG: Source = {
  label: "Ofgem, Smart Export Guarantee",
  url: "https://www.ofgem.gov.uk/environmental-and-social-schemes/smart-export-guarantee-seg",
  read: "read 28 November 2026",
};
const SRC_MCS: Source = {
  label: "MCS, certification scheme for small-scale renewables",
  url: "https://mcscertified.com/",
  read: "read 28 November 2026",
};
const SRC_EPC: Source = {
  label: "GOV.UK, get a new energy certificate",
  url: "https://www.gov.uk/get-new-energy-certificate",
  read: "read 28 November 2026",
};
const SRC_CAP: Source = {
  label: "Ofgem, energy price cap",
  url: "https://www.ofgem.gov.uk/information-consumers/energy-advice-households/energy-price-cap",
  read: "read 28 November 2026",
};
const SRC_CAP_RATES: Source = {
  label: "Ofgem, energy price cap unit rates and standing charges",
  url: "https://www.ofgem.gov.uk/your-energy-supply/your-energy-bill/energy-price-cap-unit-rates-and-standing-charges",
  read: "read 28 November 2026",
};
const SRC_CAP_NEWS: Source = {
  label: "Ofgem, energy price cap to rise by 26% from January 2027",
  url: "https://www.ofgem.gov.uk/press-release/energy-price-cap-rise-26-january-2027",
  read: "read 28 November 2026",
};
const SRC_OCTOPUS: Source = {
  label: "Octopus Energy, tariffs and published rates",
  url: "https://octopus.energy/tariffs/",
  read: "rates for London read 24 November 2026",
};
const SRC_BG_SVT: Source = {
  label: "British Gas, Standard Variable rates from 1 October 2026",
  url: "https://www.britishgas.co.uk/aem6/content/dam/britishgas/documents/energy-tariffs/2026/October/Standard-Variable-Tariff-rates-effective-from-01-October-2026.pdf",
  read: "rates effective 1 October 2026, read 28 November 2026",
};
const SRC_CHARGE: Source = {
  label: "The Electric Vehicles (Smart Charge Points) Regulations 2021",
  url: "https://www.legislation.gov.uk/uksi/2021/1467/contents",
  read: "read 28 November 2026",
};

export const ARTICLES: Article[] = [
  {
    slug: "panels-explained",
    section: "solar",
    title: "What solar panels are and how they work",
    description:
      "The photovoltaic effect without the physics lecture, the parts of a domestic system, the three panel types, and what actually wears out.",
    updated: "2026-11-28",
    readMinutes: 6,
    blocks: [
      {
        type: "p",
        text: "A solar panel is a sealed sandwich of silicon cells under glass, held in a frame by an aluminium rail. It has no moving parts, no fuel and no controller you have to think about. Light lands on it, and direct current comes out. Everything else in a solar installation exists to carry that current somewhere useful or to make it safe.",
      },
      { type: "h", text: "How light becomes electricity" },
      {
        type: "p",
        text: "Each cell is two layers of silicon treated so that one side has loose electrons and the other has spaces for them. A photon with enough energy knocks an electron free, the built-in field at the junction pushes it one way, and metal contacts collect the flow. One cell produces a small voltage; a panel strings sixty or so cells together to reach a useful one. Panels put out direct current, so a grid-connected home needs an inverter to turn it into alternating current at mains voltage.",
      },
      {
        type: "p",
        text: "Two consequences follow. First, the output rises and falls with the light arriving at the glass, which is why shade matters so much and why a cloudy day produces some power rather than none. Second, a grid-tied inverter must switch off when the grid does, so that it cannot energise a cable a linesman is holding. That is why a solar home without a battery or a backup gateway goes dark in a power cut.",
      },
      { type: "h", text: "The parts of a domestic system" },
      {
        type: "list",
        items: [
          "Panels and mounting rails, fixed to the roof structure rather than to the tiles alone.",
          "DC cabling, isolators and, usually, a generation meter.",
          "An inverter, either one string inverter for the whole array or a micro-inverter behind each panel.",
          "Optional battery and its own inverter or hybrid unit.",
          "A connection into the consumer unit, and notification to your distribution network operator.",
        ],
      },
      { type: "h", text: "The three panel types you will be offered" },
      {
        type: "list",
        items: [
          "Monocrystalline: one silicon crystal, cut into wafers, usually black. The highest output per square metre of the three, and now the default for domestic work.",
          "Polycrystalline: several crystals, the familiar blue speckle. Slightly less output per square metre, historically cheaper. It has largely lost the price advantage, so it appears on budget quotes.",
          "Thin film: a film of semiconductor on glass or a flexible backing. Lower output per square metre, so it needs more roof, but it handles heat and partial shade differently and can go on shapes rigid panels cannot.",
        ],
      },
      {
        type: "p",
        text: "Bifacial panels, which collect light on the back as well, and perovskite-silicon tandems are moving from laboratories into products. Neither changes the decision in front of you yet: ask what the panel produces per square metre in the datasheet, not which technology sounds newer.",
      },
      { type: "h", text: "Monocrystalline versus polycrystalline, in practice" },
      {
        type: "p",
        text: "The difference is watts per square metre. A modern monocrystalline module in this site's model is 430 W over about 2 m², which is roughly 215 W per square metre at the standard test condition. If your roof plane is small, awkward or partly shaded, that density is what decides how many panels fit, and mono wins on the arithmetic. On a large unshaded roof, both work, and the installed price and warranty terms matter more than the cell type.",
      },
      { type: "h", text: "What lifespan actually means" },
      {
        type: "p",
        text: "Panels do not stop working on a date. Output falls slowly, and the performance warranty is a curve that guarantees a percentage of the original rating at a given year. Read two numbers on the datasheet: the product warranty, which covers defects, and the performance warranty, which covers output. Then read the inverter warranty separately, because the inverter is the part most likely to need replacing first.",
      },
      {
        type: "p",
        text: "Glass can crack, backsheets can degrade in heat, and connectors can corrode if water gets in. None of that is common, and all of it is easier to fix while the scaffolding is up. Keep the datasheets, the MCS certificate and the commissioning paperwork together; you will need them for the Smart Export Guarantee and for any warranty claim.",
      },
      {
        type: "callout",
        title: "The thing to remember",
        text: "The roof, not the panel, sets the limit. A better panel adds a few percent; a bigger or clearer roof plane can add a third.",
      },
    ],
    sources: [SRC_MCS, SRC_SEG, SRC_VAT],
    tool: { href: "/roof-designer/", label: "See what fits on your roof" },
    related: ["solar-myths", "roofs-and-shading"],
  },
  {
    slug: "solar-myths",
    section: "solar",
    title: "Solar myths, tested against how the kit works",
    description:
      "Eight claims that come up on every doorstep, and what is actually true about clouds, winter, cleaning, roof damage, planning and export payments.",
    updated: "2026-11-28",
    readMinutes: 6,
    blocks: [
      {
        type: "p",
        text: "Most solar myths survive because they contain a piece of the truth. The useful question is not whether a claim is right or wrong, but what assumption is hiding inside it. Here are the eight that come up most often, with the mechanism behind each one.",
      },
      { type: "h", text: "Myth: panels do not work in Britain because it is cloudy" },
      {
        type: "p",
        text: "Panels respond to light, not to blue sky. Diffuse light on an overcast day still frees electrons, so a grey June day produces a meaningful share of a clear one. What clouds remove is the peak, not the whole day. Britain's problem is winter daylight, not cloud cover, and that is a different conversation.",
      },
      { type: "h", text: "Myth: solar is a summer-only technology" },
      {
        type: "p",
        text: "Summer produces far more than winter, because the days are long and the sun is high. Winter still produces, just less, and December is the weakest month of the year. Sizing an array to cover December means an enormous array that exports most of its output in June at export rates. Most homes size on the roof and the annual bill instead.",
      },
      { type: "h", text: "Myth: panels need direct sun all day" },
      {
        type: "p",
        text: "A south-facing roof at around 35 degrees collects the most over a year in the UK, but east and west roofs still work. They produce less in total and more at the edges of the day, which can suit a household that is out during the afternoon. Due north is where the arithmetic stops being kind.",
      },
      { type: "h", text: "Myth: you have to clean them" },
      {
        type: "p",
        text: "Rain does most of the work on a roof at a normal pitch. Cleaning earns its money where something is actually landing on the glass: heavy pollen, coastal salt, bird mess under a perch, or dust from a building site. If the panels are hard to reach, a cleaning visit costs more than the soiling it removes.",
      },
      { type: "h", text: "Myth: panels will damage the roof" },
      {
        type: "p",
        text: "Mounting brackets are fixed to the rafters through the covering and sealed, and a competent installer will not rely on tile hooks alone. The real risk is timing: fitting panels to a roof that is near the end of its life means paying to take them off again. If the roof is due for replacement, do the roof first.",
      },
      { type: "h", text: "Myth: a battery means you are off the grid" },
      {
        type: "p",
        text: "Most home batteries are grid-tied and cannot run the house during a power cut unless the system includes a backup gateway and a supply that can be isolated from the grid. Ask specifically: does this battery provide backup, which circuits does it cover, and how long will it last at my evening load? A battery sold as independence often only shifts when you buy electricity.",
      },
      { type: "h", text: "Myth: you need planning permission for solar" },
      {
        type: "p",
        text: "In England, roof-mounted solar on a house is usually permitted development, within limits on size and position. That is not a blanket answer: listed buildings, conservation areas, flats, some new builds and Scotland, Wales and Northern Ireland each have their own rules. Confirm with your local planning authority before you sign, and get the answer in writing.",
      },
      { type: "h", text: "Myth: export payments make you rich" },
      {
        type: "p",
        text: "The Smart Export Guarantee requires larger suppliers to offer a rate for exported electricity, but the rate is set by the supplier and varies. Export is worth something; it is rarely worth as much as using the electricity yourself, which is why self-consumption, not export, drives most of the value.",
      },
      {
        type: "callout",
        title: "How to test any solar claim",
        text: "Ask for the assumption behind the number: which tariff, which self-consumption share, which export rate, which year. A figure without those is a slogan.",
      },
    ],
    sources: [SRC_SEG, SRC_VAT, SRC_MCS],
    tool: { href: "/solar-calculator/", label: "Test the numbers yourself" },
    related: ["panels-explained", "winter-and-seasonal-output"],
  },
  {
    slug: "roofs-and-shading",
    section: "solar",
    title: "Roof orientation, pitch, shading and the roofs that work",
    description:
      "Why the roof decides the array, how much direction and angle really cost, what shade does to a string, and the roof types that suit solar best.",
    updated: "2026-11-28",
    readMinutes: 6,
    blocks: [
      {
        type: "p",
        text: "A solar installation is a roof project with panels on top. The usable plane, its direction, its pitch, what stands in front of it and what condition it is in decide the answer long before the panel brand does. This page covers each in turn.",
      },
      { type: "h", text: "Orientation" },
      {
        type: "p",
        text: "Due south is the reference point: the most energy over a year in the UK. Turning away costs output, and the site's model applies a cosine curve that falls to about 55 per cent of the south figure due north. In practice, south-east and south-west are close to south, east and west are clearly lower but still worthwhile, and north is usually the wrong roof unless the alternative is nothing.",
      },
      {
        type: "p",
        text: "Direction also changes the shape of the day, not just the total. An east roof is done by early afternoon; a west roof starts late and runs into the evening. For a household that is out all day, a west array can put more of its output into the house than a slightly larger east one.",
      },
      { type: "h", text: "Pitch" },
      {
        type: "p",
        text: "Most UK pitched roofs sit between 30 and 45 degrees, which is close to the annual optimum. Flatter roofs lose winter output and gain a little in summer; steeper roofs do the opposite. The model applies its own curve away from 35 degrees, and the roof designer uses the pitch attached to the roof type you choose, so the number moves when the roof type does.",
      },
      { type: "h", text: "Shading, and why one chimney matters" },
      {
        type: "p",
        text: "Panels on a string are wired in series, so the current through the string is limited by the weakest panel in it. Bypass diodes inside the panels limit the damage, and optimisers or micro-inverters give each panel its own tracking. Neither removes shade; they reduce how far it spreads.",
      },
      {
        type: "p",
        text: "Shade is seasonal. A chimney or a tree that misses the roof at noon in June can lie across it at 10am in March, when the sun is low and the loss is worst. Map the shade at the hours that matter, not at midday in midsummer, and leave a clear margin around anything that casts it.",
      },
      { type: "h", text: "The roof types, briefly" },
      {
        type: "list",
        items: [
          "Bungalow: a large roof relative to the living space and easy access, but often a shallow pitch and a wide span, so check the structure and the shading from surrounding trees.",
          "Detached house: usually more than one plane to choose from, which is an advantage; pick the plane with the least shade, not the largest.",
          "New build: modern trusses and tile types are fine, but the roof warranty and any developer restriction can matter, so read both before drilling.",
          "Small or broken roof: fewer, denser panels and a landscape layout usually beat a large panel that overhangs; dormers and velux windows eat the rectangle.",
          "Flat roof: panels go on tilted frames, which need ballast or fixings and must stay clear of parapet shade.",
        ],
      },
      { type: "h", text: "Condition and access" },
      {
        type: "p",
        text: "Scaffolding is a real line on the quote and a real constraint on a tight site. Check the age of the covering, whether the roof is due for replacement, and whether any part of it contains asbestos. Thatch and some heritage roofs have their own rules and fixings.",
      },
      {
        type: "callout",
        title: "Measure the plane, not the roof",
        text: "The panel area is the part of the roof you would actually mount on, clear of chimneys, dormers and shaded edges. The designer lets you draw it for exactly this reason.",
      },
    ],
    sources: [SRC_MCS],
    tool: { href: "/roof-designer/", label: "Draw the plane and see what fits" },
    related: ["panels-explained", "winter-and-seasonal-output"],
  },
  {
    slug: "winter-and-seasonal-output",
    section: "solar",
    title: "Winter generation and the shape of a solar year",
    description:
      "Why December is thin, why June exports, what a battery can and cannot fix, and why sizing for the worst month is usually a mistake.",
    updated: "2026-11-28",
    readMinutes: 5,
    blocks: [
      {
        type: "p",
        text: "Solar output in the UK follows the sun, and the sun is not consistent. June days are long and the sun climbs high; December days are short and the sun barely clears the rooftops. The gap between the best and worst month is larger than most people expect, and it drives almost every design decision.",
      },
      { type: "h", text: "What drives the shape" },
      {
        type: "list",
        items: [
          "Day length: roughly eight hours of daylight in midwinter against more than sixteen in midsummer, and only the middle of that is useful.",
          "Sun height: a low winter sun arrives at a shallow angle to the glass, so each square metre collects less.",
          "Weather: winter has more cloud, and low cloud in a short day removes most of an already small window.",
        ],
      },
      {
        type: "p",
        text: "The site's simulator makes this explicit. It models four representative days, January, April, July and October, and weights them by their real number of days. The assumed clear-sky peak is 0.78 of rated output in July against 0.42 in January, and the daylight window runs from about 04:48 to 21:18 in July against 08:06 to 16:12 in January. Those are stated assumptions, not published measurements, and they are the reason the annual figure is not simply twelve average months.",
      },
      { type: "h", text: "What that does to a bill" },
      {
        type: "p",
        text: "In summer, a modest array can cover the house and still have surplus to export. In winter, the same array barely registers against heating and lighting. A battery smooths the evening, not the season: five kilowatt hours of storage moves a summer surplus into the evening and is empty long before February. If winter bills are the problem, the answers are fabric, heating and tariff, not more panels.",
      },
      { type: "h", text: "Why sizing for December is usually wrong" },
      {
        type: "p",
        text: "An array large enough to cover a winter month will produce several times the household's use in June, and that surplus is exported at whatever rate the supplier offers, which is well below the import price. The roof constrains most homes anyway. Size on the usable plane and the annual figure, then use the tariff and the battery to shift what you can.",
      },
      {
        type: "p",
        text: "The honest annual number is therefore a range, not a promise. Weather varies year to year, the model is a shape rather than a forecast, and no tool here claims to predict your December.",
      },
      {
        type: "callout",
        title: "Plan the year, not the day",
        text: "Expect a summer surplus and a winter deficit. Any design that hides that is flattering you.",
      },
    ],
    sources: [],
    tool: { href: "/ecosystem/", label: "See the four seasons side by side" },
    related: ["roofs-and-shading", "storage-economics"],
  },
  {
    slug: "battery-basics",
    section: "batteries",
    title: "How home batteries work, and what the numbers mean",
    description:
      "Usable capacity, depth of discharge, round-trip efficiency, LFP versus NMC chemistry, and what actually wears a battery out.",
    updated: "2026-11-28",
    readMinutes: 6,
    blocks: [
      {
        type: "p",
        text: "A home battery stores direct current and releases it later. Around it sits a battery management system, which keeps the cells inside safe limits, and an inverter or hybrid unit that converts between the battery, the panels and the house. The useful questions are how much energy you can actually take out, how much you lose doing it, and how long it lasts.",
      },
      { type: "h", text: "Capacity, usable capacity and depth of discharge" },
      {
        type: "p",
        text: "A battery sold as 10 kWh rarely lets you take 10 kWh out. Part of the capacity is held back to protect the cells, and the depth of discharge is the share you are allowed to use. The site's model assumes 90 per cent of nameplate is usable, and states that in every result. A larger nameplate with a shallow usable window can hold less than a smaller one that is allowed to work harder.",
      },
      { type: "h", text: "Round-trip efficiency" },
      {
        type: "p",
        text: "Efficiency is what comes out for what went in. Put 10 kWh in and take 9 kWh out and the round trip is 90 per cent; the missing tenth becomes heat. The model uses 90 per cent, split as the square root in each direction, so charging and discharging each lose part of the energy. This matters more than people think: every kilowatt hour you shift is worth the difference between two prices, and efficiency eats into that difference first.",
      },
      { type: "h", text: "Chemistry: LFP and NMC" },
      {
        type: "list",
        items: [
          "Lithium iron phosphate (LFP) is the common choice for home storage. It tolerates being held at a high state of charge, has a long cycle life and is thermally stable. It is heavier for the same capacity.",
          "Nickel manganese cobalt (NMC) packs more energy into the same weight and volume, which suits cars more than walls. It wants more careful charge limits and costs more.",
        ],
      },
      {
        type: "p",
        text: "For a battery on a wall, weight barely matters and cycle life does, which is why LFP dominates. Ask which chemistry, then ask for the warranty terms in writing.",
      },
      { type: "h", text: "What wears a battery out" },
      {
        type: "p",
        text: "Two things, and they act together: cycles and time. Every full equivalent cycle uses some of the cell's life, and the cells also age while sitting, faster when hot or held at extremes of charge. A battery cycled gently every day in a cool garage will outlast one hammered twice a day in a hot loft.",
      },
      {
        type: "p",
        text: "Warranties are usually written as a number of years plus a guaranteed percentage of capacity, sometimes with a throughput limit in megawatt hours. Read all three. A ten-year warranty that guarantees 60 per cent at year ten is a different product from one that guarantees 70 per cent.",
      },
      { type: "h", text: "Sizing it" },
      {
        type: "p",
        text: "Size on your evening use, not on the array. A battery that fills by 11am and is empty by 7pm is doing its job; a much larger one adds cost without adding shifted energy. The simulator's battery table shows the annual saving for each size against its capital cost, which is the honest way to choose.",
      },
      {
        type: "callout",
        title: "A battery is a shift device, not a generator",
        text: "It moves energy in time and loses some of it doing so. It does not make more, and it does not replace insulation.",
      },
    ],
    sources: [SRC_MCS, SRC_VAT],
    tool: { href: "/ecosystem/", label: "Compare battery sizes" },
    related: ["storage-economics", "tariffs-and-export"],
  },
  {
    slug: "storage-economics",
    section: "batteries",
    title: "Is battery storage worth it? The arithmetic, not the pitch",
    description:
      "What each stored kilowatt hour is actually worth, why export rates change the answer, and why a battery rarely pays back on savings alone at today's assumptions.",
    updated: "2026-11-28",
    readMinutes: 6,
    blocks: [
      {
        type: "p",
        text: "A battery earns money by buying energy cheaply and using it when energy is expensive. The size of that gap, and how much energy survives the round trip, decide everything. There is no single answer to whether storage is worth it, because the answer depends on the tariff you are on and what you would otherwise have done with the electricity.",
      },
      { type: "h", text: "The arithmetic on a standard tariff" },
      {
        type: "p",
        text: "Take a kilowatt hour of solar that would otherwise be exported at 15p, store it, and use it instead of importing at 24.5p. At 90 per cent round-trip efficiency, the 0.9 kWh that comes out avoids 22.05p of import, against 15p forgone, so the battery adds about 7p for that kilowatt hour. That is the whole trade: a few pence per kilowatt hour, multiplied by however many you can shift in a year.",
      },
      {
        type: "p",
        text: "The site's model gives a worked example. A 4.3 kWp south array with 3,500 kWh of household use saves £759 a year without a battery. Add a 5 kWh battery and the saving rises to £857, so the battery adds £98 a year. At £750 per kWh installed, that battery costs £3,750, which is about 38 years of savings. At those assumptions it is not a financial investment; it is a purchase you make for other reasons.",
      },
      { type: "h", text: "Cheap overnight windows change the sum" },
      {
        type: "p",
        text: "On a tariff with a cheap overnight window, the battery can also buy grid electricity at the low rate and use it during the day. At 7.5p in and 24.5p out with 90 per cent efficiency, each kilowatt hour bought and shifted is worth about 14.5p before losses and fair-use limits. That is a far better trade than shifting solar, which is why batteries and time-of-use tariffs are usually sold together.",
      },
      {
        type: "p",
        text: "The catch is that the cheap window is a contract term, not a guarantee. Suppliers cap how much you can take, change rates, and sometimes restrict combining a low import rate with a high export rate. Model the tariff you can actually get, not the best one advertised.",
      },
      { type: "h", text: "Export or store?" },
      {
        type: "p",
        text: "If the export rate is close to the import rate, exporting is simpler and nearly as valuable. If export is low and import is high, storing wins. If you have an electric car that can charge overnight, the car is often the cheaper battery: it already has the capacity, and the marginal cost of using it is nothing.",
      },
      { type: "h", text: "What else you are buying" },
      {
        type: "list",
        items: [
          "Backup during a power cut, but only with a gateway that isolates the house, and only for the circuits it is wired to.",
          "Independence from evening peak prices, which is a hedge against future tariffs rather than a current saving.",
          "A reason to shift heating and hot water into the cheap window, which can matter more than the battery itself.",
        ],
      },
      {
        type: "callout",
        title: "Ask what it is for",
        text: "If the answer is payback, the numbers above are the test. If the answer is resilience or peak avoidance, say so, and price it as insurance rather than investment.",
      },
    ],
    sources: [SRC_SEG, SRC_VAT],
    tool: { href: "/ecosystem/", label: "Run your own numbers" },
    related: ["battery-basics", "tariffs-and-export"],
  },
  {
    slug: "ev-basics",
    section: "ev",
    title: "Electric vehicles: the vocabulary that actually matters",
    description:
      "Kilowatts and kilowatt hours, AC and DC charging, what a home charge point delivers, how batteries age, and the regulations behind smart charging.",
    updated: "2026-11-28",
    readMinutes: 5,
    blocks: [
      {
        type: "p",
        text: "Most confusion about electric cars comes from two units that sound alike. A kilowatt is power, the rate at which energy flows. A kilowatt hour is energy, the amount delivered. A 7 kW charger running for one hour puts 7 kWh into the car. Once that is clear, the rest of the vocabulary falls into place.",
      },
      { type: "h", text: "The terms" },
      {
        type: "list",
        items: [
          "kW: power. The charger's rating, the car's acceptance rate, the motor's output.",
          "kWh: energy. Battery size and the electricity you buy are both measured in it.",
          "AC and DC: the grid and your home are AC; batteries store DC. The charger or the car converts between them.",
          "mi/kWh: efficiency, miles per kilowatt hour. The inverse of the litres per 100km figure you know from petrol.",
          "Regenerative braking: the motor running backwards to slow the car and put energy back into the battery.",
        ],
      },
      { type: "h", text: "Charging speeds" },
      {
        type: "p",
        text: "A domestic three-pin socket delivers about 2.3 kW continuously and is best treated as an emergency option. A dedicated home charge point delivers about 7 kW on a single-phase supply, which is the practical default. Public AC posts are often 7 or 22 kW, but the car's onboard charger decides how much it can accept. Rapid DC chargers run from 50 kW upwards, and again the car sets the ceiling and the curve: most cars slow dramatically above 80 per cent.",
      },
      { type: "h", text: "Home charging" },
      {
        type: "p",
        text: "At the site's assumption of 0.3 kWh per mile, a 7.4 kW home charge point adds roughly 25 miles of range an hour. A typical commute is replaced overnight without any special effort. The installation needs a suitable supply, an earth arrangement the installer can certify, and often a longer cable run than expected, which is why quotes vary so much.",
      },
      {
        type: "p",
        text: "Since 2022, private charge points sold in Great Britain have had to meet smart charging requirements: charging must default to off-peak behaviour, and the device must be capable of responding to a signal. That is why a modern charger has an app and a schedule even if you never open it. The regulations are worth reading before you buy a second-hand unit that predates them.",
      },
      { type: "h", text: "Public charging" },
      {
        type: "p",
        text: "Public charging prices are set by the operator and vary more than domestic tariffs, with rapid DC usually costing the most. Reliability is the other variable: a working charger five minutes away beats a faster one that is out of service. For anyone without off-street parking, public charging is the whole cost case, and it is worth pricing before the car rather than after.",
      },
      { type: "h", text: "How the battery ages" },
      {
        type: "p",
        text: "Traction batteries lose capacity with cycles, age and heat, and the rate depends heavily on how the car is treated. Frequent rapid charging to 100 per cent and leaving it there is harder on the cells than daily charging to 80 per cent at home. Warranties usually cover capacity loss below a stated percentage within a number of years or miles; read the terms for the car you are considering, because they differ.",
      },
      {
        type: "callout",
        title: "The car is the second decision",
        text: "Where and when you can charge, and at what rate, changes the running cost more than the model you pick.",
      },
    ],
    sources: [SRC_CHARGE, SRC_CAP],
    tool: { href: "/ecosystem/", label: "Add an EV to a home model" },
    related: ["running-costs", "tariffs-and-export"],
  },
  {
    slug: "running-costs",
    section: "ev",
    title: "What an electric mile costs, and what changes it",
    description:
      "Cost per mile from kWh and a tariff, a worked petrol comparison with stated assumptions, and why the tariff matters more than the car.",
    updated: "2026-11-28",
    readMinutes: 5,
    blocks: [
      {
        type: "p",
        text: "Running cost is a multiplication: energy per mile, times the price of that energy. Everything else, from charger hardware to insurance, is a separate line. Getting the first two right tells you most of what you need to know.",
      },
      { type: "h", text: "The electric side" },
      {
        type: "p",
        text: "The site's model assumes 0.3 kWh per mile, which is a reasonable figure for a mid-sized car in mixed driving and is stated as an assumption wherever it is used. At the shared 24.5p import rate, that is about 7.4p a mile. On a tariff with a 7.5p overnight window, the same mile costs about 2.3p, and the difference between those two numbers is much bigger than the difference between most cars.",
      },
      { type: "h", text: "The petrol side" },
      {
        type: "p",
        text: "A petrol car at 45 miles per gallon uses about 0.101 litres a mile, because a gallon is 4.546 litres. At £1.40 a litre that is about 14.1p a mile. The fuel price moves, so treat the comparison as a method rather than a fixed answer: substitute today's price at the pump and your own miles per gallon.",
      },
      {
        type: "table",
        head: ["Assumption", "Electric at 24.5p", "Electric at 7.5p", "Petrol at 45 mpg, £1.40/l"],
        rows: [
          ["Energy per mile", "0.3 kWh", "0.3 kWh", "0.101 litres"],
          ["Cost per mile", "7.4p", "2.3p", "14.1p"],
          ["10,000 miles", "£735", "£225", "£1,410"],
        ],
      },
      {
        type: "p",
        text: "Those are worked examples using the site's assumptions and a pump price you should replace with your own. They exclude standing charges, which you pay either way, and they exclude the charger, insurance, servicing, tyres and depreciation, which do not move with the price of energy.",
      },
      { type: "h", text: "Where the money actually goes" },
      {
        type: "list",
        items: [
          "Home charging overnight on a cheap window is the cheapest mile available to most people.",
          "Public rapid charging can cost several times the domestic rate per kilowatt hour, which erodes the advantage on long journeys.",
          "A home charger is a one-off cost, typically a few hundred pounds installed, and it is the price of access to the cheap miles.",
          "Standing charges and any smart-tariff subscription belong in the comparison, not outside it.",
        ],
      },
      { type: "h", text: "Vehicle to home and vehicle to grid" },
      {
        type: "p",
        text: "Bidirectional charging lets the car act as a home battery, or export to the grid. It needs a compatible car, a bidirectional charger and a supplier arrangement that pays for export. The hardware is still limited and expensive relative to a wall battery, but for a household with a large car battery sitting idle all day, it is the most efficient storage they already own.",
      },
      {
        type: "callout",
        title: "The tariff matters more than the car",
        text: "Two identical cars on different tariffs can differ by more per mile than two different cars on the same one.",
      },
    ],
    sources: [SRC_CAP, SRC_SEG],
    tool: { href: "/ecosystem/", label: "Model charging against a tariff" },
    related: ["ev-basics", "tariffs-and-export"],
  },
  {
    slug: "bills-epc-and-heat",
    section: "home-energy",
    title: "Bills, EPCs and heat loss, in the right order",
    description:
      "What is on an electricity bill, what an EPC measures and what it does not, where heat leaves a house, and why fabric comes before technology.",
    updated: "2026-11-28",
    readMinutes: 6,
    blocks: [
      {
        type: "p",
        text: "Before panels and batteries, a house has a demand problem. Most of the money spent on home energy is spent heating the outside, and no amount of generation fixes that. This page is the order in which a home gets cheaper to run.",
      },
      { type: "h", text: "What is on the bill" },
      {
        type: "list",
        items: [
          "A standing charge, in pence per day, which you pay whether you use anything or not.",
          "A unit rate, in pence per kilowatt hour, which is what most of the bill is.",
          "VAT on the supply, applied to both.",
          "Any export payment, which appears as a credit and is priced separately from import.",
        ],
      },
      {
        type: "p",
        text: "Two houses with the same bill can have very different shapes: one uses a lot at peak, one uses a little all day, one has an electric car. That shape, not just the total, decides which tariff suits and how much a battery or solar array can help.",
      },
      { type: "h", text: "What an EPC is" },
      {
        type: "p",
        text: "An Energy Performance Certificate rates a home from A to G, based on the cost of the energy it is expected to use for heating, hot water, lighting and ventilation, given standard assumptions about occupancy and behaviour. It is a cost model, not a comfort measurement and not an audit of the building.",
      },
      {
        type: "p",
        text: "The certificate is produced by an accredited assessor, lodged on the register, and valid for ten years. It recommends improvements with indicative costs, which are worth reading as a list of candidates rather than a plan: the cheapest measure per kilowatt hour saved is not always the one the report leads with.",
      },
      { type: "h", text: "Where heat actually goes" },
      {
        type: "p",
        text: "In a typical unimproved house, heat leaves through the roof, the walls, the floor, the windows and the gaps, and some is carried out by ventilation. The proportions vary enormously with the construction: a solid-walled Victorian terrace and a 2010 new build have almost nothing in common except the physics.",
      },
      { type: "h", text: "The order of work" },
      {
        type: "list",
        items: [
          "Draughts and loft insulation first. They are cheap, quick and reduce demand immediately.",
          "Cavity wall insulation where the cavity exists and is suitable, which an installer must confirm.",
          "Solid wall insulation where it does not, which is expensive and disruptive, and best done with other work.",
          "Glazing last among the fabric measures: it is the most expensive way to save a kilowatt hour.",
          "Then the heat source: a well-insulated house can run a heat pump at low flow temperatures, which is where its efficiency comes from.",
        ],
      },
      { type: "h", text: "Heating, briefly" },
      {
        type: "p",
        text: "A gas boiler is cheap to install and runs at high flow temperatures. A heat pump moves heat rather than burning fuel, and its efficiency depends on the temperature difference it has to work against: bigger radiators, underfloor heating and a well-insulated envelope all make it cheaper to run. A hybrid approach, keeping the boiler for the coldest days, is a compromise rather than a solution.",
      },
      {
        type: "p",
        text: "Hot water is the other half. A heat pump usually needs a cylinder, and a cylinder is a store of energy that can be heated in a cheap window, which is where the tariff conversation comes back in.",
      },
      {
        type: "callout",
        title: "Fabric first, then heat, then controls",
        text: "Generating electricity for a leaky house is an expensive way to heat the street.",
      },
    ],
    sources: [SRC_EPC, SRC_CAP],
    tool: { href: "/solar-calculator/", label: "See what grants are open" },
    related: ["tariffs-and-export", "grants-and-vat"],
  },
  {
    slug: "tariffs-and-export",
    section: "tariffs",
    title: "Tariffs, import and export, without the marketing",
    description:
      "Flat rates, time-of-use windows, Economy 7, Agile, Tracker, the price cap in numbers, what each supplier publishes, the Smart Export Guarantee, and the trade-offs between buying and selling.",
    updated: "2026-11-28",
    readMinutes: 8,
    blocks: [
      {
        type: "p",
        text: "A tariff sets two prices that matter: what you pay for a kilowatt hour, and what you are paid for one you send back. Everything else, from standing charges to exit fees, is detail that decides whether the headline price is real.",
      },
      { type: "h", text: "Flat versus time-of-use" },
      {
        type: "p",
        text: "A flat tariff charges the same rate all day. A time-of-use tariff charges less in some windows and more in others, and expects you to move load into the cheap ones. Without a battery, an electric car or a heat pump that can be scheduled, a time-of-use tariff mostly adds risk: the expensive window is usually the one you are home for.",
      },
      {
        type: "list",
        items: [
          "Economy 7 and similar: a long overnight cheap window and a higher day rate, designed decades ago around storage heaters.",
          "Agile-style tariffs: the price follows the wholesale market every half hour, so it can go very low and occasionally very high.",
          "Tracker-style tariffs: a daily price that follows a market index, with less volatility than half-hourly but the same exposure.",
          "EV and heat-pump windows: a fixed cheap block overnight, sometimes with a higher day rate to pay for it.",
        ],
      },
      { type: "h", text: "The price cap, period by period" },
      {
        type: "p",
        text: "Ofgem caps the unit rate and the standing charge a supplier may charge on a default, standard variable tariff, and reviews the cap every three months. These are the Great Britain averages for a household paying by Direct Debit. Every region has its own figures, and a household on standard credit or a prepayment meter pays more.",
      },
      {
        type: "table",
        head: ["Direct debit average", "1 Oct to 31 Dec 2026", "1 Jan to 31 Mar 2027"],
        rows: [
          ["Cap for a typical dual-fuel home", "£1,723 a year", "£2,166 a year"],
          ["Electricity unit rate", "26.32p per kWh", "32.69p per kWh"],
          ["Electricity standing charge", "54.83p a day", "54.77p a day"],
          ["Gas unit rate", "7.97p per kWh", "10.96p per kWh"],
          ["Gas standing charge", "29.68p a day", "29.65p a day"],
        ],
      },
      {
        type: "p",
        text: "The same cap comes to £2,328 on standard credit and £2,108 on a prepayment meter for January to March 2027, against £2,166 on direct debit. The figures include 5% VAT on gas, and domestic electricity carried no VAT between 1 October 2026 and 30 June 2027, so an electricity rate from that window cannot be compared directly with one from before it.",
      },
      { type: "h", text: "What the cap does, and what it does not" },
      {
        type: "list",
        items: [
          "It limits the unit rate and the standing charge on a default tariff. It is not a cap on the bill itself: the same capped rate costs more to a household that uses more.",
          "It does not touch a fixed tariff. A fix keeps its own rate until it ends, whether the cap has risen above it or fallen below.",
          "It covers England, Scotland and Wales. In Northern Ireland the Utility Regulator sets the equivalent.",
          "Around 20 million households are on a capped default tariff and around 10 million are on a fix, so the headline figure describes the first group only.",
          "A supplier must offer a default tariff and must tell you when your fix ends. Neither duty makes the default tariff a good price.",
          "The government has said around 20 million households will receive £100 towards their bill from January 2027.",
        ],
      },
      {
        type: "callout",
        title: "A cap is not a price freeze",
        text: "The January to March 2027 figure is 26% higher than the one before it. On a default tariff the price is reset four times a year whether you act on it or not.",
      },
      { type: "h", text: "What each supplier is charging" },
      {
        type: "p",
        text: "No ranking, no referral link and no affiliate tag on any supplier here, and the list is alphabetical. The rates below are the suppliers' own published figures, for the region and date in the last column. Every supplier prices by region and by payment method, so read them as the shape of the market rather than a quote for your address.",
      },
      {
        type: "table",
        head: [
          "Supplier and tariff",
          "Type",
          "Electricity, unit and standing",
          "Gas, unit and standing",
          "Where and when",
        ],
        rows: [
          [
            "British Gas, Standard Variable",
            "Variable",
            "26.61p per kWh, 51.84p a day",
            "7.91p per kWh, 29.34p a day",
            "Eastern, direct debit, from 1 October 2026",
          ],
          [
            "Octopus Energy, Flexible Octopus",
            "Variable",
            "26.60p per kWh, 41.39p a day",
            "8.15p per kWh, 29.24p a day",
            "London, direct debit, read 24 November 2026",
          ],
          [
            "Octopus Energy, 18M Fixed November 2026 v3",
            "Fixed, 18 months",
            "27.01p per kWh, 41.39p a day",
            "9.23p per kWh, 29.24p a day",
            "London, direct debit, read 24 November 2026",
          ],
          [
            "Octopus Energy, 12M Fixed November 2026 v3",
            "Fixed, 12 months",
            "28.09p per kWh, 41.39p a day",
            "9.54p per kWh, 29.24p a day",
            "London, direct debit, read 24 November 2026",
          ],
        ],
      },
      {
        type: "p",
        text: "Figures in that table are rounded to two decimal places and include VAT where it applies, which is 0% on electricity in this period and 5% on gas. British Gas's sheet also says a government discount has already been applied to its rates, so treat a small gap against another supplier with that in mind.",
      },
      {
        type: "p",
        text: "Read a fix against both caps, not just today's. Both Octopus fixes sit above the Great Britain average for October to December, 26.32p, and below the 32.69p average that starts in January, so the wager is not that the cap rises past them: it is that the cap stays near its January level once that quarter ends. A fix at 27.01p costs you money if the cap falls back under it, and wins if the cap holds where it is going. Gas has the same shape, at 9.23p and 9.54p against averages of 7.97p now and 10.96p from January.",
      },
      {
        type: "p",
        text: "The standing charge is the quieter half of the comparison, and it moves independently of the unit rate: Octopus charges the same 41.39p a day across all three tariffs above, while the cap sets a different figure for each region. A household that uses little energy can be decided by the standing charge before the unit rate matters at all.",
      },
      {
        type: "p",
        text: "Where a supplier publishes nothing we can quote against a named region, the honest answer is their own tariff page, which prices against your postcode. These are eight of the larger suppliers, in alphabetical order, with no preference between them:",
      },
      {
        type: "links",
        items: [
          {
            label: "British Gas",
            url: "https://www.britishgas.co.uk/energy/gas-and-electricity.html",
            note: "Variable and fixed tariffs, priced by postcode.",
          },
          {
            label: "E.ON Next",
            url: "https://www.eonnext.com/electricity-and-gas/tariff-prices",
            note: "Next Flex prices by region, and the fixed tariffs on sale.",
          },
          {
            label: "EDF",
            url: "https://www.edfenergy.com/",
            note: "Standard variable and fixed tariffs, priced by postcode.",
          },
          {
            label: "Good Energy",
            url: "https://www.goodenergy.co.uk/",
            note: "Standard variable and fixed tariffs, with a renewable supply.",
          },
          {
            label: "Octopus Energy",
            url: "https://octopus.energy/tariffs/",
            note: "Every Octopus tariff, including Agile, Go, Flux and Tracker.",
          },
          {
            label: "OVO Energy",
            url: "https://www.ovoenergy.com/home-energy-plans/standard-variable-rate-tariffs",
            note: "Simpler Energy, the standard variable tariff, and the fixes beside it.",
          },
          {
            label: "Scottish Power",
            url: "https://www.scottishpower.co.uk/",
            note: "Standard variable and fixed tariffs, priced by postcode.",
          },
          {
            label: "So Energy",
            url: "https://www.so.energy/",
            note: "Variable and fixed tariffs, including a wholesale tracker.",
          },
        ],
      },
      {
        type: "p",
        text: "Rates change without notice. The date against a figure is when it was read, not a promise that it is still on sale, and no rate on this page is an offer from Helios.",
      },

      { type: "h", text: "The Smart Export Guarantee" },
      {
        type: "p",
        text: "The Smart Export Guarantee requires larger suppliers to offer a rate for electricity exported from small-scale generation, and to pay for what is metered. The rate is set by each supplier and varies widely; there is no single national figure, and some rates are tied to a particular import tariff. To be eligible, the installation needs to be certified, typically by an MCS installer, and the export must be measured by a smart meter.",
      },
      {
        type: "p",
        text: "This is why export is worth less than self-consumption. A kilowatt hour you use avoids the full import price; a kilowatt hour you export earns the export rate, which is usually lower. Design for use first, export second.",
      },
      { type: "h", text: "The interplay that catches people out" },
      {
        type: "list",
        items: [
          "A very cheap import window and a very high export rate are usually not available on the same tariff.",
          "Cheap windows often come with fair-use limits, which a large battery or car can breach.",
          "Some export rates require you to be on the supplier's import tariff, which may not be the cheapest for your use.",
          "Standing charges differ, and on a low-use household they can outweigh the unit rate difference.",
        ],
      },
      { type: "h", text: "How to choose" },
      {
        type: "p",
        text: "Start with the shape of your use, not the tariff table. If you are out all day and charge a car overnight, a cheap window is valuable. If you are home all day with a heat pump, a flat rate with a good export rate may beat a cheap window you cannot use. Then check the standing charge, the exit fee, the contract length, and whether the export rate is guaranteed or variable.",
      },
      {
        type: "callout",
        title: "A tariff is a contract",
        text: "Read the end date, the exit fee and the fair-use clause. The rate on the comparison site is the least durable part of the deal.",
      },
    ],
    sources: [SRC_CAP_RATES, SRC_CAP_NEWS, SRC_BG_SVT, SRC_OCTOPUS, SRC_SEG],
    tool: { href: "/ecosystem/", label: "Compare tariffs against your load" },
    related: ["storage-economics", "running-costs"],
  },
  {
    slug: "grants-and-vat",
    section: "grants",
    title: "Grants, VAT and the paperwork that matters",
    description:
      "What the current schemes pay for, which one touches solar, the VAT deadline, and the certificates to keep for the life of the system.",
    updated: "2026-11-28",
    readMinutes: 6,
    blocks: [
      {
        type: "p",
        text: "The first thing to know about grants for solar is that, at the time of writing, none of the national schemes pays for solar panels. They pay for heat pumps, insulation and energy performance. The relief that touches solar directly is VAT, and it has a deadline.",
      },
      { type: "h", text: "The schemes, as read on 24 November 2026" },
      {
        type: "table",
        head: ["Scheme", "Scope", "What it pays"],
        rows: GRANTS.filter((grant) => grant.id !== "vat").map((grant) => [
          grant.name,
          grant.scope,
          `${grant.amount} (${grant.deadline})`,
        ]),
      },
      {
        type: "p",
        text: "The table is generated from the same data the calculator uses, so the two cannot drift apart. Each scheme's own page is linked at the foot of this article. Grant rules and budgets change, sometimes at short notice, and an installer who promises a grant before it is approved is promising something they do not control.",
      },
      { type: "h", text: "VAT: the one that applies to solar" },
      {
        type: "p",
        text: "Installation of qualifying energy-saving materials in a home is zero-rated for VAT until 31 March 2027. From 1 April 2027 the rate reverts to the reduced rate of 5 per cent, so the same installation costs about 5 per cent more. The relief applies to the supply and installation by a business, not to equipment you buy and fit yourself, and it does not cover everything: windows, doors and gas boilers are outside it.",
      },
      {
        type: "p",
        text: "Timing matters because the rate depends on when the supply is made. If your installation straddles the deadline, ask the installer which date they will invoice on and get it in the quote.",
      },
      { type: "h", text: "The paperwork to hold" },
      {
        type: "list",
        items: [
          "The MCS certificate, which is what proves the installation meets the standard and is usually required for export payments and some grant claims.",
          "The building regulations notification or completion certificate for the work.",
          "The distribution network operator's connection response, which confirms the system can export as designed.",
          "The datasheets and warranties for panels, inverter and battery, with serial numbers.",
          "The EPC, if a grant or a mortgage lender asks for one.",
        ],
      },
      { type: "h", text: "Legal points worth checking before you sign" },
      {
        type: "p",
        text: "Roof-mounted solar on a house in England is usually permitted development, but listed buildings, conservation areas, flats and some new-build estates are different, and Scotland, Wales and Northern Ireland have their own rules. Your local planning authority is the only reliable answer. If you rent, you need the landlord's written consent. If the property is mortgaged, check the lender's conditions, and tell your buildings insurer that the system exists.",
      },
      {
        type: "p",
        text: "For a battery, check where it can go: not in a bedroom, not in a route that blocks escape, and within the manufacturer's temperature limits. An installer should be able to show you the standard they are working to.",
      },
      {
        type: "callout",
        title: "Do not pay the balance without the certificates",
        text: "The MCS certificate and the network connection letter are the two documents that are hardest to obtain after the installers have gone.",
      },
    ],
    sources: [
      ...GRANTS.filter((grant) => grant.id !== "vat").map((grant) => ({
        label: grant.name,
        url: grant.url,
        read: "read 24 November 2026",
      })),
      SRC_VAT,
    ],
    tool: { href: "/solar-calculator/", label: "Check which grants apply to you" },
    related: ["bills-epc-and-heat", "storage-economics"],
  },
];

// ---------- lookups ----------

export function sectionById(id: string) {
  return SECTIONS.find((section) => section.id === id);
}

export function articlesIn(section: SectionId): Article[] {
  return ARTICLES.filter((article) => article.section === section);
}

export function articleBySlug(section: string, slug: string): Article | undefined {
  return ARTICLES.find((article) => article.section === section && article.slug === slug);
}

export function relatedArticles(article: Article): Article[] {
  return (article.related ?? [])
    .map((slug) => ARTICLES.find((candidate) => candidate.slug === slug))
    .filter((candidate): candidate is Article => Boolean(candidate));
}

export function articleHref(article: Article): string {
  return `/library/${article.section}/${article.slug}/`;
}
