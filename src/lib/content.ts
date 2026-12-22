/** Starting text for the solution and FAQ pages. What the admin saves under "Website content" replaces it: read it with getSiteContent(). */
export interface Solution {
  slug: string;
  segment: "residential" | "commercial" | "mini-grid";
  title: string;
  short: string;
  metaTitle: string;
  metaDescription: string;
  hero: string;
  intro: string;
  image: string;
  benefits: { title: string; text: string }[];
  typical: { label: string; system: string; runs: string }[];
  steps: string[];
  categories: string[];
}

export const SOLUTIONS: Solution[] = [
  {
    slug: "homes",
    segment: "residential",
    title: "Solar for homes",
    short: "Quiet, reliable backup for everyday essentials, comfort and peace of mind.",
    metaTitle: "Home Solar Systems in Nigeria: Inverters, Lithium Batteries & Panels",
    metaDescription:
      "Stop relying on generators. Matched home solar systems for Nigerian homes, from 3.6kW apartment backup to 10kW whole-house systems with lithium storage.",
    hero: "Power your home without the generator.",
    intro:
      "Whether you need lights and fans through the night or a whole-house system that runs your AC, we help you match the inverter, battery and panels to how your family actually uses power.",
    image: "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=1400&q=80",
    benefits: [
      { title: "Silent, clean backup", text: "No fuel queues, fumes or noise. Your system switches over in milliseconds when the grid goes." },
      { title: "Lower monthly costs", text: "Daytime solar runs your home and charges your battery, cutting grid and fuel spending." },
      { title: "Sized for your home", text: "We work from your appliance list so you don't overpay for capacity you won't use." },
      { title: "Room to grow", text: "Hybrid inverters and stackable lithium batteries let you add capacity later." },
    ],
    typical: [
      { label: "Apartment / small home", system: "3.6kW inverter · 2.56–5kWh battery · 4 panels", runs: "Lights, fans, TV, Wi-Fi, fridge" },
      { label: "Family home", system: "5kW inverter · 10kWh battery · 8 panels", runs: "Everything above plus 1HP inverter AC, washing machine" },
      { label: "Large home / duplex", system: "8–10kW inverter · 14–20kWh battery · 12–16 panels", runs: "Multiple ACs, pumping machine, kitchen appliances" },
    ],
    steps: ["Share your appliance list or use our calculator", "Get a recommended system and quote", "Confirm, pay and schedule delivery", "Installation by an authorised installer near you"],
    categories: ["inverters", "lithium-batteries", "solar-panels", "energy-storage-systems"],
  },
  {
    slug: "business",
    segment: "commercial",
    title: "Commercial & industrial",
    short: "Scalable storage that cuts diesel use and keeps operations running.",
    metaTitle: "Commercial & Industrial Solar and Energy Storage in Nigeria",
    metaDescription:
      "Reduce diesel spend and downtime with commercial solar and battery energy storage for offices, factories, hospitals, hotels, schools and filling stations across Nigeria.",
    hero: "Keep your business running and your diesel bill down.",
    intro:
      "From offices and clinics to factories and filling stations, we supply three-phase hybrid inverters, high-capacity lithium storage and all-in-one C&I cabinets, specified after a proper load assessment.",
    image: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1400&q=80",
    benefits: [
      { title: "Diesel reduction", text: "Solar and storage take the daytime load and shave peaks so generators run less." },
      { title: "Business continuity", text: "Uninterrupted power for servers, cold rooms, POS and critical equipment." },
      { title: "Three-phase ready", text: "Equipment for balanced three-phase boards, motors and pumps." },
      { title: "Bulk & project pricing", text: "Volume pricing for installers, EPCs and multi-site rollouts." },
    ],
    typical: [
      { label: "Office / clinic", system: "10–12kW inverter · 15–30kWh storage", runs: "Lighting, ACs, computers, medical equipment" },
      { label: "Supermarket / filling station", system: "3 × 10kW parallel · 30–45kWh storage", runs: "Freezers, pumps, POS, lighting" },
      { label: "Factory / estate", system: "50kW+ C&I cabinet · 100kWh+ storage", runs: "Production lines, water treatment, shared services" },
    ],
    steps: ["Site visit or share electricity bills and generator logs", "Load assessment and system design", "Proposal with equipment and payback estimate", "Supply, installation and commissioning by certified partners"],
    categories: ["inverters", "lithium-batteries", "energy-storage-systems"],
  },
  {
    slug: "mini-grid",
    segment: "mini-grid",
    title: "Mini-grid & community",
    short: "Equipment and partnership for community, rural and institutional power projects.",
    metaTitle: "Mini-Grid and Community Solar Equipment Supply in Nigeria",
    metaDescription:
      "Inverters, lithium storage and panels for mini-grid developers, NGOs, schools, health centres and community energy projects across Nigeria.",
    hero: "Power for communities, schools and health centres.",
    intro:
      "We work with project developers, NGOs and institutions to supply dependable equipment for mini-grids and community energy projects, with documentation that supports your funding and reporting.",
    image: "https://images.unsplash.com/photo-1497440001374-f26997328c1b?auto=format&fit=crop&w=1400&q=80",
    benefits: [
      { title: "Project-grade supply", text: "Consistent equipment batches, datasheets and warranty documentation for every site." },
      { title: "Scalable storage", text: "Stackable LiFePO4 and C&I cabinets that grow with the community load." },
      { title: "Technical support", text: "Specification support for developers and installers during design and commissioning." },
      { title: "Regional reach", text: "A distribution focus on the North-East and North-Central, expanding nationwide." },
    ],
    typical: [
      { label: "Health centre / school", system: "5–10kW inverter · 10–20kWh storage", runs: "Lighting, vaccine fridges, computers, water pumping" },
      { label: "Village mini-grid", system: "30–100kW PCS · 100kWh+ storage", runs: "Households, shops, agro-processing" },
    ],
    steps: ["Share the project scope and site data", "Equipment specification and bill of materials", "Project pricing and delivery plan", "Supply, documentation and technical support"],
    categories: ["energy-storage-systems", "inverters", "lithium-batteries", "solar-panels"],
  },
];

export interface Faq {
  q: string;
  a: string;
  group: string;
  id?: string;
}

export const FAQS: Faq[] = [
  {
    group: "Choosing a system",
    q: "What size inverter do I need for my home?",
    a: "Add up the wattage of the appliances you want to run at the same time, multiply by 1.25 for headroom, then choose the next standard size. Most family homes that want to run one 1HP inverter AC are comfortable on a 5kW, 48V hybrid inverter. Our solar calculator does this for you, and our team will check it for free.",
  },
  {
    group: "Choosing a system",
    q: "How long will my battery last during an outage?",
    a: "Divide the usable battery energy by your average load. For example, a 10.24kWh lithium battery at 90% usable depth supplies about 9.2kWh, which runs a 600W evening load for roughly 15 hours. Solar recharges it the next day.",
  },
  {
    group: "Choosing a system",
    q: "Should I choose lithium or lead-acid batteries?",
    a: "For systems that cycle daily, LiFePO4 lithium usually costs less over its life: it delivers more usable energy, lasts many more cycles, needs no maintenance and handles heat better. Lead-acid can still suit small, rarely used backup systems on a tight budget.",
  },
  {
    group: "Choosing a system",
    q: "Hybrid or off-grid inverter: which do I need?",
    a: "If you have a grid connection, even an unreliable one, a hybrid inverter makes the most of solar, battery and grid automatically. If the site has no grid at all, an off-grid inverter is simpler and more cost-effective.",
  },
  {
    group: "Ordering & payment",
    q: "How do I order?",
    a: "Add priced products to your cart and check out, or request a quote for systems, bulk quantities and items marked “price on request”. Our team confirms availability and delivery cost with you before dispatch.",
  },
  {
    group: "Ordering & payment",
    q: "How can I pay?",
    a: "You can pay by bank transfer using your order number as the reference. Where card payment is enabled, you can also pay securely online by card, bank transfer or USSD through Paystack. We never ask for card details by phone or WhatsApp.",
  },
  {
    group: "Ordering & payment",
    q: "Why do some products say “price on request”?",
    a: "Prices for some equipment change with exchange rates and stock. For those items, and for project and bulk orders, we confirm a current price with you directly so you always get an accurate quote.",
  },
  {
    group: "Delivery & installation",
    id: "delivery",
    q: "Do you deliver nationwide?",
    a: "Yes. We deliver across Nigeria, with a regional focus on the North-East and North-Central. Delivery cost depends on your location and order size and is confirmed with you before dispatch.",
  },
  {
    group: "Delivery & installation",
    q: "Do you install?",
    a: "We connect you with authorised installers in your area and support them with product training and technical guidance. Tick “I'd like installation support” at checkout or mention it in your quote request.",
  },
  {
    group: "Warranty & support",
    id: "warranty",
    q: "What warranty do your products have?",
    a: "Warranty terms depend on the product and are shown on each product page and in the downloadable warranty documents. Keep your invoice and serial numbers, and contact us first if you notice a problem so we can help you through the claim.",
  },
  {
    group: "Warranty & support",
    q: "Who do I contact for after-sales support?",
    a: "Contact our team by phone, WhatsApp or the contact form with your order number and a short description or photo of the issue. We work with your installer to resolve it quickly.",
  },
  {
    group: "Partners",
    q: "How do I become a dealer or installer partner?",
    a: "Apply through the Partners page. We review every application and contact you to discuss pricing, training and support. Approved partners can be listed on our dealer locator.",
  },
];
