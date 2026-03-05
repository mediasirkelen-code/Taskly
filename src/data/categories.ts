export interface CategoryItem {
  name: string;
  icon: string;
  slug: string;
  description: string;
  relatedSlugs: string[];
}

export interface CategoryGroup {
  title: string;
  items: CategoryItem[];
}

export const categoryGroups: CategoryGroup[] = [
  {
    title: "Bad & Våtrom",
    items: [
      {
        name: "Baderom",
        icon: "/icons/categories/baderom.svg",
        slug: "baderom",
        description:
          "Komplett baderomsrenovering, membranlegging, flislegging og montering av sanitærutstyr. Få anbud fra erfarne baderomsspesialister.",
        relatedSlugs: ["rorlegger", "flislegging", "elektriker"],
      },
      {
        name: "Membranlegging",
        icon: "/icons/categories/membranlegging.svg",
        slug: "membranlegging",
        description:
          "Profesjonell membranlegging i våtrom etter gjeldende krav. Sertifiserte fagfolk som sikrer tett og varig løsning.",
        relatedSlugs: ["baderom", "flislegging", "vatromstetting"],
      },
      {
        name: "Flislegging",
        icon: "/icons/categories/flislegging.svg",
        slug: "flislegging",
        description:
          "Legging av fliser på bad, kjøkken og gulv. Erfarne flisleggere med øye for detaljer og presisjon.",
        relatedSlugs: ["baderom", "membranlegging", "gulvlegging"],
      },
      {
        name: "Sanitærarbeid",
        icon: "/icons/categories/sanitararbeid.svg",
        slug: "sanitararbeid",
        description:
          "Montering og utskifting av toalett, servant, dusjkabinett og badekar. Profesjonell sanitærinstallasjon.",
        relatedSlugs: ["baderom", "rorlegger", "membranlegging"],
      },
      {
        name: "Baderomsdesign",
        icon: "/icons/categories/baderomsdesign.svg",
        slug: "baderomsdesign",
        description:
          "Rådgivning og design av baderom med fokus på funksjon, stil og materialvalg. Skreddersydde planløsninger.",
        relatedSlugs: ["baderom", "flislegging", "sanitararbeid"],
      },
      {
        name: "Våtromstetting",
        icon: "/icons/categories/vatromstetting.svg",
        slug: "vatromstetting",
        description:
          "Tetting og utbedring av lekkasjer i våtrom. Rask og pålitelig service ved vannproblemer.",
        relatedSlugs: ["membranlegging", "rorlegger", "baderom"],
      },
    ],
  },
  {
    title: "Kjøkken & Garderobe",
    items: [
      {
        name: "Kjøkken",
        icon: "/icons/categories/kjokken.svg",
        slug: "kjokken",
        description:
          "Kjøkkenmontering, ny innredning, benkeplate og tilpasning. Finn sertifiserte kjøkkensnekker i ditt område.",
        relatedSlugs: ["benkeplater", "elektriker", "rorlegger"],
      },
      {
        name: "Benkeplater",
        icon: "/icons/categories/benkeplater.svg",
        slug: "benkeplater",
        description:
          "Tilpasning og montering av benkeplater i stein, laminat eller heltre. Presist arbeid for et flott kjøkken.",
        relatedSlugs: ["kjokken", "innredningssnekker", "snekker"],
      },
      {
        name: "Garderobeløsninger",
        icon: "/icons/categories/garderobelosninger.svg",
        slug: "garderobelosninger",
        description:
          "Skreddersydde garderobeløsninger med skyvedører, innredning og belysning. Maks utnyttelse av plassen.",
        relatedSlugs: ["innredningssnekker", "snekker", "belysning"],
      },
      {
        name: "Innredningssnekker",
        icon: "/icons/categories/innredningssnekker.svg",
        slug: "innredningssnekker",
        description:
          "Spesialtilpasset innredning, hyller, skap og oppbevaringsløsninger. Skreddersøm i tre og platematerialer.",
        relatedSlugs: ["snekker", "garderobelosninger", "kjokken"],
      },
      {
        name: "Hvitevareinstallasjon",
        icon: "/icons/categories/hvitevarer.svg",
        slug: "hvitevarer",
        description:
          "Installasjon og tilkobling av oppvaskmaskin, komfyr, kjøleskap og vaskemaskin. Trygg og forskriftsmessig montering.",
        relatedSlugs: ["kjokken", "elektriker", "rorlegger"],
      },
    ],
  },
  {
    title: "Gulv & Overflater",
    items: [
      {
        name: "Gulvlegging",
        icon: "/icons/categories/gulvlegging.svg",
        slug: "gulvlegging",
        description:
          "Legging av parkett, laminat, vinyl og fliser. Profesjonelle gulvleggere som sikrer et perfekt resultat.",
        relatedSlugs: ["parkett", "laminat", "vinylgulv"],
      },
      {
        name: "Parkett",
        icon: "/icons/categories/parkett.svg",
        slug: "parkett",
        description:
          "Legging og sliping av parkett i eik, ask og andre tresorter. Tidløst og holdbart gulv med naturlig varme.",
        relatedSlugs: ["gulvlegging", "gulvsliping", "laminat"],
      },
      {
        name: "Laminat",
        icon: "/icons/categories/laminat.svg",
        slug: "laminat",
        description:
          "Rimelig og slitesterkt laminatgulv i mange design. Rask legging med profesjonelt resultat.",
        relatedSlugs: ["gulvlegging", "parkett", "vinylgulv"],
      },
      {
        name: "Vinylgulv",
        icon: "/icons/categories/vinylgulv.svg",
        slug: "vinylgulv",
        description:
          "Vanntett og vedlikeholdsfritt vinylgulv til alle rom. Moderne design med god demping.",
        relatedSlugs: ["gulvlegging", "laminat", "epoxygulv"],
      },
      {
        name: "Epoxygulv",
        icon: "/icons/categories/epoxygulv.svg",
        slug: "epoxygulv",
        description:
          "Sømløst og slitesterkt epoxygulv for garasje, kjeller og næringsbygg. Industriell kvalitet.",
        relatedSlugs: ["gulvlegging", "betongarbeid", "garasje"],
      },
      {
        name: "Gulvsliping",
        icon: "/icons/categories/gulvsliping.svg",
        slug: "gulvsliping",
        description:
          "Sliping, lakkering og polering av tregulv. Gi gammelt parkett nytt liv med profesjonell behandling.",
        relatedSlugs: ["parkett", "gulvlegging", "beis-lakk"],
      },
    ],
  },
  {
    title: "Tak & Fasade",
    items: [
      {
        name: "Takarbeid",
        icon: "/icons/categories/takarbeid.svg",
        slug: "takarbeid",
        description:
          "Taklegging, takreparasjon, takrenner og taktetting. Sertifiserte takspesialister med garanti.",
        relatedSlugs: ["takrenner", "taktetting", "etterisolering"],
      },
      {
        name: "Fasade",
        icon: "/icons/categories/fasade.svg",
        slug: "fasade",
        description:
          "Fasadekledning, isolering, vinduer og reparasjon. Beskytt boligen med fagmessig utvendig arbeid.",
        relatedSlugs: ["etterisolering", "fasademaling", "vinduer"],
      },
      {
        name: "Takrenner",
        icon: "/icons/categories/takrenner.svg",
        slug: "takrenner",
        description:
          "Montering, utskifting og rens av takrenner og nedløp. Beskytt bygget mot vannskader.",
        relatedSlugs: ["takarbeid", "taktetting", "fasade"],
      },
      {
        name: "Etterisolering",
        icon: "/icons/categories/etterisolering.svg",
        slug: "etterisolering",
        description:
          "Etterisolering av vegger, tak og gulv. Spar energi og øk komforten i boligen.",
        relatedSlugs: ["fasade", "takarbeid", "vinduer"],
      },
      {
        name: "Balkongrenovering",
        icon: "/icons/categories/balkongrenovering.svg",
        slug: "balkongrenovering",
        description:
          "Renovering og vedlikehold av balkong med membran, fliser og rekkverk. Forleng levetiden trygt.",
        relatedSlugs: ["fasade", "membranlegging", "betongarbeid"],
      },
      {
        name: "Taktetting",
        icon: "/icons/categories/taktetting.svg",
        slug: "taktetting",
        description:
          "Akutt og planlagt taktetting ved lekkasje. Rask utrykning og varig reparasjon.",
        relatedSlugs: ["takarbeid", "takrenner", "etterisolering"],
      },
      {
        name: "Takvindu",
        icon: "/icons/categories/takvindu.svg",
        slug: "takvindu",
        description:
          "Montering og utskifting av takvinduer. Mer lys og luft på loftet med fagmessig installasjon.",
        relatedSlugs: ["takarbeid", "vinduer", "snekker"],
      },
    ],
  },
  {
    title: "Hage & Utendørs",
    items: [
      {
        name: "Hagearbeid",
        icon: "/icons/categories/hagearbeid.svg",
        slug: "hagearbeid",
        description:
          "Hagedesign, beplantning, gresslegging og vedlikehold. Finn profesjonelle gartnere nær deg.",
        relatedSlugs: ["hagedesign", "terrasse", "gjerde"],
      },
      {
        name: "Hagedesign",
        icon: "/icons/categories/hagedesign.svg",
        slug: "hagedesign",
        description:
          "Profesjonell planlegging og design av hagen din. Skreddersydde løsninger for tomten og klimaet.",
        relatedSlugs: ["hagearbeid", "utemiljo", "terrasse"],
      },
      {
        name: "Terrasse & Platting",
        icon: "/icons/categories/terrasse.svg",
        slug: "terrasse",
        description:
          "Bygging av terrasse og platting i tre eller kompositt. Nyt utelivet med en solid, vakker uteplass.",
        relatedSlugs: ["snekker", "hagearbeid", "utemiljo"],
      },
      {
        name: "Gjerde & Port",
        icon: "/icons/categories/gjerde.svg",
        slug: "gjerde",
        description:
          "Montering av gjerde, stakitt, port og innhegning. Trygge grenser rundt eiendommen.",
        relatedSlugs: ["snekker", "hagearbeid", "sveiser"],
      },
      {
        name: "Drenering",
        icon: "/icons/categories/drenering.svg",
        slug: "drenering",
        description:
          "Drenering rundt grunnmur og hage. Unngå fuktproblemer med riktig avløp og fall.",
        relatedSlugs: ["rorlegger", "betongarbeid", "hagearbeid"],
      },
      {
        name: "Garasje & Carport",
        icon: "/icons/categories/garasje.svg",
        slug: "garasje",
        description:
          "Bygging og renovering av garasje og carport. Praktisk oppbevaring med god plass til bilen.",
        relatedSlugs: ["snekker", "betongarbeid", "elektriker"],
      },
      {
        name: "Trefelling",
        icon: "/icons/categories/trefelling.svg",
        slug: "trefelling",
        description:
          "Felling, beskjæring og stubbefresing av trær. Trygt og effektivt med sertifiserte arborister.",
        relatedSlugs: ["hagearbeid", "hagedesign", "gjerde"],
      },
      {
        name: "Utemiljø & Steinlegging",
        icon: "/icons/categories/utemiljo.svg",
        slug: "utemiljo",
        description:
          "Belegningsstein, naturstein og kantstein for innkjørsel, gangvei og uteplass. Holdbart og pent.",
        relatedSlugs: ["hagearbeid", "terrasse", "drenering"],
      },
    ],
  },
  {
    title: "Elektro & Teknikk",
    items: [
      {
        name: "Elektriker",
        icon: "/icons/categories/elektriker.svg",
        slug: "elektriker",
        description:
          "Elektrisk installasjon, sikringsskap, belysning og feilsøking. Autoriserte elektrikere med sertifisering.",
        relatedSlugs: ["belysning", "sikringsskap", "smart-hjem"],
      },
      {
        name: "Elbil-lader",
        icon: "/icons/categories/elbil-lader.svg",
        slug: "elbil-lader",
        description:
          "Installasjon av elbil-ladeboks hjemme eller i borettslag. Rask og trygg lading hver dag.",
        relatedSlugs: ["elektriker", "sikringsskap", "solceller"],
      },
      {
        name: "Solceller",
        icon: "/icons/categories/solceller.svg",
        slug: "solceller",
        description:
          "Montering av solcellepanel på tak og fasade. Produser din egen strøm og spar på strømregningen.",
        relatedSlugs: ["elektriker", "takarbeid", "elbil-lader"],
      },
      {
        name: "Smart-hjem",
        icon: "/icons/categories/smart-hjem.svg",
        slug: "smart-hjem",
        description:
          "Installasjon av smart-hjem-systemer med styring av lys, varme og sikkerhet. Moderne komfort i boligen.",
        relatedSlugs: ["elektriker", "belysning", "alarm-sikkerhet"],
      },
      {
        name: "Alarm & Sikkerhet",
        icon: "/icons/categories/alarm-sikkerhet.svg",
        slug: "alarm-sikkerhet",
        description:
          "Montering av alarm, overvåkningskamera og adgangskontroll. Trygghet for hjem og næring.",
        relatedSlugs: ["smart-hjem", "elektriker", "lasesmed"],
      },
      {
        name: "Belysning",
        icon: "/icons/categories/belysning.svg",
        slug: "belysning",
        description:
          "Planlegging og installasjon av innvendig og utvendig belysning. Riktig lys skaper atmosfære.",
        relatedSlugs: ["elektriker", "smart-hjem", "hagedesign"],
      },
      {
        name: "Sikringsskap & Jordfeil",
        icon: "/icons/categories/sikringsskap.svg",
        slug: "sikringsskap",
        description:
          "Oppgradering av sikringsskap, jordfeilbryter og el-kontroll. Trygg strøm i hele boligen.",
        relatedSlugs: ["elektriker", "elbil-lader", "smart-hjem"],
      },
    ],
  },
  {
    title: "Rør & VVS",
    items: [
      {
        name: "Rørlegger",
        icon: "/icons/categories/rorlegger.svg",
        slug: "rorlegger",
        description:
          "Rørlegging, vannlekkasje, avløp og VVS-installasjon. Autoriserte rørleggere med garanti.",
        relatedSlugs: ["vannlekkasje", "avlop", "baderom"],
      },
      {
        name: "Varmesystemer",
        icon: "/icons/categories/varmesystemer.svg",
        slug: "varmesystemer",
        description:
          "Varmepumpe, gulvvarme, peis og oppvarmingsløsninger. Energieffektive løsninger fra erfarne installatører.",
        relatedSlugs: ["gulvvarme", "sentralvarme", "elektriker"],
      },
      {
        name: "Vannlekkasje",
        icon: "/icons/categories/vannlekkasje.svg",
        slug: "vannlekkasje",
        description:
          "Akutt hjelp ved vannlekkasje og vannskade. Rask feilsøking og reparasjon for å begrense skaden.",
        relatedSlugs: ["rorlegger", "vatromstetting", "avlop"],
      },
      {
        name: "Avløp & Kloakk",
        icon: "/icons/categories/avlop.svg",
        slug: "avlop",
        description:
          "Staking, spyling og reparasjon av avløp og kloakk. Finn årsaken og få permanent løsning.",
        relatedSlugs: ["rorlegger", "drenering", "vannlekkasje"],
      },
      {
        name: "Varmtvannsbereder",
        icon: "/icons/categories/varmtvannsbereder.svg",
        slug: "varmtvannsbereder",
        description:
          "Installasjon og utskifting av varmtvannsbereder. Alltid varmt vann med riktig dimensjonert tank.",
        relatedSlugs: ["rorlegger", "elektriker", "sentralvarme"],
      },
      {
        name: "Sentralvarme",
        icon: "/icons/categories/sentralvarme.svg",
        slug: "sentralvarme",
        description:
          "Installasjon og vedlikehold av vannbåren varme og radiatorer. Jevn og behagelig oppvarming.",
        relatedSlugs: ["varmesystemer", "gulvvarme", "rorlegger"],
      },
      {
        name: "Gulvvarme",
        icon: "/icons/categories/gulvvarme.svg",
        slug: "gulvvarme",
        description:
          "Elektrisk og vannbåren gulvvarme for bad, gang og oppholdsrom. Lun komfort under føttene.",
        relatedSlugs: ["varmesystemer", "sentralvarme", "baderom"],
      },
    ],
  },
  {
    title: "Maling & Overflatebehandling",
    items: [
      {
        name: "Maling",
        icon: "/icons/categories/maling.svg",
        slug: "maling",
        description:
          "Innvendig og utvendig maling, tapetsering og overflatebehandling. Profesjonelle malere for et perfekt resultat.",
        relatedSlugs: ["sparkling", "tapetsering", "fasademaling"],
      },
      {
        name: "Tapetsering",
        icon: "/icons/categories/tapetsering.svg",
        slug: "tapetsering",
        description:
          "Opphenging av tapet og fjerning av gammelt tapet. Skap karakter på veggene med mønstre og teksturer.",
        relatedSlugs: ["maling", "sparkling", "snekker"],
      },
      {
        name: "Beis & Lakk",
        icon: "/icons/categories/beis-lakk.svg",
        slug: "beis-lakk",
        description:
          "Beising og lakkering av treverk inne og ute. Beskytt og forskjønn treverket med riktig behandling.",
        relatedSlugs: ["maling", "fasademaling", "gulvsliping"],
      },
      {
        name: "Sparkling",
        icon: "/icons/categories/sparkling.svg",
        slug: "sparkling",
        description:
          "Sparkling av vegger og tak før maling. Glatt og jevn overflate gir det beste resultatet.",
        relatedSlugs: ["maling", "tapetsering", "snekker"],
      },
      {
        name: "Fasademaling",
        icon: "/icons/categories/fasademaling.svg",
        slug: "fasademaling",
        description:
          "Utvendig maling av hus, garasje og andre bygninger. Vern mot vær og vind med holdbar maling.",
        relatedSlugs: ["maling", "fasade", "beis-lakk"],
      },
      {
        name: "Dekorasjonsmaling",
        icon: "/icons/categories/dekorasjonsmaling.svg",
        slug: "dekorasjonsmaling",
        description:
          "Spesialteknikker som kalkmaling, betongeffekt og dekorative vegger. Unike uttrykk på veggene.",
        relatedSlugs: ["maling", "tapetsering", "sparkling"],
      },
    ],
  },
  {
    title: "Snekker & Bygg",
    items: [
      {
        name: "Snekker",
        icon: "/icons/categories/snekker.svg",
        slug: "snekker",
        description:
          "Snekkerarbeid, innredning, terrasse og trearbeid. Dyktige snekkere til store og små prosjekter.",
        relatedSlugs: ["tilbygg", "innredningssnekker", "verandabygging"],
      },
      {
        name: "Tilbygg & Påbygg",
        icon: "/icons/categories/tilbygg.svg",
        slug: "tilbygg",
        description:
          "Utvidelse av boligen med tilbygg, påbygg eller sokkelleilighet. Mer plass tilpasset dine behov.",
        relatedSlugs: ["snekker", "elektriker", "rorlegger"],
      },
      {
        name: "Verandabygging",
        icon: "/icons/categories/verandabygging.svg",
        slug: "verandabygging",
        description:
          "Bygging av veranda, vinterhage og innglasset terrasse. Nyt utsikten hele året.",
        relatedSlugs: ["snekker", "terrasse", "glassmaker"],
      },
      {
        name: "Bod & Loftutbygging",
        icon: "/icons/categories/bod-loft.svg",
        slug: "bod-loft",
        description:
          "Innredning av loft og bygging av bod og lagerplass. Smart utnyttelse av ubrukt areal.",
        relatedSlugs: ["snekker", "etterisolering", "elektriker"],
      },
      {
        name: "Vinduer",
        icon: "/icons/categories/vinduer.svg",
        slug: "vinduer",
        description:
          "Montering og utskifting av vinduer med energiglass. Bedre isolasjon og lavere strømregning.",
        relatedSlugs: ["dorer", "etterisolering", "fasade"],
      },
      {
        name: "Dører",
        icon: "/icons/categories/dorer.svg",
        slug: "dorer",
        description:
          "Montering av ytterdører, innerdører og skyvedører. Riktig dør gir sikkerhet og stil.",
        relatedSlugs: ["vinduer", "snekker", "lasesmed"],
      },
      {
        name: "Murerarbeid",
        icon: "/icons/categories/murerarbeid.svg",
        slug: "murerarbeid",
        description:
          "Muring, pussing, flislegging og pipearbeid. Solide murere med erfaring i stein og betong.",
        relatedSlugs: ["betongarbeid", "fasade", "flislegging"],
      },
      {
        name: "Betongarbeid",
        icon: "/icons/categories/betongarbeid.svg",
        slug: "betongarbeid",
        description:
          "Støping av gulv, grunnmur, trapper og påler. Solid betongarbeid med riktig armering.",
        relatedSlugs: ["murerarbeid", "drenering", "garasje"],
      },
    ],
  },
  {
    title: "Service & Annet",
    items: [
      {
        name: "Renhold",
        icon: "/icons/categories/renhold.svg",
        slug: "renhold",
        description:
          "Profesjonelt renhold for bolig og næring, flyttevask og vindusvask. Grundige rengjøringstjenester.",
        relatedSlugs: ["flytting", "maling", "hagearbeid"],
      },
      {
        name: "Flytting & Transport",
        icon: "/icons/categories/flytting.svg",
        slug: "flytting",
        description:
          "Flyttehjelp, lagring og transport av møbler og inventar. Pålitelige flyttebyråer til konkurransedyktige priser.",
        relatedSlugs: ["renhold", "snekker", "hvitevarer"],
      },
      {
        name: "Låsesmed",
        icon: "/icons/categories/lasesmed.svg",
        slug: "lasesmed",
        description:
          "Bytte av lås, nøkkelkopiering og innbruddssikring. Rask hjelp når du er utestengt.",
        relatedSlugs: ["alarm-sikkerhet", "dorer", "snekker"],
      },
      {
        name: "Skadedyrkontroll",
        icon: "/icons/categories/skadedyrkontroll.svg",
        slug: "skadedyrkontroll",
        description:
          "Bekjempelse av mus, rotter, maur, veps og andre skadedyr. Effektiv og diskret behandling.",
        relatedSlugs: ["renhold", "hagearbeid", "snekker"],
      },
      {
        name: "Glassmaker",
        icon: "/icons/categories/glassmaker.svg",
        slug: "glassmaker",
        description:
          "Utskifting av knust glass, spesialglass, dusjvegger og glassrekkverk. Presist glassarbeid.",
        relatedSlugs: ["vinduer", "verandabygging", "baderom"],
      },
      {
        name: "Sveiser",
        icon: "/icons/categories/sveiser.svg",
        slug: "sveiser",
        description:
          "Sveising av stålkonstruksjoner, rekkverk, porter og reparasjoner. Solid metallarbeid.",
        relatedSlugs: ["gjerde", "balkongrenovering", "garasje"],
      },
      {
        name: "Annet",
        icon: "/icons/categories/annet.svg",
        slug: "annet",
        description:
          "Andre håndverkstjenester som ikke passer i de vanlige kategoriene. Beskriv jobben, så finner vi riktig fagperson.",
        relatedSlugs: ["snekker", "elektriker", "maling"],
      },
    ],
  },
];

// Slugs that duplicate the group concept — removed from wizard only
const overarchingSlugs = new Set([
  "baderom",
  "kjokken",
  "gulvlegging",
  "takarbeid",
  "hagearbeid",
  "elektriker",
  "rorlegger",
  "maling",
  "snekker",
]);

// Group slug mapping for per-group "Annet" items
const groupSlugMap: Record<string, string> = {
  "Bad & Våtrom": "bad-vatrom",
  "Kjøkken & Garderobe": "kjokken-garderobe",
  "Gulv & Overflater": "gulv-overflater",
  "Tak & Fasade": "tak-fasade",
  "Hage & Utendørs": "hage-utendors",
  "Elektro & Teknikk": "elektro-teknikk",
  "Rør & VVS": "ror-vvs",
  "Maling & Overflatebehandling": "maling-overflate",
  "Snekker & Bygg": "snekker-bygg",
};

/**
 * Wizard-specific category groups:
 * - Removes overarching items that duplicate the group name
 * - Adds "Annet" to each group that doesn't have it
 */
export const wizardCategoryGroups: CategoryGroup[] = categoryGroups.map((group) => {
  const groupSlug = groupSlugMap[group.title];

  // Filter out overarching items
  const filteredItems = group.items.filter(
    (item) => !overarchingSlugs.has(item.slug)
  );

  // "Service & Annet" already has "Annet" — skip adding
  if (!groupSlug) return { ...group, items: filteredItems };

  // Check if group already has an "Annet" item
  const hasAnnet = filteredItems.some((item) => item.slug.endsWith("-annet"));
  if (hasAnnet) return { ...group, items: filteredItems };

  // Add "Annet" item
  const annetSlug = `${groupSlug}-annet`;
  const annetItem: CategoryItem = {
    name: "Annet",
    slug: annetSlug,
    icon: "/icons/categories/annet.svg",
    description: `Andre jobber innen ${group.title.toLowerCase()} som ikke passer i de vanlige kategoriene.`,
    relatedSlugs: filteredItems.slice(0, 3).map((i) => i.slug),
  };

  return { ...group, items: [...filteredItems, annetItem] };
});

export const allCategories: CategoryItem[] = categoryGroups.flatMap(
  (g) => g.items
);

export function getCategoryBySlug(slug: string): CategoryItem | undefined {
  return allCategories.find((c) => c.slug === slug);
}

export function findGroupBySlug(
  slug: string
): { groupTitle: string; slugs: string[] } | null {
  for (const group of categoryGroups) {
    if (group.items.some((item) => item.slug === slug)) {
      return {
        groupTitle: group.title,
        slugs: group.items.map((item) => item.slug),
      };
    }
  }
  return null;
}

export function findGroupForWizardSlug(slug: string): string | null {
  for (const group of wizardCategoryGroups) {
    if (group.items.some((item) => item.slug === slug)) {
      return group.title;
    }
  }
  return null;
}

export function getRelatedCategories(slug: string): CategoryItem[] {
  const category = getCategoryBySlug(slug);
  if (!category) return [];
  return category.relatedSlugs
    .map((s) => getCategoryBySlug(s))
    .filter((c): c is CategoryItem => c !== undefined);
}
