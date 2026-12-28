Pravidla

Layout

Pět bloků: hlavička (Zlín, e-mail), jméno, obrázky, tagline, tlačítka. Mezi všemi je jednotná mezera.
Tlačítka mají stejnou šířku, jsou úzká, obsah je vycentrovaný a nikdy se nedotknou.
Obrázky jsou vždy striktně v jednom řádku, na všech displejích.
Stránka je vždy jeden displej: prstem se nepohne nahoru ani do stran, tah dolů zůstává pro nativní obnovení.

Typografie

Tři fonty a tři velikosti: jméno, tagline, vše ostatní.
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
Stejná délka a křivka, ale různé typy pohybu.
Rohy při načtení jen rostou, jejich jas se neanimuje.
Tagline je rozdělený a & se otočí. Tlačítka přijíždějí ze dvou stran s mírným odrazem.
Text nahoře nastupuje nerušivě.

Interakce

Každý obrázek má popisek uvnitř: myší při najetí ikona vyjede nahoru a pod ní po písmenech naskočí text, dotykem první ťuknutí ukáže popisek a druhé otevře odkaz.
Obrázky reagují na myš i na přejetí prstem, i když přejetí začne mimo ně. Při omezeném pohybu jsou statické.

Kód a repo

Čistý, moderní, čitelný a bez komentářů.
V repu jen nezbytné soubory, bez 404.

K rozhodnutí před refaktorem

Zvýraznění je ve světlém režimu modrofialové, v tmavém zelené. Má být zelené v obou?
Chtěl jste „svěží a ne všechny stejné“ animace a teď stejné rychlosti. Beru to jako různý pohyb se stejným časováním.
