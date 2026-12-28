Pravidla

Layout

Pět bloků: hlavička (Zlín, e-mail), jméno, obrázky, tagline, tlačítka. Mezi všemi je jednotná mezera.
Tři kategorie: desktop (a tablet na šířku), tablet na výšku, mobil. Mobil na šířku je nízká varianta. Media queries mění jen tokeny.
Rozsah je 240×320 až 4K. Od 1440×900 výš rostou všechny rozměry společně.
Tlačítka mají stejnou šířku, jsou úzká, obsah je vycentrovaný a nikdy se nedotknou.
Obrázky jsou vždy striktně v jednom řádku, na všech displejích.
Stránka je vždy jeden displej: prstem se nepohne nahoru ani do stran, tah dolů mimo obrázky zůstává pro nativní obnovení. Posun je povolený jen tehdy, když se obsah nevejde (velké přiblížení, nejmenší displeje).

Typografie

Tři fonty a tři velikosti: jméno, tagline, vše ostatní. Popisky obrázků mají velikost textu, na mobilu na výšku 3/4, nejvýše 1/8 obrázku.
Tři odstíny textu s nelineárním odstupem (druhý je blíž prvnímu): „Martin“, pak tagline a Zlín, pak e-mail a tlačítka.
Jedna zvýrazňovací barva pro „Žůrek“, & a hover e-mailu.

Barvy a tvary

Čtyři barvy z teplé i studené části spektra: červená, žlutá, modrá, fialová. Žádná růžová, zelená je jen zvýraznění.
Zaoblení obrázků: 2,4 až 12, geometricky.
Poloměry rohových září: 24 až 36vmax, stejným vzorcem.
Rohy jsou rozptýlené a tlumené. Krytí je 0,16 v tmavém a 0,32 ve světlém režimu.

Rohy a animace jsou stejně výrazné na všech zařízeních. Tablet na šířku vypadá jako desktop, na výšku jako mobil.

Náhoda při načtení

Losuje se nezávisle: zaoblení obrázků, barvy obrázků, poloměry rohů a barvy rohů.
Nic se neukládá a v jednu chvíli je každá hodnota použitá jen jednou.

Animace

Jen při načtení, ve třech krocích: jméno → obrázky a rohy → ostatní.
Po načtení se samo nic nehýbe, žádné nekonečné smyčky.
Stejná délka a křivka, ale různé typy pohybu.
Rohy při načtení jen rostou, jejich jas se neanimuje.
Tagline je rozdělený a & se otočí. Tlačítka přijíždějí ze dvou stran s mírným odrazem.
Text nahoře nastupuje nerušivě.

Interakce

Každý obrázek má popisek uvnitř: myší při najetí ikona vyjede nahoru a pod ní po písmenech naskočí text, dotykem první ťuknutí ukáže popisek a druhé otevře odkaz. Ťuknutí má stejnou logiku i velikost jako najetí: obrázek zůstane zvětšený, dokud je popisek otevřený.
Popisky jsou vždy na dvou řádcích.
Obrázky reagují na myš i na přejetí prstem, i když přejetí začne mimo ně.
Reakce závisí na vzdálenosti od každého obrázku a končí jednu jeho velikost od středu, bez ohledu na šířku displeje. Prst mimo obrázky chytí obrázek až ve chvíli, kdy na něj najede.
Dokud je prst na displeji, popisek zůstává a obrázek se za prstem natahuje do všech směrů. Po chycení určuje aktivní obrázek jen vodorovná poloha prstu.
Tah nad 16 px nebo podržení nad 0,5 s odkaz neotevře. Klávesnice a čtečky otevírají odkaz hned.
Pořadí překrytí obrázků se nikdy nemění.
Při omezeném pohybu jsou obrázky statické a popisky se ukazují okamžitě.

Kód a repo

Čistý, moderní, čitelný a bez komentářů.
V repu jen nezbytné soubory, bez 404.

Číselná šablona

Počty 1 až 5: jeden akcent, dvě tlačítka, tři kategorie, fonty, velikosti, odstíny a kroky, čtyři obrázky, barvy, zaoblení a rohy, pět bloků.
Nové hodnoty vycházejí z násobků 2, zlomků s 2, 3, 4, 5 a geometrických řad.
Změna měřítka je 1 ± 1/16. Přechody trvají 0,25 s, nebo 1 s s pružinou.

Prohlížeče a přístupnost

Safari, Chromium, Gecko a Ladybird. Rozhoduje podpora funkcí a typ vstupu, nikdy název prohlížeče.
Kontrast textu je nejméně 4,5. Obsah je viditelný a odkazy fungují i bez JavaScriptu.
