/**
 * Seed 50+ realistic jobs into Supabase.
 *
 * Usage: npx tsx scripts/seed-jobs.ts
 *
 * Reads NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from .env.local
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve } from "path";

// ── Load .env.local ──
function loadEnv() {
  const envPath = resolve(__dirname, "../.env.local");
  const content = readFileSync(envPath, "utf-8");
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnv();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false },
});

// ── Helpers ──
function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

// ── Job definitions ──
interface SeedJob {
  title: string;
  description: string;
  city: string;
  postal_code: string;
  budget_min: number | null;
  budget_max: number | null;
  status: "open" | "in_progress" | "completed" | "cancelled";
  deadline: string | null;
  category_slug: string;
}

const jobs: SeedJob[] = [
  // ─── Bad & Våtrom ───
  {
    title: "Totalrenovering av baderom 8 kvm",
    description: "Vi skal renovere badet i 2. etasje. Rommet er ca. 8 kvm med eksisterende fliser som må fjernes. Ønsker nytt membran, fliser på gulv og vegger, dusjhjørne, toalett og servant. Rørlegger trengs også.",
    city: "Oslo",
    postal_code: "0571",
    budget_min: 150000,
    budget_max: 250000,
    status: "open",
    deadline: daysFromNow(21),
    category_slug: "baderom",
  },
  {
    title: "Membranlegging i nytt bad",
    description: "Nybygg der vi trenger sertifisert membranlegging i to baderom. Totalt ca. 12 kvm. Vegger og gulv. Alt grunnarbeid er ferdig.",
    city: "Bergen",
    postal_code: "5003",
    budget_min: 25000,
    budget_max: 40000,
    status: "open",
    deadline: daysFromNow(14),
    category_slug: "membranlegging",
  },
  {
    title: "Flislegging i entré og gang",
    description: "Skal legge store rektangulære fliser (60x120) i entré og gang på ca. 15 kvm. Gulvet er plant og klart. Flisene er innkjøpt.",
    city: "Trondheim",
    postal_code: "7014",
    budget_min: 15000,
    budget_max: 25000,
    status: "open",
    deadline: daysFromNow(10),
    category_slug: "flislegging",
  },
  {
    title: "Nytt toalett og servant på gjestebad",
    description: "Ønsker å bytte toalett og servant på gjestebad. Vegghengt toalett med innebygd sisterne. Eksisterende rør kan benyttes.",
    city: "Stavanger",
    postal_code: "4006",
    budget_min: 8000,
    budget_max: 15000,
    status: "open",
    deadline: daysFromNow(30),
    category_slug: "sanitararbeid",
  },
  {
    title: "Tetting av lekkasje i dusjsone",
    description: "Det lekker vann gjennom taket i etasjen under. Trolig membransvikt i dusjsonen. Trenger fagfolk som kan utbedre raskt.",
    city: "Kristiansand",
    postal_code: "4612",
    budget_min: 10000,
    budget_max: 30000,
    status: "open",
    deadline: daysFromNow(3),
    category_slug: "vatromstetting",
  },

  // ─── Kjøkken & Garderobe ───
  {
    title: "Montering av nytt IKEA-kjøkken",
    description: "Vi har kjøpt komplett IKEA-kjøkken med 14 overskap, 10 underskap, benkeplater i laminat og hvitevarer. Trenger hjelp til montering og tilpasning. Rørlegger og elektriker er bestilt separat.",
    city: "Oslo",
    postal_code: "0485",
    budget_min: 20000,
    budget_max: 35000,
    status: "open",
    deadline: daysFromNow(7),
    category_slug: "kjokken",
  },
  {
    title: "Steinbenkeplate til kjøkkenøy",
    description: "Trenger tilvirkning og montering av benkeplate i kvarts til en kjøkkenøy. Mål: ca. 240x90 cm med utskjæring for kum.",
    city: "Bærum",
    postal_code: "1337",
    budget_min: 15000,
    budget_max: 30000,
    status: "open",
    deadline: daysFromNow(28),
    category_slug: "benkeplater",
  },
  {
    title: "Skreddersydd garderobe i soverom",
    description: "Ønsker innebygd garderobe med skyvedører i et soverom. Bredde 3 meter, høyde 2,4 meter. Vil ha innredning med hyller, skuffer og stenger.",
    city: "Drammen",
    postal_code: "3015",
    budget_min: 25000,
    budget_max: 45000,
    status: "open",
    deadline: daysFromNow(35),
    category_slug: "garderobelosninger",
  },
  {
    title: "Installasjon av oppvaskmaskin",
    description: "Nyinnkjøpt oppvaskmaskin som trenger tilkobling til vann og avløp. Det finnes eksisterende tilkoblinger under benken.",
    city: "Tromsø",
    postal_code: "9008",
    budget_min: 1500,
    budget_max: 3000,
    status: "completed",
    deadline: null,
    category_slug: "hvitevarer",
  },

  // ─── Gulv & Overflater ───
  {
    title: "Legging av parkett i hele 1. etasje",
    description: "Skal legge eikeparkett i stue, gang og tre soverom. Totalt ca. 75 kvm. Eksisterende teppe skal fjernes. Parkett er bestilt og ankommer om 2 uker.",
    city: "Fredrikstad",
    postal_code: "1606",
    budget_min: 35000,
    budget_max: 55000,
    status: "open",
    deadline: daysFromNow(18),
    category_slug: "parkett",
  },
  {
    title: "Laminat i hybel 30 kvm",
    description: "Enkel legging av laminat i en utleiehybel. Gulvet er jevnt og klart. Laminat og underlag er kjøpt inn.",
    city: "Bodø",
    postal_code: "8006",
    budget_min: 5000,
    budget_max: 10000,
    status: "open",
    deadline: daysFromNow(14),
    category_slug: "laminat",
  },
  {
    title: "Vinylgulv på bad og vaskerom",
    description: "Ønsker å legge vinylgulv (click-system) på bad og vaskerom, totalt 8 kvm. Eksisterende linoleum skal fjernes først.",
    city: "Ålesund",
    postal_code: "6003",
    budget_min: 8000,
    budget_max: 15000,
    status: "open",
    deadline: daysFromNow(21),
    category_slug: "vinylgulv",
  },
  {
    title: "Epoxybelegg i garasje",
    description: "Garasjegulv på ca. 35 kvm som trenger epoxybelegg. Betongen er ca. 5 år gammel og i god stand. Ønsker grå farge med antiglid.",
    city: "Sandnes",
    postal_code: "4307",
    budget_min: 15000,
    budget_max: 25000,
    status: "open",
    deadline: daysFromNow(28),
    category_slug: "epoxygulv",
  },
  {
    title: "Sliping og lakkering av eikegulv",
    description: "Ca. 50 kvm eikeparkett som trenger sliping og tre strøk lakk. Gulvet er ca. 20 år gammelt med noe slitasje i gangsonene.",
    city: "Lillehammer",
    postal_code: "2609",
    budget_min: 20000,
    budget_max: 35000,
    status: "in_progress",
    deadline: daysFromNow(-2),
    category_slug: "gulvsliping",
  },

  // ─── Tak & Fasade ───
  {
    title: "Omlegging av takstein på enebolig",
    description: "Enebolig fra 1985 med betongtakstein som trenger omlegging. Ca. 160 kvm takflate. Behov for ny undertak og lekter. Takrenner skal også skiftes.",
    city: "Oslo",
    postal_code: "0770",
    budget_min: 200000,
    budget_max: 350000,
    status: "open",
    deadline: daysFromNow(45),
    category_slug: "takarbeid",
  },
  {
    title: "Ny fasadekledning i trekledning",
    description: "Halvparten av huset har gammel trekledning som må skiftes. Ca. 60 kvm fasade. Ønsker stående kledning i malmfuru med beis.",
    city: "Hamar",
    postal_code: "2317",
    budget_min: 80000,
    budget_max: 140000,
    status: "open",
    deadline: daysFromNow(60),
    category_slug: "fasade",
  },
  {
    title: "Nye takrenner og nedløp",
    description: "Trenger nye takrenner og nedløp rundt hele huset. Ca. 40 løpemeter. Ønsker stål i sort farge. De gamle er rustne og lekker.",
    city: "Kongsberg",
    postal_code: "3611",
    budget_min: 15000,
    budget_max: 25000,
    status: "open",
    deadline: daysFromNow(14),
    category_slug: "takrenner",
  },
  {
    title: "Etterisolering av loftsetasje",
    description: "Loftet i eneboligen har kun 10 cm isolasjon. Ønsker etterisolering opp til 30 cm med blåseisolasjon. Ca. 80 kvm.",
    city: "Trondheim",
    postal_code: "7020",
    budget_min: 25000,
    budget_max: 45000,
    status: "open",
    deadline: null,
    category_slug: "etterisolering",
  },
  {
    title: "Renovering av balkong med ny membran",
    description: "Balkong på 12 kvm med sprekker i betong og slitt membran. Trenger utbedring av betong, ny membran og nye fliser.",
    city: "Bergen",
    postal_code: "5052",
    budget_min: 40000,
    budget_max: 70000,
    status: "in_progress",
    deadline: daysFromNow(7),
    category_slug: "balkongrenovering",
  },
  {
    title: "Akutt taktetting etter storm",
    description: "Noen takplater løsnet under stormen i går. Det regner inn i stua. Trenger akutt tetting og varig reparasjon.",
    city: "Molde",
    postal_code: "6413",
    budget_min: 5000,
    budget_max: 20000,
    status: "open",
    deadline: daysFromNow(1),
    category_slug: "taktetting",
  },
  {
    title: "Montering av to takvinduer på loft",
    description: "Skal innrede loftet og trenger to Velux-takvinduer (78x118). Takkonstruksjonen er inspissert og godkjent av bygningsingeniør.",
    city: "Sandefjord",
    postal_code: "3211",
    budget_min: 30000,
    budget_max: 50000,
    status: "open",
    deadline: daysFromNow(30),
    category_slug: "takvindu",
  },

  // ─── Hage & Utendørs ───
  {
    title: "Komplett hagedesign for ny tomt",
    description: "Vi har bygget nytt hus og trenger full hageplanlegging: plen, beplantning, gangveier, terrasse og belysning. Tomten er ca. 600 kvm.",
    city: "Stavanger",
    postal_code: "4020",
    budget_min: 100000,
    budget_max: 250000,
    status: "open",
    deadline: daysFromNow(60),
    category_slug: "hagedesign",
  },
  {
    title: "Bygging av terrasse 25 kvm",
    description: "Ønsker ny terrasse i trykkimpregnert tre med rekkverk. Ca. 25 kvm, 60 cm over bakkenivå. Fundamentering med pilarer.",
    city: "Kristiansand",
    postal_code: "4630",
    budget_min: 40000,
    budget_max: 70000,
    status: "open",
    deadline: daysFromNow(21),
    category_slug: "terrasse",
  },
  {
    title: "Montering av stakittgjerde rundt hagen",
    description: "Trenger hvitt stakittgjerde rundt hagen, ca. 45 løpemeter. Inkludert en port. Grunnarbeid med stolper i betong.",
    city: "Tønsberg",
    postal_code: "3111",
    budget_min: 30000,
    budget_max: 50000,
    status: "open",
    deadline: daysFromNow(28),
    category_slug: "gjerde",
  },
  {
    title: "Drenering rundt grunnmur",
    description: "Fuktproblemer i kjeller pga. manglende drenering. Trenger graving, drensrør, fiberduk og pukklag rundt hele huset. Ca. 50 løpemeter.",
    city: "Oslo",
    postal_code: "0680",
    budget_min: 80000,
    budget_max: 150000,
    status: "open",
    deadline: null,
    category_slug: "drenering",
  },
  {
    title: "Bygging av dobbel garasje",
    description: "Ønsker dobbel garasje i tre med isolert tak, strøm og automatisk port. Ca. 40 kvm. Byggesøknad er innvilget.",
    city: "Bærum",
    postal_code: "1357",
    budget_min: 250000,
    budget_max: 400000,
    status: "open",
    deadline: daysFromNow(90),
    category_slug: "garasje",
  },
  {
    title: "Felling av tre store bjørketrær",
    description: "Tre store bjørketrær nær husveggen som må felles. Det ene lener mot garasjen, så det trengs klatretekniker. Stubbefresing ønskes også.",
    city: "Asker",
    postal_code: "1372",
    budget_min: 15000,
    budget_max: 30000,
    status: "completed",
    deadline: null,
    category_slug: "trefelling",
  },
  {
    title: "Belegningsstein i innkjørsel",
    description: "Legging av belegningsstein i innkjørsel og gangvei. Ca. 45 kvm. Grunnarbeidet med duk og pukk må gjøres. Stein er ikke innkjøpt.",
    city: "Drammen",
    postal_code: "3019",
    budget_min: 50000,
    budget_max: 90000,
    status: "open",
    deadline: daysFromNow(35),
    category_slug: "utemiljo",
  },

  // ─── Elektro & Teknikk ───
  {
    title: "Oppgradering av sikringsskap",
    description: "Gammelt sikringsskap fra 1978 med skrusikringer. Trenger nytt skap med automatsikringer og jordfeilbryter. Enebolig med 3 etasjer.",
    city: "Bergen",
    postal_code: "5009",
    budget_min: 20000,
    budget_max: 40000,
    status: "open",
    deadline: daysFromNow(14),
    category_slug: "sikringsskap",
  },
  {
    title: "Installasjon av elbil-lader i borettslag",
    description: "Vi trenger elbil-lader i felles garasjeanlegg. Easee-lader er kjøpt. Elektriker trengs for å dra kabel fra tavle og montere.",
    city: "Oslo",
    postal_code: "0590",
    budget_min: 8000,
    budget_max: 15000,
    status: "open",
    deadline: daysFromNow(10),
    category_slug: "elbil-lader",
  },
  {
    title: "Solcelleanlegg på enebolig",
    description: "Ønsker solcelleanlegg på sørvendt tak. Ca. 40 kvm takflate tilgjengelig. Vil ha tilbud på komplett anlegg med batteri og tilkobling til strømnettet.",
    city: "Stavanger",
    postal_code: "4015",
    budget_min: 150000,
    budget_max: 300000,
    status: "open",
    deadline: null,
    category_slug: "solceller",
  },
  {
    title: "Smart-hjem-installasjon",
    description: "Ønsker smart-hjem-system med styring av lys, varme og lås via app. Huset har 8 rom. Foretrekker Futurehome eller tilsvarende.",
    city: "Trondheim",
    postal_code: "7030",
    budget_min: 30000,
    budget_max: 60000,
    status: "in_progress",
    deadline: daysFromNow(5),
    category_slug: "smart-hjem",
  },
  {
    title: "Alarm og kameraovervåkning",
    description: "Trenger alarm med dør/vindussensorer og 4 utendørs overvåkningskameraer med nattvisjon. Enebolig i utkanten av byen.",
    city: "Fredrikstad",
    postal_code: "1605",
    budget_min: 15000,
    budget_max: 30000,
    status: "open",
    deadline: daysFromNow(21),
    category_slug: "alarm-sikkerhet",
  },
  {
    title: "Ny belysning i stue og kjøkken",
    description: "Vil oppgradere belysningen med dimbare LED-spotter i himling og pendellamper over kjøkkenøy. Ca. 20 nye punkter.",
    city: "Sandnes",
    postal_code: "4313",
    budget_min: 10000,
    budget_max: 20000,
    status: "open",
    deadline: daysFromNow(14),
    category_slug: "belysning",
  },

  // ─── Rør & VVS ───
  {
    title: "Utskifting av gamle vannrør",
    description: "Enebolig fra 1965 med galvaniserte vannrør som må skiftes til kobber/PEX. Hele 1. og 2. etasje. Dårlig trykk og rustfarget vann.",
    city: "Oslo",
    postal_code: "0475",
    budget_min: 60000,
    budget_max: 100000,
    status: "open",
    deadline: daysFromNow(30),
    category_slug: "rorlegger",
  },
  {
    title: "Installasjon av luft-til-luft varmepumpe",
    description: "Vil installere varmepumpe i stue/allrom. Huset er ca. 120 kvm over to plan. Ønsker anbefalinger på modell og fast pris på montering.",
    city: "Tromsø",
    postal_code: "9009",
    budget_min: 15000,
    budget_max: 30000,
    status: "open",
    deadline: daysFromNow(14),
    category_slug: "varmesystemer",
  },
  {
    title: "Akutt vannlekkasje under kjøkkenvasken",
    description: "Det drypper fra rørene under kjøkkenvasken. Oppdaget i dag morges. Trenger rørlegger som kan komme raskt.",
    city: "Bergen",
    postal_code: "5058",
    budget_min: 2000,
    budget_max: 8000,
    status: "open",
    deadline: daysFromNow(0),
    category_slug: "vannlekkasje",
  },
  {
    title: "Staking av avløp i kjeller",
    description: "Avløpet i kjelleren er tregt og det lukter vondt. Trenger staking og eventuelt kamerainspeksjon for å finne årsaken.",
    city: "Larvik",
    postal_code: "3256",
    budget_min: 3000,
    budget_max: 8000,
    status: "completed",
    deadline: null,
    category_slug: "avlop",
  },
  {
    title: "Ny varmtvannsbereder 200 liter",
    description: "Gammel bereder fra 2005 må skiftes. Trenger ny 200-liter bereder montert på vegg i teknisk rom. Eksisterende tilkoblinger.",
    city: "Skien",
    postal_code: "3717",
    budget_min: 8000,
    budget_max: 15000,
    status: "open",
    deadline: daysFromNow(7),
    category_slug: "varmtvannsbereder",
  },
  {
    title: "Vannbåren gulvvarme i nytt bad",
    description: "Skal legge vannbåren gulvvarme i baderom på 7 kvm. Rørlegger for tilkobling til eksisterende sentralvarmeanlegg. Støping inkludert.",
    city: "Hamar",
    postal_code: "2315",
    budget_min: 15000,
    budget_max: 30000,
    status: "in_progress",
    deadline: daysFromNow(3),
    category_slug: "gulvvarme",
  },

  // ─── Maling & Overflatebehandling ───
  {
    title: "Maling av hele leiligheten",
    description: "3-roms leilighet på 75 kvm som trenger maling i alle rom. Veggene er sparklet og klare. Ønsker hvit NCS S 0502-Y i stue og soverom.",
    city: "Oslo",
    postal_code: "0566",
    budget_min: 25000,
    budget_max: 40000,
    status: "open",
    deadline: daysFromNow(10),
    category_slug: "maling",
  },
  {
    title: "Tapetsering av stue",
    description: "Vil tapetsere én vegg i stuen med mønstret tapet og male resten. Ca. 4,5 meter bred vegg, 2,6 meter høy. Tapet er valgt.",
    city: "Kristiansand",
    postal_code: "4616",
    budget_min: 5000,
    budget_max: 10000,
    status: "open",
    deadline: daysFromNow(21),
    category_slug: "tapetsering",
  },
  {
    title: "Beising av hytte",
    description: "Hytte med liggende trekledning som trenger ny beis. Ca. 100 kvm fasade. Gammel beis er flassende og må skrapes/vaskes først.",
    city: "Hemsedal",
    postal_code: "3560",
    budget_min: 30000,
    budget_max: 50000,
    status: "open",
    deadline: daysFromNow(45),
    category_slug: "beis-lakk",
  },
  {
    title: "Sparkling av vegger og tak i stue",
    description: "Stue på ca. 30 kvm der veggene har ujevnheter og sprekker. Trenger full sparkling av alle vegger og tak før maling.",
    city: "Moss",
    postal_code: "1531",
    budget_min: 10000,
    budget_max: 20000,
    status: "open",
    deadline: daysFromNow(14),
    category_slug: "sparkling",
  },
  {
    title: "Maling av hus utvendig",
    description: "Enebolig med trekledning som trenger ny utvendig maling. Ca. 140 kvm fasade. Maling er kjøpt (Jotun Demidekk). Trenger vask, skraping og to strøk.",
    city: "Trondheim",
    postal_code: "7040",
    budget_min: 40000,
    budget_max: 70000,
    status: "open",
    deadline: daysFromNow(28),
    category_slug: "fasademaling",
  },
  {
    title: "Dekorativ betongeffekt på vegg",
    description: "Ønsker å lage en accent-vegg i stuen med betongeffekt (microcement-look). Veggen er ca. 3x2,6 meter. Inspirasjon fra Pinterest deles.",
    city: "Oslo",
    postal_code: "0260",
    budget_min: 8000,
    budget_max: 15000,
    status: "in_progress",
    deadline: daysFromNow(5),
    category_slug: "dekorasjonsmaling",
  },

  // ─── Snekker & Bygg ───
  {
    title: "Tilbygg 20 kvm på enebolig",
    description: "Planlegger tilbygg til enebolig for å utvide stue/kjøkken. Ca. 20 kvm. Arkitekttegninger foreligger. Byggesøknad er sendt. Trenger totalentreprenør.",
    city: "Bergen",
    postal_code: "5072",
    budget_min: 300000,
    budget_max: 500000,
    status: "open",
    deadline: daysFromNow(90),
    category_slug: "tilbygg",
  },
  {
    title: "Innglassing av veranda",
    description: "Eksisterende veranda på 15 kvm skal innglasses med skyvevindu-system. Trengulv og elektrisitet er på plass.",
    city: "Stavanger",
    postal_code: "4021",
    budget_min: 80000,
    budget_max: 130000,
    status: "open",
    deadline: daysFromNow(45),
    category_slug: "verandabygging",
  },
  {
    title: "Innredning av loft til soverom",
    description: "Vil innrede ubrukt loft til to soverom og et bad. Ca. 40 kvm. Trenger isolering, kledning, elektro og rør. Tegninger fra arkitekt.",
    city: "Drammen",
    postal_code: "3012",
    budget_min: 200000,
    budget_max: 350000,
    status: "open",
    deadline: daysFromNow(60),
    category_slug: "bod-loft",
  },
  {
    title: "Skifte 8 vinduer til energiglass",
    description: "Enebolig fra 1990 med originale 2-lags vinduer. Vil bytte 8 vinduer til 3-lags energiglass. Standardstørrelser, ingen spesialbestilling.",
    city: "Tromsø",
    postal_code: "9012",
    budget_min: 80000,
    budget_max: 120000,
    status: "open",
    deadline: null,
    category_slug: "vinduer",
  },
  {
    title: "Ny ytterdør med sidefelt",
    description: "Trenger ny ytterdør med glass-sidefelt. Åpning ca. 140x220 cm. Ønsker isolert ståldør i antrasittgrå med smart-lås.",
    city: "Lillestrøm",
    postal_code: "2000",
    budget_min: 20000,
    budget_max: 35000,
    status: "open",
    deadline: daysFromNow(21),
    category_slug: "dorer",
  },
  {
    title: "Muring av peis og pipe",
    description: "Ønsker ny vedfyrt peis med pipetilkobling i stuen. Gulvet er betong. Trenger murer for pipe gjennom loft og tak, samt peisinnforing.",
    city: "Gjøvik",
    postal_code: "2821",
    budget_min: 50000,
    budget_max: 90000,
    status: "in_progress",
    deadline: daysFromNow(14),
    category_slug: "murerarbeid",
  },
  {
    title: "Støping av grunnmur for tilbygg",
    description: "Grunnmur for planlagt tilbygg på 20 kvm. Graving er utført. Trenger forskaling, armering og støping. Ingeniørberegninger foreligger.",
    city: "Oslo",
    postal_code: "0689",
    budget_min: 60000,
    budget_max: 100000,
    status: "open",
    deadline: daysFromNow(14),
    category_slug: "betongarbeid",
  },

  // ─── Service & Annet ───
  {
    title: "Flyttevask av leilighet",
    description: "Trenger grundig flyttevask av 3-roms leilighet på 80 kvm før overlevering til ny eier. Inkludert vindusvask og ovnsrens.",
    city: "Oslo",
    postal_code: "0179",
    budget_min: 3000,
    budget_max: 6000,
    status: "open",
    deadline: daysFromNow(5),
    category_slug: "renhold",
  },
  {
    title: "Flytting fra Oslo til Bergen",
    description: "Skal flytte innboet i 4-roms leilighet fra Oslo til Bergen. Ca. 35 kubikk. Trenger pakking, transport og bærehjelp i begge ender.",
    city: "Oslo",
    postal_code: "0566",
    budget_min: 20000,
    budget_max: 40000,
    status: "open",
    deadline: daysFromNow(14),
    category_slug: "flytting",
  },
  {
    title: "Bytte av lås etter innbrudd",
    description: "Innbrudd i natt. Trenger utskifting av lås i ytterdør og sikring av vindu i 1. etasje. Ønsker høysikkerhetslås.",
    city: "Drammen",
    postal_code: "3014",
    budget_min: 3000,
    budget_max: 8000,
    status: "completed",
    deadline: null,
    category_slug: "lasesmed",
  },
  {
    title: "Museproblem i garasje og kjeller",
    description: "Fått mus i garasje og kjeller. Sett spor og hørt lyder. Trenger profesjonell kartlegging, bekjempelse og tetting av inngangspunkter.",
    city: "Asker",
    postal_code: "1383",
    budget_min: 5000,
    budget_max: 12000,
    status: "open",
    deadline: daysFromNow(7),
    category_slug: "skadedyrkontroll",
  },
  {
    title: "Glassrekkverk på balkong",
    description: "Montering av herdet glassrekkverk på balkong i 3. etasje. Ca. 5 løpemeter. Behov for måltaking og montering på stålbjelke.",
    city: "Bergen",
    postal_code: "5003",
    budget_min: 25000,
    budget_max: 45000,
    status: "open",
    deadline: daysFromNow(28),
    category_slug: "glassmaker",
  },
  {
    title: "Sveising av stålrekkverk for utendørstrapp",
    description: "Trenger skreddersydd stålrekkverk for utendørstrapp med 12 trinn. Pulverlakkert i sort. Inkludert montering.",
    city: "Trondheim",
    postal_code: "7018",
    budget_min: 20000,
    budget_max: 35000,
    status: "open",
    deadline: daysFromNow(21),
    category_slug: "sveiser",
  },
  {
    title: "Diverse småreparasjoner etter overtagelse",
    description: "Nylig kjøpt hus og trenger diverse småreparasjoner: list som mangler, en dør som henger skjevt, hull i vegg som må fikses, og noen stikkontakter som er løse.",
    city: "Halden",
    postal_code: "1769",
    budget_min: 5000,
    budget_max: 10000,
    status: "cancelled",
    deadline: null,
    category_slug: "annet",
  },

  // ─── Additional variety jobs ───
  {
    title: "Baderomsrenovering i kjellerleilighet",
    description: "Komplett renovering av baderom i utleienheten i kjelleren. 5 kvm. Fjerning av gammelt, nytt membran, fliser, vegghengt toalett og dusj.",
    city: "Sarpsborg",
    postal_code: "1722",
    budget_min: 100000,
    budget_max: 180000,
    status: "open",
    deadline: daysFromNow(30),
    category_slug: "baderom",
  },
  {
    title: "Elektrisk kontroll av bolig",
    description: "Behov for el-kontroll av enebolig bygget i 1975. Ønsker full gjennomgang med rapport og eventuelle utbedringer av avvik.",
    city: "Porsgrunn",
    postal_code: "3915",
    budget_min: 5000,
    budget_max: 12000,
    status: "open",
    deadline: daysFromNow(14),
    category_slug: "elektriker",
  },
  {
    title: "Snekkerarbeid i hytte — ny trapp",
    description: "Trenger ny innvendig trapp i hytta. Den gamle er bratt og smal. Ønsker moderne trapp med rekkverk i eik. Åpning mellom etasjene er ca. 3x1 m.",
    city: "Voss",
    postal_code: "5700",
    budget_min: 40000,
    budget_max: 70000,
    status: "open",
    deadline: null,
    category_slug: "snekker",
  },
  {
    title: "Oppgradering av sentralvarmeanlegg",
    description: "Gammelt sentralvarmeanlegg med oljekjel som skal erstattes med luft-til-vann varmepumpe. 8 radiatorer og vannbåren gulvvarme i bad.",
    city: "Alta",
    postal_code: "9510",
    budget_min: 100000,
    budget_max: 200000,
    status: "cancelled",
    deadline: null,
    category_slug: "sentralvarme",
  },
  {
    title: "Planting av hekk og trær",
    description: "Trenger hjelp til planting av thujahekkplanter (ca. 25 løpemeter) og 3 frukttrær. Jorda er klargjort. Plantene er bestilt.",
    city: "Molde",
    postal_code: "6414",
    budget_min: 5000,
    budget_max: 10000,
    status: "open",
    deadline: daysFromNow(7),
    category_slug: "hagearbeid",
  },
  {
    title: "Kjøkkenviftemontasje gjennom yttervegg",
    description: "Ny kjøkkenvifte som krever avtrekkskanal gjennom yttervegg i mur. Hull ca. 150 mm diameter. Vifte er kjøpt.",
    city: "Narvik",
    postal_code: "8514",
    budget_min: 3000,
    budget_max: 7000,
    status: "in_progress",
    deadline: daysFromNow(2),
    category_slug: "innredningssnekker",
  },
  {
    title: "Ny innerdør med karm i 4 rom",
    description: "Skifte av 4 innerdører med karmer. Standardmål 80x210 cm. Dører er innkjøpt i hvit glatt utførelse. Trenger presis tilpasning og montering.",
    city: "Haugesund",
    postal_code: "5501",
    budget_min: 6000,
    budget_max: 12000,
    status: "in_progress",
    deadline: daysFromNow(3),
    category_slug: "dorer",
  },
];

async function main() {
  console.log("Seeding jobs to Supabase...\n");

  // 1. Get or create a test consumer profile
  const testEmail = "test-consumer@taskly.no";
  const testPassword = "TestConsumer2026!";

  // Check if user exists
  const { data: existingUsers } = await supabase.auth.admin.listUsers();
  let consumerId: string | null = null;

  const existing = existingUsers?.users?.find((u) => u.email === testEmail);
  if (existing) {
    consumerId = existing.id;
    console.log(`Using existing test consumer: ${consumerId}`);
  } else {
    // Create test consumer via admin API
    const { data: newUser, error: createErr } = await supabase.auth.admin.createUser({
      email: testEmail,
      password: testPassword,
      email_confirm: true,
      user_metadata: { role: "consumer", full_name: "Ola Nordmann" },
    });

    if (createErr) {
      console.error("Error creating test consumer:", createErr.message);
      process.exit(1);
    }

    consumerId = newUser.user.id;
    console.log(`Created test consumer: ${consumerId}`);
  }

  // 2. Fetch all active categories from DB (slug → id mapping)
  const { data: dbCategories, error: catErr } = await supabase
    .from("categories")
    .select("id, slug")
    .eq("is_active", true);

  if (catErr || !dbCategories) {
    console.error("Error fetching categories:", catErr?.message);
    console.error("Run sync-categories.ts first!");
    process.exit(1);
  }

  const slugToId = new Map(dbCategories.map((c) => [c.slug, c.id]));
  console.log(`Found ${slugToId.size} active categories in DB.`);

  // 3. Delete existing test jobs (idempotent re-runs)
  const { count: deletedCount } = await supabase
    .from("jobs")
    .delete({ count: "exact" })
    .eq("consumer_id", consumerId!);

  if (deletedCount && deletedCount > 0) {
    console.log(`Deleted ${deletedCount} existing test jobs.`);
  }

  // 4. Build insert rows
  const insertRows = [];
  let skipped = 0;

  for (const job of jobs) {
    const categoryId = slugToId.get(job.category_slug);
    if (!categoryId) {
      console.warn(`  Skipping "${job.title}" — category "${job.category_slug}" not in DB`);
      skipped++;
      continue;
    }

    insertRows.push({
      consumer_id: consumerId!,
      category_id: categoryId,
      title: job.title,
      description: job.description,
      city: job.city,
      postal_code: job.postal_code,
      budget_min: job.budget_min,
      budget_max: job.budget_max,
      status: job.status,
      deadline: job.deadline,
    });
  }

  // 5. Insert in batches of 25
  let inserted = 0;
  for (let i = 0; i < insertRows.length; i += 25) {
    const batch = insertRows.slice(i, i + 25);
    const { error: insertErr } = await supabase.from("jobs").insert(batch);
    if (insertErr) {
      console.error(`Insert error (batch ${i / 25 + 1}):`, insertErr.message);
    } else {
      inserted += batch.length;
    }
  }

  // 6. Verify
  const { count: totalJobs } = await supabase
    .from("jobs")
    .select("*", { count: "exact", head: true })
    .eq("consumer_id", consumerId!);

  console.log(`\nDone!`);
  console.log(`  Inserted: ${inserted} jobs`);
  console.log(`  Skipped: ${skipped} (missing category)`);
  console.log(`  Total test jobs in DB: ${totalJobs}`);

  // Status breakdown
  for (const status of ["open", "in_progress", "completed", "cancelled"] as const) {
    const count = jobs.filter((j) => j.status === status).length;
    console.log(`  ${status}: ${count}`);
  }
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
