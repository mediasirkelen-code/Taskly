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
        icon: "/icons/categories/baderom.png",
        slug: "baderom",
        description:
          "Komplett baderomsrenovering, membranlegging, flislegging og montering av sanitærutstyr. Få anbud fra erfarne baderomsspesialister.",
        relatedSlugs: ["rorlegger", "flislegging", "elektriker"],
      },
      {
        name: "Membranlegging",
        icon: "/icons/categories/membranlegging.png",
        slug: "membranlegging",
        description:
          "Profesjonell membranlegging i våtrom etter gjeldende krav. Sertifiserte fagfolk som sikrer tett og varig løsning.",
        relatedSlugs: ["baderom", "flislegging", "vatromstetting"],
      },
      {
        name: "Flislegging",
        icon: "/icons/categories/flislegging.png",
        slug: "flislegging",
        description:
          "Legging av fliser på bad, kjøkken og gulv. Erfarne flisleggere med øye for detaljer og presisjon.",
        relatedSlugs: ["baderom", "membranlegging", "gulvlegging"],
      },
      {
        name: "Sanitærarbeid",
        icon: "/icons/categories/sanitararbeid.png",
        slug: "sanitararbeid",
        description:
          "Montering og utskifting av toalett, servant, dusjkabinett og badekar. Profesjonell sanitærinstallasjon.",
        relatedSlugs: ["baderom", "rorlegger", "membranlegging"],
      },
      {
        name: "Baderomsdesign",
        icon: "/icons/categories/baderomsdesign.png",
        slug: "baderomsdesign",
        description:
          "Rådgivning og design av baderom med fokus på funksjon, stil og materialvalg. Skreddersydde planløsninger.",
        relatedSlugs: ["baderom", "flislegging", "sanitararbeid"],
      },
      {
        name: "Våtromstetting",
        icon: "/icons/categories/vatromstetting.png",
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
        icon: "/icons/categories/kjokken.png",
        slug: "kjokken",
        description:
          "Kjøkkenmontering, ny innredning, benkeplate og tilpasning. Finn sertifiserte kjøkkensnekker i ditt område.",
        relatedSlugs: ["benkeplater", "elektriker", "rorlegger"],
      },
      {
        name: "Benkeplater",
        icon: "/icons/categories/benkeplater.png",
        slug: "benkeplater",
        description:
          "Tilpasning og montering av benkeplater i stein, laminat eller heltre. Presist arbeid for et flott kjøkken.",
        relatedSlugs: ["kjokken", "innredningssnekker", "snekker"],
      },
      {
        name: "Garderobeløsninger",
        icon: "/icons/categories/garderobelosninger.png",
        slug: "garderobelosninger",
        description:
          "Skreddersydde garderobeløsninger med skyvedører, innredning og belysning. Maks utnyttelse av plassen.",
        relatedSlugs: ["innredningssnekker", "snekker", "belysning"],
      },
      {
        name: "Innredningssnekker",
        icon: "/icons/categories/innredningssnekker.png",
        slug: "innredningssnekker",
        description:
          "Spesialtilpasset innredning, hyller, skap og oppbevaringsløsninger. Skreddersøm i tre og platematerialer.",
        relatedSlugs: ["snekker", "garderobelosninger", "kjokken"],
      },
      {
        name: "Hvitevareinstallasjon",
        icon: "/icons/categories/hvitevarer.png",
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
        icon: "/icons/categories/gulvlegging.png",
        slug: "gulvlegging",
        description:
          "Legging av parkett, laminat, vinyl og fliser. Profesjonelle gulvleggere som sikrer et perfekt resultat.",
        relatedSlugs: ["parkett", "laminat", "vinylgulv"],
      },
      {
        name: "Parkett",
        icon: "/icons/categories/parkett.png",
        slug: "parkett",
        description:
          "Legging og sliping av parkett i eik, ask og andre tresorter. Tidløst og holdbart gulv med naturlig varme.",
        relatedSlugs: ["gulvlegging", "gulvsliping", "laminat"],
      },
      {
        name: "Laminat",
        icon: "/icons/categories/laminat.png",
        slug: "laminat",
        description:
          "Rimelig og slitesterkt laminatgulv i mange design. Rask legging med profesjonelt resultat.",
        relatedSlugs: ["gulvlegging", "parkett", "vinylgulv"],
      },
      {
        name: "Vinylgulv",
        icon: "/icons/categories/vinylgulv.png",
        slug: "vinylgulv",
        description:
          "Vanntett og vedlikeholdsfritt vinylgulv til alle rom. Moderne design med god demping.",
        relatedSlugs: ["gulvlegging", "laminat", "epoxygulv"],
      },
      {
        name: "Epoxygulv",
        icon: "/icons/categories/epoxygulv.png",
        slug: "epoxygulv",
        description:
          "Sømløst og slitesterkt epoxygulv for garasje, kjeller og næringsbygg. Industriell kvalitet.",
        relatedSlugs: ["gulvlegging", "betongarbeid", "garasje"],
      },
      {
        name: "Gulvsliping",
        icon: "/icons/categories/gulvsliping.png",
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
        icon: "/icons/categories/takarbeid.png",
        slug: "takarbeid",
        description:
          "Taklegging, takreparasjon, takrenner og taktetting. Sertifiserte takspesialister med garanti.",
        relatedSlugs: ["takrenner", "taktetting", "etterisolering"],
      },
      {
        name: "Fasade",
        icon: "/icons/categories/fasade.png",
        slug: "fasade",
        description:
          "Fasadekledning, isolering, vinduer og reparasjon. Beskytt boligen med fagmessig utvendig arbeid.",
        relatedSlugs: ["etterisolering", "fasademaling", "vinduer"],
      },
      {
        name: "Takrenner",
        icon: "/icons/categories/takrenner.png",
        slug: "takrenner",
        description:
          "Montering, utskifting og rens av takrenner og nedløp. Beskytt bygget mot vannskader.",
        relatedSlugs: ["takarbeid", "taktetting", "fasade"],
      },
      {
        name: "Etterisolering",
        icon: "/icons/categories/etterisolering.png",
        slug: "etterisolering",
        description:
          "Etterisolering av vegger, tak og gulv. Spar energi og øk komforten i boligen.",
        relatedSlugs: ["fasade", "takarbeid", "vinduer"],
      },
      {
        name: "Balkongrenovering",
        icon: "/icons/categories/balkongrenovering.png",
        slug: "balkongrenovering",
        description:
          "Renovering og vedlikehold av balkong med membran, fliser og rekkverk. Forleng levetiden trygt.",
        relatedSlugs: ["fasade", "membranlegging", "betongarbeid"],
      },
      {
        name: "Taktetting",
        icon: "/icons/categories/taktetting.png",
        slug: "taktetting",
        description:
          "Akutt og planlagt taktetting ved lekkasje. Rask utrykning og varig reparasjon.",
        relatedSlugs: ["takarbeid", "takrenner", "etterisolering"],
      },
      {
        name: "Takvindu",
        icon: "/icons/categories/takvindu.png",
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
        icon: "/icons/categories/hagearbeid.png",
        slug: "hagearbeid",
        description:
          "Hagedesign, beplantning, gresslegging og vedlikehold. Finn profesjonelle gartnere nær deg.",
        relatedSlugs: ["hagedesign", "terrasse", "gjerde"],
      },
      {
        name: "Hagedesign",
        icon: "/icons/categories/hagedesign.png",
        slug: "hagedesign",
        description:
          "Profesjonell planlegging og design av hagen din. Skreddersydde løsninger for tomten og klimaet.",
        relatedSlugs: ["hagearbeid", "utemiljo", "terrasse"],
      },
      {
        name: "Terrasse & Platting",
        icon: "/icons/categories/terrasse.png",
        slug: "terrasse",
        description:
          "Bygging av terrasse og platting i tre eller kompositt. Nyt utelivet med en solid, vakker uteplass.",
        relatedSlugs: ["snekker", "hagearbeid", "utemiljo"],
      },
      {
        name: "Gjerde & Port",
        icon: "/icons/categories/gjerde.png",
        slug: "gjerde",
        description:
          "Montering av gjerde, stakitt, port og innhegning. Trygge grenser rundt eiendommen.",
        relatedSlugs: ["snekker", "hagearbeid", "sveiser"],
      },
      {
        name: "Drenering",
        icon: "/icons/categories/drenering.png",
        slug: "drenering",
        description:
          "Drenering rundt grunnmur og hage. Unngå fuktproblemer med riktig avløp og fall.",
        relatedSlugs: ["rorlegger", "betongarbeid", "hagearbeid"],
      },
      {
        name: "Garasje & Carport",
        icon: "/icons/categories/garasje.png",
        slug: "garasje",
        description:
          "Bygging og renovering av garasje og carport. Praktisk oppbevaring med god plass til bilen.",
        relatedSlugs: ["snekker", "betongarbeid", "elektriker"],
      },
      {
        name: "Trefelling",
        icon: "/icons/categories/trefelling.png",
        slug: "trefelling",
        description:
          "Felling, beskjæring og stubbefresing av trær. Trygt og effektivt med sertifiserte arborister.",
        relatedSlugs: ["hagearbeid", "hagedesign", "gjerde"],
      },
      {
        name: "Utemiljø & Steinlegging",
        icon: "/icons/categories/utemiljo.png",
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
        icon: "/icons/categories/elektriker.png",
        slug: "elektriker",
        description:
          "Elektrisk installasjon, sikringsskap, belysning og feilsøking. Autoriserte elektrikere med sertifisering.",
        relatedSlugs: ["belysning", "sikringsskap", "smart-hjem"],
      },
      {
        name: "Elbil-lader",
        icon: "/icons/categories/elbil-lader.png",
        slug: "elbil-lader",
        description:
          "Installasjon av elbil-ladeboks hjemme eller i borettslag. Rask og trygg lading hver dag.",
        relatedSlugs: ["elektriker", "sikringsskap", "solceller"],
      },
      {
        name: "Solceller",
        icon: "/icons/categories/solceller.png",
        slug: "solceller",
        description:
          "Montering av solcellepanel på tak og fasade. Produser din egen strøm og spar på strømregningen.",
        relatedSlugs: ["elektriker", "takarbeid", "elbil-lader"],
      },
      {
        name: "Smart-hjem",
        icon: "/icons/categories/smart-hjem.png",
        slug: "smart-hjem",
        description:
          "Installasjon av smart-hjem-systemer med styring av lys, varme og sikkerhet. Moderne komfort i boligen.",
        relatedSlugs: ["elektriker", "belysning", "alarm-sikkerhet"],
      },
      {
        name: "Alarm & Sikkerhet",
        icon: "/icons/categories/alarm-sikkerhet.png",
        slug: "alarm-sikkerhet",
        description:
          "Montering av alarm, overvåkningskamera og adgangskontroll. Trygghet for hjem og næring.",
        relatedSlugs: ["smart-hjem", "elektriker", "lasesmed"],
      },
      {
        name: "Belysning",
        icon: "/icons/categories/belysning.png",
        slug: "belysning",
        description:
          "Planlegging og installasjon av innvendig og utvendig belysning. Riktig lys skaper atmosfære.",
        relatedSlugs: ["elektriker", "smart-hjem", "hagedesign"],
      },
      {
        name: "Sikringsskap & Jordfeil",
        icon: "/icons/categories/sikringsskap.png",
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
        icon: "/icons/categories/rorlegger.png",
        slug: "rorlegger",
        description:
          "Rørlegging, vannlekkasje, avløp og VVS-installasjon. Autoriserte rørleggere med garanti.",
        relatedSlugs: ["vannlekkasje", "avlop", "baderom"],
      },
      {
        name: "Varmesystemer",
        icon: "/icons/categories/varmesystemer.png",
        slug: "varmesystemer",
        description:
          "Varmepumpe, gulvvarme, peis og oppvarmingsløsninger. Energieffektive løsninger fra erfarne installatører.",
        relatedSlugs: ["gulvvarme", "sentralvarme", "elektriker"],
      },
      {
        name: "Vannlekkasje",
        icon: "/icons/categories/vannlekkasje.png",
        slug: "vannlekkasje",
        description:
          "Akutt hjelp ved vannlekkasje og vannskade. Rask feilsøking og reparasjon for å begrense skaden.",
        relatedSlugs: ["rorlegger", "vatromstetting", "avlop"],
      },
      {
        name: "Avløp & Kloakk",
        icon: "/icons/categories/avlop.png",
        slug: "avlop",
        description:
          "Staking, spyling og reparasjon av avløp og kloakk. Finn årsaken og få permanent løsning.",
        relatedSlugs: ["rorlegger", "drenering", "vannlekkasje"],
      },
      {
        name: "Varmtvannsbereder",
        icon: "/icons/categories/varmtvannsbereder.png",
        slug: "varmtvannsbereder",
        description:
          "Installasjon og utskifting av varmtvannsbereder. Alltid varmt vann med riktig dimensjonert tank.",
        relatedSlugs: ["rorlegger", "elektriker", "sentralvarme"],
      },
      {
        name: "Sentralvarme",
        icon: "/icons/categories/sentralvarme.png",
        slug: "sentralvarme",
        description:
          "Installasjon og vedlikehold av vannbåren varme og radiatorer. Jevn og behagelig oppvarming.",
        relatedSlugs: ["varmesystemer", "gulvvarme", "rorlegger"],
      },
      {
        name: "Gulvvarme",
        icon: "/icons/categories/gulvvarme.png",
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
        icon: "/icons/categories/maling.png",
        slug: "maling",
        description:
          "Innvendig og utvendig maling, tapetsering og overflatebehandling. Profesjonelle malere for et perfekt resultat.",
        relatedSlugs: ["sparkling", "tapetsering", "fasademaling"],
      },
      {
        name: "Tapetsering",
        icon: "/icons/categories/tapetsering.png",
        slug: "tapetsering",
        description:
          "Opphenging av tapet og fjerning av gammelt tapet. Skap karakter på veggene med mønstre og teksturer.",
        relatedSlugs: ["maling", "sparkling", "snekker"],
      },
      {
        name: "Beis & Lakk",
        icon: "/icons/categories/beis-lakk.png",
        slug: "beis-lakk",
        description:
          "Beising og lakkering av treverk inne og ute. Beskytt og forskjønn treverket med riktig behandling.",
        relatedSlugs: ["maling", "fasademaling", "gulvsliping"],
      },
      {
        name: "Sparkling",
        icon: "/icons/categories/sparkling.png",
        slug: "sparkling",
        description:
          "Sparkling av vegger og tak før maling. Glatt og jevn overflate gir det beste resultatet.",
        relatedSlugs: ["maling", "tapetsering", "snekker"],
      },
      {
        name: "Fasademaling",
        icon: "/icons/categories/fasademaling.png",
        slug: "fasademaling",
        description:
          "Utvendig maling av hus, garasje og andre bygninger. Vern mot vær og vind med holdbar maling.",
        relatedSlugs: ["maling", "fasade", "beis-lakk"],
      },
      {
        name: "Dekorasjonsmaling",
        icon: "/icons/categories/dekorasjonsmaling.png",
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
        icon: "/icons/categories/snekker.png",
        slug: "snekker",
        description:
          "Snekkerarbeid, innredning, terrasse og trearbeid. Dyktige snekkere til store og små prosjekter.",
        relatedSlugs: ["tilbygg", "innredningssnekker", "verandabygging"],
      },
      {
        name: "Tilbygg & Påbygg",
        icon: "/icons/categories/tilbygg.png",
        slug: "tilbygg",
        description:
          "Utvidelse av boligen med tilbygg, påbygg eller sokkelleilighet. Mer plass tilpasset dine behov.",
        relatedSlugs: ["snekker", "elektriker", "rorlegger"],
      },
      {
        name: "Verandabygging",
        icon: "/icons/categories/verandabygging.png",
        slug: "verandabygging",
        description:
          "Bygging av veranda, vinterhage og innglasset terrasse. Nyt utsikten hele året.",
        relatedSlugs: ["snekker", "terrasse", "glassmaker"],
      },
      {
        name: "Bod & Loftutbygging",
        icon: "/icons/categories/bod-loft.png",
        slug: "bod-loft",
        description:
          "Innredning av loft og bygging av bod og lagerplass. Smart utnyttelse av ubrukt areal.",
        relatedSlugs: ["snekker", "etterisolering", "elektriker"],
      },
      {
        name: "Vinduer",
        icon: "/icons/categories/vinduer.png",
        slug: "vinduer",
        description:
          "Montering og utskifting av vinduer med energiglass. Bedre isolasjon og lavere strømregning.",
        relatedSlugs: ["dorer", "etterisolering", "fasade"],
      },
      {
        name: "Dører",
        icon: "/icons/categories/dorer.png",
        slug: "dorer",
        description:
          "Montering av ytterdører, innerdører og skyvedører. Riktig dør gir sikkerhet og stil.",
        relatedSlugs: ["vinduer", "snekker", "lasesmed"],
      },
      {
        name: "Murerarbeid",
        icon: "/icons/categories/murerarbeid.png",
        slug: "murerarbeid",
        description:
          "Muring, pussing, flislegging og pipearbeid. Solide murere med erfaring i stein og betong.",
        relatedSlugs: ["betongarbeid", "fasade", "flislegging"],
      },
      {
        name: "Betongarbeid",
        icon: "/icons/categories/betongarbeid.png",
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
        icon: "/icons/categories/renhold.png",
        slug: "renhold",
        description:
          "Profesjonelt renhold for bolig og næring, flyttevask og vindusvask. Grundige rengjøringstjenester.",
        relatedSlugs: ["flytting", "maling", "hagearbeid"],
      },
      {
        name: "Flytting & Transport",
        icon: "/icons/categories/flytting.png",
        slug: "flytting",
        description:
          "Flyttehjelp, lagring og transport av møbler og inventar. Pålitelige flyttebyråer til konkurransedyktige priser.",
        relatedSlugs: ["renhold", "snekker", "hvitevarer"],
      },
      {
        name: "Låsesmed",
        icon: "/icons/categories/lasesmed.png",
        slug: "lasesmed",
        description:
          "Bytte av lås, nøkkelkopiering og innbruddssikring. Rask hjelp når du er utestengt.",
        relatedSlugs: ["alarm-sikkerhet", "dorer", "snekker"],
      },
      {
        name: "Skadedyrkontroll",
        icon: "/icons/categories/skadedyrkontroll.png",
        slug: "skadedyrkontroll",
        description:
          "Bekjempelse av mus, rotter, maur, veps og andre skadedyr. Effektiv og diskret behandling.",
        relatedSlugs: ["renhold", "hagearbeid", "snekker"],
      },
      {
        name: "Glassmaker",
        icon: "/icons/categories/glassmaker.png",
        slug: "glassmaker",
        description:
          "Utskifting av knust glass, spesialglass, dusjvegger og glassrekkverk. Presist glassarbeid.",
        relatedSlugs: ["vinduer", "verandabygging", "baderom"],
      },
      {
        name: "Sveiser",
        icon: "/icons/categories/sveiser.png",
        slug: "sveiser",
        description:
          "Sveising av stålkonstruksjoner, rekkverk, porter og reparasjoner. Solid metallarbeid.",
        relatedSlugs: ["gjerde", "balkongrenovering", "garasje"],
      },
      {
        name: "Annet",
        icon: "/icons/categories/annet.png",
        slug: "annet",
        description:
          "Andre håndverkstjenester som ikke passer i de vanlige kategoriene. Beskriv jobben, så finner vi riktig fagperson.",
        relatedSlugs: ["snekker", "elektriker", "maling"],
      },
    ],
  },
];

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

export function getRelatedCategories(slug: string): CategoryItem[] {
  const category = getCategoryBySlug(slug);
  if (!category) return [];
  return category.relatedSlugs
    .map((s) => getCategoryBySlug(s))
    .filter((c): c is CategoryItem => c !== undefined);
}
