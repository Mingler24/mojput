import { useState, useMemo, useEffect, useRef } from 'react';
import { getCoursesForCareer } from './data/courses.js';
import { getFacultiesForCareer, ALL_PROGRAMS_URL } from './data/faculties.js';

// ================================================================
// === DATA: IdentyFi dimensions ====================================
// ================================================================

const DIMENSIONS = [
  { id: 'savesnost', label: 'Savesnost', short: 'Odgovornost, organizovanost, pouzdanost i usmerenost ka ciljevima.',
    lowDesc: 'spontana, pragmatična, ne gubi se u detaljima',
    highDesc: 'pedantna, sistematična, precizna' },
  { id: 'volja', label: 'Volja za učenjem', short: 'Radoznalost, otvorenost za nova znanja i motivacija za razvoj.',
    lowDesc: 'uči po zadatku, motivacija dolazi spolja',
    highDesc: 'uči iz radoznalosti, voli kompleksne teme' },
  { id: 'emotivna', label: 'Emotivna snaga', short: 'Emocionalna stabilnost, otpornost na stres i pritisak.',
    lowDesc: 'osetljiva, duboko proživljava neuspeh',
    highDesc: 'samouverena, brzo se vraća iz teških situacija' },
  { id: 'kontakti', label: 'Spremnost za uspostavljanje kontakta', short: 'Društvenost, komunikativnost i otvorenost prema drugima.',
    lowDesc: 'rezervisana, treba joj vremena da se otvori',
    highDesc: 'lako prilazi, otvorena i komunikativna' },
  { id: 'timski', label: 'Spremnost na timski rad', short: 'Saradljivost, poverenje u druge i uživanje u zajedničkom radu.',
    lowDesc: 'efikasnija sama, ceni samostalnost',
    highDesc: 'cveta u timu, ceni saradnju' },
  { id: 'istrajnost', label: 'Istrajnost', short: 'Posvećenost ciljevima, upornost i istrajnost u prevazilaženju prepreka.',
    lowDesc: 'fleksibilna, brzo menja pravac',
    highDesc: 'uporna, ne odustaje od dugoročnih ciljeva' },
];

const IDENTYFI_QUESTIONS = [
  { d: 'savesnost', t: 'Detalji su mi važni — pre nego što završim posao, proverim sve.' },
  { d: 'savesnost', t: 'Volim da mi je dan isplaniran i organizovan.' },
  { d: 'savesnost', t: 'Ako započnem nešto, retko se dešava da to ne završim.' },
  { d: 'volja', t: 'Volim da otkrivam nove teme, čak i kada ne moram.' },
  { d: 'volja', t: 'Komplikovani problemi me privlače, ne zamaraju.' },
  { d: 'volja', t: 'Često sam zainteresovana/zainteresovan za stvari koje me niko nije pitao da naučim.' },
  { d: 'emotivna', t: 'Kritika me ne pogađa lično — mogu da je odvojim od sebe.' },
  { d: 'emotivna', t: 'U stresnim situacijama ostajem priseban/pribrana.' },
  { d: 'emotivna', t: 'Posle neuspeha brzo se vraćam u ravnotežu.' },
  { d: 'kontakti', t: 'Lako pričam sa nepoznatim ljudima.' },
  { d: 'kontakti', t: 'Prijatno mi je na okupljanjima sa puno ljudi.' },
  { d: 'kontakti', t: 'Često ja prvi/prva započinjem razgovor.' },
  { d: 'timski', t: 'Najbolje radim kada sam deo tima.' },
  { d: 'timski', t: 'Volim da delim ideje sa drugima i pravim nešto zajedno.' },
  { d: 'timski', t: 'Verujem da timski rad daje bolje rezultate od samostalnog.' },
  { d: 'istrajnost', t: 'Kada krenem nešto, ne odustajem ni posle više neuspeha.' },
  { d: 'istrajnost', t: 'Cilj koji sebi postavim, retko menjam usred puta.' },
  { d: 'istrajnost', t: 'Spreman/a sam da radim dugo na jednoj stvari, čak i bez brzog uspeha.' },
];

const LIKERT = [
  { v: 1, label: 'Uopšte nije tačno' },
  { v: 2, label: 'Nije tačno' },
  { v: 3, label: 'Uglavnom nije tačno' },
  { v: 4, label: 'Uglavnom je tačno' },
  { v: 5, label: 'Tačno je' },
  { v: 6, label: 'U potpunosti je tačno' },
];

// ================================================================
// === DATA: WayFi work areas =======================================
// ================================================================

const INTEREST_AREAS = [
  { id: 'vozila', label: 'Vozila', q: 'popravka i održavanje vozila' },
  { id: 'metal', label: 'Metal i mašine', q: 'rad sa alatima i mašinama' },
  { id: 'ishrana', label: 'Ishrana', q: 'priprema hrane i razumevanje namirnica' },
  { id: 'hemija', label: 'Hemija i fizika', q: 'eksperimenti u laboratoriji' },
  { id: 'elektro', label: 'Elektrotehnika', q: 'elektronski uređaji i strujna kola' },
  { id: 'priroda', label: 'Priroda', q: 'rad sa biljkama, životinjama, ili u prirodi' },
  { id: 'gradj_tehnika', label: 'Tehnika u zgradarstvu', q: 'sistemi u zgradama (klima, voda, struja)' },
  { id: 'gradjevina', label: 'Građevina', q: 'gradnja kuća i objekata' },
  { id: 'drvo', label: 'Drvo i enterijer', q: 'obrada drveta i izrada nameštaja' },
  { id: 'planiranje', label: 'Planiranje i konstrukcija', q: 'projektovanje, nacrti, planovi' },
  { id: 'tekstil', label: 'Tekstil', q: 'rad sa tkaninama, šivenje, moda' },
  { id: 'stampa', label: 'Štampa', q: 'grafička priprema i štamparski procesi' },
  { id: 'logistika', label: 'Saobraćaj i logistika', q: 'organizacija prevoza, dostave, ruta' },
  { id: 'ugostiteljstvo', label: 'Ugostiteljstvo', q: 'rad u restoranima, hotelima, kafićima' },
  { id: 'informatika', label: 'Informatika', q: 'programiranje, kompjuteri, IT' },
  { id: 'dizajn', label: 'Dizajn i umetnost', q: 'crtanje, ilustracija, vizuelni dizajn' },
  { id: 'zdravlje', label: 'Zdravlje', q: 'briga o ljudima, medicina, nega' },
  { id: 'kultura', label: 'Kultura', q: 'muzeji, pozorišta, festivali, knjige' },
  { id: 'prodaja', label: 'Prodaja', q: 'prodaja i savetovanje kupaca' },
  { id: 'sport', label: 'Lepota i sport', q: 'fitness, kozmetika, rekreacija' },
  { id: 'obrazovanje', label: 'Obrazovanje i socijalna pitanja', q: 'rad sa decom, mladima ili ranjivim grupama' },
  { id: 'ekonomija', label: 'Ekonomija i administracija', q: 'finansije, računovodstvo, kancelarijski poslovi' },
];

const WAYFI_LIKERT = [
  { v: 0, label: 'uopšte' },
  { v: 33, label: 'malo' },
  { v: 66, label: 'prilično' },
  { v: 100, label: 'puno' },
];

// ================================================================
// === DATA: Career database with Infostud integration =============
// ================================================================
// Salary values are monthly net RSD (1 EUR ≈ 117 RSD, 2025/26)
// Data sourced from Poslovi.infostud.com salary research

const CAREERS = [
  {
    id: 'socijalni-radnik',
    name: 'Socijalni radnik',
    short: 'Stalno radiš sa ljudima u prelomnim trenucima — porodicama u krizi, deci bez nadzora, starijima koji nemaju nikoga. Posao za one koji ne beže od težih razgovora i veruju da sistem podrške može da pomogne.',
    startujCat: 'obrazovanje-briga-o-deci', startujSlug: 'socijalni-radnik',
    daily: 'Pola dana u kancelariji — intervjui sa korisnicima, procene, pisanje preporuka i izveštaja. Druga polovina na terenu — kućne posete, koordinacija sa školama, policijom, zdravstvom. Svaki slučaj donosi drugačiju priču: porodica koja se razdvaja, dete kome treba hraniteljska, stari komšija o kome niko ne brine.',
    education: 'Fakultet političkih nauka, smer socijalni rad (4 godine). Alternativa: srednja medicinska, pa fakultet.',
    growth: 'Specijalizacija (deca, žrtve nasilja, stari, zdravstvo). Vremenom — koordinator programa, supervizor.',
    areas: { obrazovanje: 1.0, zdravlje: 0.5, kultura: 0.3 },
    traits: { kontakti: 7, timski: 7, volja: 6, savesnost: 6, emotivna: 5, istrajnost: 6 },
    salary: { avg: 82000, min: 65000, max: 110000 },
    salaryByCity: [{ city: 'Beograd', v: 88000 }, { city: 'Novi Sad', v: 82000 }, { city: 'Niš', v: 72000 }],
    topEmployers: ['Centar za socijalni rad', 'Crveni krst Srbije', 'SOS Dečija sela', 'Caritas Srbija', 'Astra'],
    topCities: [{ city: 'Beograd', share: 42 }, { city: 'Novi Sad', share: 18 }, { city: 'Niš', share: 9 }],
    lifestyle: ['Standardno radno vreme', 'Puno terenskog rada', 'Stalno sa ljudima', 'Stabilan posao', 'Emocionalno zahtevno'],
    market: { adsTotal: 142, adsYoung: 38, competition: 8 },
    mapStages: {
      now: ['Razgovaraj sa nekim ko radi u socijalnoj zaštiti — možda iz tvoje opštine.'],
      explore: ['Volontiranje u Crvenom krstu ili lokalnom Centru za socijalni rad.', 'Praćenje SOS Dečijeg sela ili sličnih organizacija.'],
      learn: ['Upis na FPN ili Defektološki fakultet.', 'Letnje prakse u CSR ili NVO sektoru.'],
      first: ['Pripravnik u Centru za socijalni rad ili NVO.', 'Polaganje stručnog ispita.'],
      grow: ['Specijalizacija (deca, mentalno zdravlje, porodično pravo).', 'Supervizor, koordinator, ili sopstvena NVO.'],
    },
  },
  {
    id: 'medicinska-sestra',
    name: 'Medicinska sestra / tehničar',
    short: 'Prva linija zdravstvene nege — sa pacijentom češće nego doktor. Spajaš tehničku preciznost (terapije, infuzije, monitoring) sa ljudskim taktom (porodice, deca, kraj života). Posao gde stalno postoji potreba i gde svako odeljenje uči drugačijem tempu.',
    startujCat: 'zdravstvo-medicina', startujSlug: 'medicinska-sestra',
    daily: 'Smena započinje primopredajom — saznaješ šta se desilo preko noći ili tokom prošle smene. Dalje: terapije, vađenje krvi, asistencija lekarima na vizitama, dokumentacija. Razgovori sa porodicama koje žele da znaju šta se dešava. Tempo ne dozvoljava dosadu — uvek nešto novo, uvek neko kome trebaš.',
    education: 'Srednja medicinska škola (4 godine). Opciono: Visoka medicinska škola.',
    growth: 'Specijalizacija (intenzivna nega, pedijatrija, hirurgija). Glavna sestra odeljenja, instruktor u školi.',
    areas: { zdravlje: 1.2, obrazovanje: 0.2 },
    traits: { kontakti: 6, timski: 7, savesnost: 7, emotivna: 6, istrajnost: 6 },
    salary: { avg: 95000, min: 70000, max: 160000 },
    salaryByCity: [{ city: 'Beograd', v: 105000 }, { city: 'Novi Sad', v: 95000 }, { city: 'Niš', v: 82000 }, { city: 'Kragujevac', v: 85000 }],
    topEmployers: ['KCS Beograd', 'KCV Novi Sad', 'Bel Medic', 'MediGroup', 'Euromedik', 'Institut za javno zdravlje'],
    topCities: [{ city: 'Beograd', share: 38 }, { city: 'Novi Sad', share: 17 }, { city: 'Niš', share: 11 }, { city: 'Kragujevac', share: 7 }],
    lifestyle: ['Smenski rad', 'Noćne smene', 'Stalno sa ljudima', 'Fizički zahtevno', 'Stabilan posao', 'Visoka tražnja'],
    market: { adsTotal: 412, adsYoung: 145, competition: 5 },
    mapStages: {
      now: ['Razgovor sa medicinskom sestrom u tvom domu zdravlja.', 'Probaj da posetiš čas u medicinskoj školi.'],
      explore: ['Letnje volontiranje u domu zdravlja ili gerontološkom centru.', 'Kurs prve pomoći (Crveni krst).'],
      learn: ['Srednja medicinska škola — smer opšti, pedijatrija ili akušerski.', 'Praksa u bolnici tokom 3-4. razreda.'],
      first: ['Pripravnički u KBC ili domu zdravlja.', 'Polaganje stručnog ispita pred komorom.'],
      grow: ['Specijalizacija (intenzivna, anestezija, pedijatrija).', 'Glavna sestra ili instruktorica u medicinskoj školi.'],
    },
  },
  {
    id: 'animator-kulture',
    name: 'Animator u kulturi',
    short: 'Pravi most između umetnosti i publike — pretvaraš muzejske izložbe, festivale i kulturne programe u nešto što ljudi zaista žele da posete. Posao za one koji vole i sadržaj (umetnost, istorija) i ljude (vodiš grupe, oblikuješ doživljaj).',
    startujCat: 'umetnost-kultura', startujSlug: 'animator-u-kulturi',
    daily: 'Pre događaja: pisanje programa, koordinacija sa kustosima, umetnicima, dobavljačima. Na samom događaju: vodiš grupe, držiš radionice, razgovaraš sa publikom svih uzrasta. Posle: evaluacija, izveštaji, planiranje sledećeg. Vikendi i večeri su često radni — kada se dešavaju izložbe i festivali.',
    education: 'Filozofski, Filološki ili FDU. Volontiranje u kulturnim centrima iz srednje škole pomaže.',
    growth: 'Kustos, kreativni direktor programa, osnivanje sopstvene organizacije za kulturu.',
    areas: { kultura: 1.2, obrazovanje: 0.5, dizajn: 0.3 },
    traits: { kontakti: 6, volja: 7, timski: 5, savesnost: 5, istrajnost: 5 },
    salary: { avg: 78000, min: 55000, max: 130000 },
    salaryByCity: [{ city: 'Beograd', v: 88000 }, { city: 'Novi Sad', v: 78000 }, { city: 'Niš', v: 65000 }],
    topEmployers: ['KCB', 'SKC', 'MSU', 'Muzej istorije Jugoslavije', 'Bitef', 'Kulturni centar Novi Sad'],
    topCities: [{ city: 'Beograd', share: 55 }, { city: 'Novi Sad', share: 22 }, { city: 'Niš', share: 6 }],
    lifestyle: ['Fleksibilno radno vreme', 'Puno događaja vikendom', 'Kreativan posao', 'Projektni ugovori česti', 'Niža plata, visoko zadovoljstvo'],
    market: { adsTotal: 64, adsYoung: 28, competition: 12 },
    mapStages: {
      now: ['Posećuj kulturne događaje u tvom gradu — gledaj ko ih pravi.'],
      explore: ['Volontiraj na festivalu u svom gradu.', 'Predloži radionicu u svojoj školi.'],
      learn: ['Upis na Filozofski (istorija umetnosti), FDU (produkcija), Filološki.', 'Studentske prakse u SKC, KCB, muzejima.'],
      first: ['Asistent u kulturnom centru ili NVO.', 'Vođenje malih programa za decu / mlade.'],
      grow: ['Kustos izložbi, urednik programa, osnivač kolektiva.', 'EU grantovi (Kreativna Evropa).'],
    },
  },
  {
    id: 'programer',
    name: 'Programer / softverski inženjer',
    short: 'Razvoj web i mobilnih aplikacija, sistema, sajtova',
    startujCat: 'it-telekomunikacije', startujSlug: 'programer',
    daily: 'Pisanje koda, debug, sastanci sa timom, planiranje arhitekture. Većinu vremena za računarom.',
    education: 'ETF, FON, Matematički, RAF, Singidunum — ili samouk uz FreeCodeCamp / The Odin Project.',
    growth: 'Senior developer, tech lead, arhitekta, freelance ili osnivanje startupa. Mogu i napolje.',
    areas: { informatika: 1.3, planiranje: 0.4, hemija: 0.2 },
    traits: { volja: 7, savesnost: 7, istrajnost: 7, kontakti: 4, timski: 5 },
    salary: { avg: 280000, min: 130000, max: 600000 },
    salaryByCity: [{ city: 'Beograd', v: 310000 }, { city: 'Novi Sad', v: 290000 }, { city: 'Niš', v: 240000 }, { city: 'Remote', v: 350000 }],
    topEmployers: ['Endava', 'EPAM', 'Microsoft DC', 'Nordeus', 'Wargaming', 'Levi9', 'Vega IT', 'NCR', 'HTEC'],
    topCities: [{ city: 'Beograd', share: 48 }, { city: 'Novi Sad', share: 28 }, { city: 'Niš', share: 12 }, { city: 'Kragujevac', share: 4 }],
    lifestyle: ['Remote / hibridno česti', 'Standardno 9-17', 'Kancelarijski', 'Brzo se menja tehnologija', 'Visoke plate', 'Slabe socijalne interakcije'],
    market: { adsTotal: 2840, adsYoung: 680, competition: 4 },
    mapStages: {
      now: ['Probaj jedan besplatan online kurs (FreeCodeCamp, Codecademy).'],
      explore: ['Napravi prvi mini-projekat (lični sajt, mali kalkulator, igra).', 'Pridruži se zajednici (Discord, lokalni meetup).'],
      learn: ['Fakultet (ETF, RAF, FON) ili samostalan rad + sertifikati.', 'Praksa kao junior u kompaniji iz 2. ili 3. godine.'],
      first: ['Junior developer u kompaniji.', 'Open-source doprinosi i GitHub portfolio.'],
      grow: ['Mid → senior → tech lead, ili specijalizacija (ML, security, mobile).', 'Freelance, mentorstvo, ili sopstveni proizvod.'],
    },
  },
  {
    id: 'masinski-inzenjer',
    name: 'Mašinski inženjer',
    short: 'Konstrukcija mašina, vozila, industrijskih sistema',
    startujCat: 'tehnika-tehnologija', startujSlug: 'masinski-inzenjer',
    daily: 'Crtanje i modelovanje u CAD-u, proračuni, testiranje prototipa, saradnja sa proizvodnjom.',
    education: 'Mašinski fakultet (5 godina). Srednja: mašinska tehnička škola ili gimnazija.',
    growth: 'Projektni inženjer, vođa razvoja, R&D, ili sopstvena firma za projektovanje.',
    areas: { metal: 1.0, vozila: 0.8, planiranje: 0.6, gradj_tehnika: 0.3 },
    traits: { savesnost: 7, istrajnost: 7, volja: 6, timski: 5, emotivna: 6 },
    salary: { avg: 145000, min: 90000, max: 260000 },
    salaryByCity: [{ city: 'Beograd', v: 155000 }, { city: 'Novi Sad', v: 145000 }, { city: 'Kragujevac', v: 130000 }, { city: 'Niš', v: 120000 }],
    topEmployers: ['FCA Srbija (Kragujevac)', 'MIN Niš', 'Yura Corporation', 'Continental', 'Bosch', 'Tigar Tyres'],
    topCities: [{ city: 'Beograd', share: 32 }, { city: 'Novi Sad', share: 18 }, { city: 'Kragujevac', share: 22 }, { city: 'Niš', share: 10 }],
    lifestyle: ['Standardno radno vreme', 'Kancelarija + proizvodni pogon', 'Muško-dominantna struka', 'Stabilna karijera', 'Putovanja na lokacije'],
    market: { adsTotal: 380, adsYoung: 95, competition: 6 },
    mapStages: {
      now: ['Razgovor sa nekim ko radi u proizvodnji ili razvoju.'],
      explore: ['Posete fabrikama (mnoge organizuju otvorene dane).', 'Probaj Fusion 360 — besplatna studentska verzija.'],
      learn: ['Mašinski fakultet — smer (konstrukcija, energetika, motori).', 'Praksa u FCA, MIN, ili drugim proizvođačima.'],
      first: ['Junior projektni inženjer u industriji.', 'Vremenom — vlastiti projekti.'],
      grow: ['Vođa razvoja, R&D, ili sertifikati (PMP, ASME).', 'Konsultantska firma, sopstveni patent.'],
    },
  },
  {
    id: 'kuvar',
    name: 'Kuvar',
    short: 'Priprema jela u restoranima, hotelima ili kao chef',
    startujCat: 'ugostiteljstvo-turizam', startujSlug: 'kuvar',
    daily: 'Priprema namirnica, kuvanje pod pritiskom, kreiranje menija, rad u timu kuhinje. Stojeći posao, smene.',
    education: 'Ugostiteljska škola (3-4 godine). Specijalizacije u inostranstvu mnogo vrede.',
    growth: 'Sous-chef, chef de cuisine, executive chef. Sopstveni restoran ili catering biznis.',
    areas: { ishrana: 1.3, ugostiteljstvo: 0.6, dizajn: 0.2 },
    traits: { istrajnost: 7, emotivna: 7, timski: 6, savesnost: 6 },
    salary: { avg: 110000, min: 70000, max: 200000 },
    salaryByCity: [{ city: 'Beograd', v: 125000 }, { city: 'Novi Sad', v: 105000 }, { city: 'Niš', v: 85000 }, { city: 'Zlatibor / turizam', v: 130000 }],
    topEmployers: ['Salt & Pepper Group', 'Iguana Hospitality', 'Diesel', 'Square Nine', 'Crowne Plaza', 'Hyatt Regency'],
    topCities: [{ city: 'Beograd', share: 45 }, { city: 'Novi Sad', share: 15 }, { city: 'Zlatibor', share: 8 }, { city: 'Kopaonik', share: 6 }],
    lifestyle: ['Smenski rad', 'Vikend rad', 'Fizički zahtevan', 'Visok pritisak', 'Brz tempo', 'Putovanje za sezone'],
    market: { adsTotal: 680, adsYoung: 220, competition: 3 },
    mapStages: {
      now: ['Probaj sam kod kuće — kuvaj nedelju dana po nekom kuvaru sa YouTube-a.'],
      explore: ['Vikend praksa u lokalnom restoranu.', 'Posećivanje food festivala.'],
      learn: ['Ugostiteljska škola.', 'Praksa u kvalitetnijim restoranima (čak i bez plate u početku).'],
      first: ['Commis, pa demi-chef u dobrom restoranu.', 'Razmisli o odlasku napolje — Italija, Francuska, Skandinavija.'],
      grow: ['Sous-chef, chef de cuisine, izvršni chef.', 'Sopstveni restoran, catering, ili gastro brend.'],
    },
  },
  {
    id: 'ucitelj',
    name: 'Učitelj / nastavnik',
    short: '25-30 učenika koji svaki dan ulaze u učionicu sa različitim raspoloženjima, problemima kod kuće i nivoima znanja. Ti si im jedna od najuticajnijih osoba tih godina — pored predmeta, učiš ih i kako da rade sa drugima, da se nose sa neuspehom, da pitaju kad ne razumeju.',
    startujCat: 'obrazovanje-briga-o-deci', startujSlug: 'ucitelj',
    daily: 'Časovi do podne — predavanje, vežbanje, individualni rad sa decom koja ne prate. Pauze za ručak ili sledeći čas. Posle časova: pregledanje kontrolnih, priprema za sutra, sastanci sa roditeljima. Letnji raspust kao retko gde u Srbiji. Ali tokom godine: rana jutra, papirologija, i emotivna investicija koju ne možeš da ostaviš u školi.',
    education: 'Učiteljski fakultet (učitelj) ili predmetni fakultet + pedagoški modul (nastavnik). 4-5 godina.',
    growth: 'Direktor škole, savetnik u ministarstvu, specijalizacija (defektologija, inkluzija).',
    areas: { obrazovanje: 1.3, kultura: 0.3 },
    traits: { kontakti: 6, timski: 6, volja: 7, savesnost: 7, emotivna: 6, istrajnost: 6 },
    salary: { avg: 85000, min: 70000, max: 110000 },
    salaryByCity: [{ city: 'Beograd', v: 90000 }, { city: 'Novi Sad', v: 86000 }, { city: 'Niš', v: 80000 }, { city: 'Manji gradovi', v: 78000 }],
    topEmployers: ['Državne osnovne škole', 'Državne srednje škole', 'IH Beograd', 'Galilejski Beograd', 'Crnjanski', 'Privatne osnovne škole'],
    topCities: [{ city: 'Beograd', share: 30 }, { city: 'Novi Sad', share: 15 }, { city: 'Niš', share: 10 }, { city: 'Ostali gradovi', share: 45 }],
    lifestyle: ['Standardno radno vreme', 'Letnji raspust', 'Stalno sa ljudima', 'Velika društvena uloga', 'Niža plata u državnom sektoru', 'Stabilan posao'],
    market: { adsTotal: 320, adsYoung: 85, competition: 7 },
    mapStages: {
      now: ['Pomozi mlađem rođaku ili komšiji sa domaćim — vidi kako se osećaš.'],
      explore: ['Volontiraj kao tutor (npr. SOS Dečija sela, romske škole).', 'Drži radionicu za mlađe razrede u svojoj školi.'],
      learn: ['Učiteljski fakultet ili predmetni + pedagoški modul.', 'Praksa u školama tokom studija.'],
      first: ['Pripravnik u školi, polaganje licence.', 'Stalno radno mesto u osnovnoj ili srednjoj školi.'],
      grow: ['Specijalizacije (inkluzija, jezici).', 'Direktor škole, autor udžbenika, savetnik.'],
    },
  },
  {
    id: 'graficki-dizajner',
    name: 'Grafički dizajner',
    short: 'Vizuelne komunikacije, logotipi, brendiranje, štampa',
    startujCat: 'dizajn-umetnost', startujSlug: 'graficki-dizajner',
    daily: 'Rad u Adobe Illustratoru, Photoshopu, Figmi. Sastanci sa klijentima, iterativni rad na rešenjima.',
    education: 'FPU, ALU, ili dizajnerske akademije. Portfolio je važniji od diplome u praksi.',
    growth: 'Art director, kreativni direktor, brand designer, freelance, ili otvaranje studija.',
    areas: { dizajn: 1.3, stampa: 0.5, kultura: 0.4, informatika: 0.2 },
    traits: { volja: 7, savesnost: 6, istrajnost: 6, kontakti: 5 },
    salary: { avg: 130000, min: 75000, max: 250000 },
    salaryByCity: [{ city: 'Beograd', v: 145000 }, { city: 'Novi Sad', v: 130000 }, { city: 'Remote / freelance', v: 165000 }],
    topEmployers: ['McCann', 'Communis', 'Direct Media', 'Saatchi & Saatchi', 'Endava', 'Vega IT', 'Manjok freelance'],
    topCities: [{ city: 'Beograd', share: 58 }, { city: 'Novi Sad', share: 22 }, { city: 'Niš', share: 7 }],
    lifestyle: ['Fleksibilno radno vreme', 'Remote / hibridno', 'Kreativan posao', 'Deadlines pritisak', 'Portfolio je sve', 'Freelance opcije'],
    market: { adsTotal: 245, adsYoung: 88, competition: 9 },
    mapStages: {
      now: ['Skidaj Figma — besplatna je. Probaj da redizajniraš sajt koji ti se ne sviđa.'],
      explore: ['Mini projekti za prijatelje (logo za bend, poster za žurku).', 'Prati lokalnu i međunarodnu scenu (Behance, Are.na).'],
      learn: ['FPU / ALU, ili samostalan rad + kursevi (Domestika, Skillshare).', 'Praksa u studiju ili kao asistent.'],
      first: ['Junior designer u studiju ili agenciji.', 'Paralelni mali freelance projekti.'],
      grow: ['Art director, kreativni direktor, ili nezavisni dizajner.', 'Sopstveni studio, brand consultancy.'],
    },
  },
  {
    id: 'automehanicar',
    name: 'Automehaničar',
    short: 'Popravka i servisiranje vozila',
    startujCat: 'transport-mehanika', startujSlug: 'automehanicar',
    daily: 'Dijagnostika kvarova, popravke, redovni servisi. Rad u servisu, smenski mogućan.',
    education: 'Srednja saobraćajna ili tehnička škola, smer automehaničar (3-4 godine).',
    growth: 'Specijalizacija (elektronika, hibridi, EV), poslovođa servisa, sopstveni servis.',
    areas: { vozila: 1.4, metal: 0.6, elektro: 0.3 },
    traits: { savesnost: 6, istrajnost: 6, timski: 5 },
    salary: { avg: 105000, min: 70000, max: 180000 },
    salaryByCity: [{ city: 'Beograd', v: 115000 }, { city: 'Novi Sad', v: 105000 }, { city: 'Niš', v: 90000 }, { city: 'Kragujevac', v: 110000 }],
    topEmployers: ['Star Import (BMW)', 'Toyota Beograd', 'Hyundai Auto Beograd', 'FCA dilera mreža', 'Lokalni servisi'],
    topCities: [{ city: 'Beograd', share: 35 }, { city: 'Novi Sad', share: 15 }, { city: 'Kragujevac', share: 12 }, { city: 'Niš', share: 10 }],
    lifestyle: ['Standardno radno vreme', 'Smenski u dilerima', 'Fizički rad', 'Prljave ruke', 'Velika tražnja', 'Mogu samostalno'],
    market: { adsTotal: 285, adsYoung: 110, competition: 3 },
    mapStages: {
      now: ['Pomozi nekome iz porodice oko sitnih popravki na automobilu.'],
      explore: ['Vikend rad u lokalnom servisu — čak i posmatranje pomaže.', 'YouTube kanali (Engineering Explained, Donut).'],
      learn: ['Srednja saobraćajna škola, smer automehaničar ili autoelektričar.', 'Praksa u servisu tokom škole.'],
      first: ['Mlađi mehaničar u servisu / brand dileru.', 'Sertifikati od proizvođača.'],
      grow: ['Specijalizacija (hibridi, EV, premium marke).', 'Poslovođa, ili sopstveni servis.'],
    },
  },
  {
    id: 'racunovodja',
    name: 'Računovođa',
    short: 'Vođenje poslovnih knjiga, finansijski izveštaji, porez',
    startujCat: 'ekonomija-finansije', startujSlug: 'racunovodja',
    daily: 'Knjiženje, izrada bilansa, komunikacija sa poreskom upravom, savetovanje vlasnika firmi.',
    education: 'Ekonomski fakultet ili srednja ekonomska škola. Sertifikati računovođe (SRRS).',
    growth: 'Glavni računovođa, finansijski direktor (CFO), revizor, sopstvena agencija.',
    areas: { ekonomija: 1.3, informatika: 0.3 },
    traits: { savesnost: 8, istrajnost: 7, emotivna: 6 },
    salary: { avg: 125000, min: 75000, max: 240000 },
    salaryByCity: [{ city: 'Beograd', v: 145000 }, { city: 'Novi Sad', v: 125000 }, { city: 'Niš', v: 95000 }],
    topEmployers: ['Deloitte', 'PwC', 'EY', 'KPMG', 'TPA', 'Mazars', 'Privatne računovodstvene agencije'],
    topCities: [{ city: 'Beograd', share: 55 }, { city: 'Novi Sad', share: 18 }, { city: 'Niš', share: 7 }],
    lifestyle: ['Standardno radno vreme', 'Sezonska prekovremenost (krajevi meseca/godine)', 'Kancelarijski', 'Detalji su važni', 'Stabilan posao', 'Stalna tražnja'],
    market: { adsTotal: 530, adsYoung: 165, competition: 5 },
    mapStages: {
      now: ['Probaj besplatne online tutorijale o osnovama računovodstva.'],
      explore: ['Vidi kako neko vodi knjige za malu firmu (možda neko u porodici).'],
      learn: ['Ekonomski fakultet, ili ekonomska škola + sertifikacija.', 'Praksa u računovodstvenoj agenciji.'],
      first: ['Junior računovođa u agenciji ili kompaniji.', 'Polaganje sertifikata SRRS.'],
      grow: ['Glavni računovođa, CFO, ili sopstvena agencija.', 'Specijalizacija (poreski savetnik, revizor).'],
    },
  },
  {
    id: 'prodavac',
    name: 'Komercijalist / prodavac',
    short: 'Prodaja proizvoda i usluga, rad sa kupcima',
    startujCat: 'trgovina-prodaja', startujSlug: 'komercijalist',
    daily: 'Razgovori sa kupcima, savetovanje, sklapanje ugovora, praćenje rezultata prodaje.',
    education: 'Srednja ekonomska škola ili Ekonomski fakultet. U praksi — komunikacija je važnija od diplome.',
    growth: 'Key account manager, prodajni direktor, vlastiti distributivni biznis.',
    areas: { prodaja: 1.3, ekonomija: 0.4, ugostiteljstvo: 0.3 },
    traits: { kontakti: 8, emotivna: 6, istrajnost: 6, timski: 5 },
    salary: { avg: 118000, min: 70000, max: 350000 },
    salaryByCity: [{ city: 'Beograd', v: 135000 }, { city: 'Novi Sad', v: 115000 }, { city: 'Niš', v: 92000 }],
    topEmployers: ['Delhaize Srbija', 'Mercator-S', 'Coca-Cola HBC', 'Carlsberg', 'Atlantic Grupa', 'Telekom Srbija', 'A1 Srbija'],
    topCities: [{ city: 'Beograd', share: 40 }, { city: 'Novi Sad', share: 18 }, { city: 'Niš', share: 9 }, { city: 'Ostali', share: 33 }],
    lifestyle: ['Često na terenu', 'Putovanja', 'Komisione plate', 'Sa puno ljudi', 'Brz tempo', 'Stresno ali dinamično'],
    market: { adsTotal: 1240, adsYoung: 480, competition: 3 },
    mapStages: {
      now: ['Pokušaj nešto da prodaš online (knjigu, garderobu, hobi proizvod).'],
      explore: ['Vikend posao u prodavnici ili restoranu — uči se rad sa ljudima.', 'Posmatraj dobre prodavce.'],
      learn: ['Ekonomska škola ili fakultet, ili direktan ulazak u prodaju.', 'Sertifikati (SPIN selling, Sandler).'],
      first: ['Prodavac u maloprodaji, pa B2B prodaja u kompaniji.', 'Praćenje sopstvenih rezultata.'],
      grow: ['Key account manager, regionalni menadžer, direktor prodaje.', 'Sopstveni distributivni biznis ili konsalting.'],
    },
  },
  {
    id: 'fizioterapeut',
    name: 'Fizioterapeut',
    short: 'Vraćaš ljude u funkciju posle povreda, operacija ili moždanih udara. Spajaš telesnu blizinu (dodir, namještaj tijela kroz vežbu) sa istrajnošću — rehabilitacija nije jedan dan već meseci napora. Kad korisnik prvi put samostalno koraknu, taj trenutak ti pripadne.',
    startujCat: 'zdravstvo-medicina', startujSlug: 'fizioterapeut',
    daily: 'Konsultacije sa lekarima ujutru — pregled stanja pacijenata. Pa redom: vežbe, masaže, primena aparata (ultrazvuk, elektroterapija, magnet). Vežbe se prilagođavaju svakom — sporsticki povredi nije isto što i postoperativni oporavak starije osobe. Dokumentacija napretka. Razgovor sa porodicama koje pitaju "kad će se vratiti u stari režim".',
    education: 'Visoka medicinska škola (3 godine) ili Medicinski fakultet, smer fizioterapija.',
    growth: 'Specijalizacija (sport, neurologija, pedijatrija), otvaranje sopstvenog kabineta.',
    areas: { zdravlje: 1.2, sport: 0.6 },
    traits: { kontakti: 6, timski: 6, savesnost: 6, istrajnost: 6 },
    salary: { avg: 115000, min: 75000, max: 220000 },
    salaryByCity: [{ city: 'Beograd', v: 130000 }, { city: 'Novi Sad', v: 115000 }, { city: 'Niš', v: 95000 }],
    topEmployers: ['Bel Medic', 'MediGroup', 'Euromedik', 'KCS', 'Klinika Re-Med', 'Sportski klubovi', 'Privatni kabineti'],
    topCities: [{ city: 'Beograd', share: 50 }, { city: 'Novi Sad', share: 20 }, { city: 'Niš', share: 10 }],
    lifestyle: ['Standardno radno vreme', 'Fizički rad', 'Stalno sa ljudima', 'Sopstveni kabinet moguć', 'Privatna praksa = dobra plata'],
    market: { adsTotal: 178, adsYoung: 62, competition: 5 },
    mapStages: {
      now: ['Razgovor sa fizioterapeutom (npr. u domu zdravlja).'],
      explore: ['Volontiraj kao asistent u sportskom klubu ili gerontološkom centru.', 'Kurs prve pomoći i osnova anatomije.'],
      learn: ['Visoka medicinska škola, smer fizioterapija.', 'Praksa u rehabilitacionim centrima.'],
      first: ['Pripravnik u zdravstvenoj ustanovi.', 'Polaganje licence pred komorom.'],
      grow: ['Specijalizacija (sport, neurologija, manuelna terapija).', 'Sopstveni kabinet ili rad sa sportskim klubom.'],
    },
  },
  {
    id: 'frizer',
    name: 'Frizer / vlasuljar',
    short: 'Šišanje, farbanje, oblikovanje kose',
    startujCat: 'lepota-nega', startujSlug: 'frizer',
    daily: 'Rad sa klijentima — konsultacija, izrada frizure, briga o kosi. Stojeći posao.',
    education: 'Frizerska škola (3 godine) ili kraći kursevi + praksa kod majstora.',
    growth: 'Sopstveni salon, specijalizacija (kolorista, balayage, svadbeno), rad sa filmovima.',
    areas: { sport: 1.0, dizajn: 0.6, ugostiteljstvo: 0.3 },
    traits: { kontakti: 7, savesnost: 6, istrajnost: 5 },
    salary: { avg: 85000, min: 50000, max: 200000 },
    salaryByCity: [{ city: 'Beograd', v: 100000 }, { city: 'Novi Sad', v: 90000 }, { city: 'Niš', v: 70000 }],
    topEmployers: ['Toni & Guy Srbija', 'Sasa Bjelobrk salon', 'Lokalni saloni', 'Frizerski lanci', 'Filmska produkcija'],
    topCities: [{ city: 'Beograd', share: 50 }, { city: 'Novi Sad', share: 18 }, { city: 'Niš', share: 8 }],
    lifestyle: ['Standardno + vikend rad', 'Sa puno ljudi', 'Stojeći posao', 'Bakšiš značajan', 'Sopstveni salon ostvariv', 'Sezonske gužve'],
    market: { adsTotal: 195, adsYoung: 85, competition: 2 },
    mapStages: {
      now: ['Praktikuj na sebi, prijateljima, lutkama.'],
      explore: ['Volontiraj / pomaganje u salonu vikendom.', 'Prati frizere na Instagramu, gledaj tutoriale.'],
      learn: ['Frizerska škola ili kursevi + praksa kod iskusnog majstora.', 'Sertifikati od marki (L\'Oreal, Wella).'],
      first: ['Pomoćnik u salonu, postepeno prelazak na sopstvene klijente.', 'Izgradnja portfolija (Instagram).'],
      grow: ['Sopstveni salon, edukator za markicu, ili rad u modnoj/filmskoj industriji.', 'Specijalizacija (vlasulje, svadbene).'],
    },
  },
  {
    id: 'logisticar',
    name: 'Logističar',
    short: 'Organizacija transporta, skladišta, lanaca snabdevanja',
    startujCat: 'transport-logistika', startujSlug: 'logisticar',
    daily: 'Planiranje ruta, koordinacija sa špediterima, rad sa softverom (SAP, WMS), izveštaji.',
    education: 'Saobraćajni fakultet ili FON (logistika). Srednja: saobraćajna škola.',
    growth: 'Šef logistike, supply chain manager, ili međunarodne kompanije (DHL, Maersk).',
    areas: { logistika: 1.3, ekonomija: 0.4, planiranje: 0.4 },
    traits: { savesnost: 7, istrajnost: 6, emotivna: 6 },
    salary: { avg: 120000, min: 80000, max: 220000 },
    salaryByCity: [{ city: 'Beograd', v: 135000 }, { city: 'Novi Sad', v: 118000 }, { city: 'Niš', v: 95000 }],
    topEmployers: ['DHL Srbija', 'FedEx', 'Maersk', 'Milšped', 'MD International', 'Schenker', 'Kuehne+Nagel'],
    topCities: [{ city: 'Beograd', share: 48 }, { city: 'Novi Sad', share: 20 }, { city: 'Niš', share: 8 }, { city: 'Subotica', share: 6 }],
    lifestyle: ['Standardno radno vreme', 'Skladište + kancelarija', 'Stres oko rokova', 'Visoka tražnja', 'Stabilan posao', 'Globalne kompanije'],
    market: { adsTotal: 425, adsYoung: 130, competition: 4 },
    mapStages: {
      now: ['Razgovor sa nekim ko radi u logistici / špediciji.'],
      explore: ['Vidi kako se planira ruta dostave (Wolt, Glovo).', 'Pročitaj o globalnim lancima snabdevanja.'],
      learn: ['Saobraćajni fakultet ili FON, smer logistika.', 'Praksa u špediciji ili velikoj kompaniji.'],
      first: ['Junior logističar, dispečer, operativac u špediciji.', 'Učenje SAP / ERP sistema.'],
      grow: ['Šef logistike, supply chain manager.', 'Međunarodne kompanije, ili sopstvena špedicija.'],
    },
  },
  {
    id: 'web-developer',
    name: 'Web dizajner / developer',
    short: 'Izrada sajtova i web aplikacija — vizuelno i tehnički',
    startujCat: 'it-telekomunikacije', startujSlug: 'web-developer',
    daily: 'Dizajn u Figmi, kodiranje (HTML/CSS/JS), saradnja sa klijentima.',
    education: 'FPU, RAF, samostalni rad + bootcamp. Portfolio je ključ.',
    growth: 'Senior web designer/developer, freelance, ili osnivanje studija.',
    areas: { informatika: 1.0, dizajn: 0.8, stampa: 0.2 },
    traits: { volja: 7, savesnost: 6, istrajnost: 6, kontakti: 5 },
    salary: { avg: 195000, min: 100000, max: 400000 },
    salaryByCity: [{ city: 'Beograd', v: 220000 }, { city: 'Novi Sad', v: 200000 }, { city: 'Remote / freelance', v: 240000 }],
    topEmployers: ['Endava', 'Vega IT', 'HTEC', 'Devtech', 'Holycode', 'Manjok freelance', 'Globalne agencije remote'],
    topCities: [{ city: 'Beograd', share: 50 }, { city: 'Novi Sad', share: 30 }, { city: 'Niš', share: 8 }],
    lifestyle: ['Remote / hibridno', 'Fleksibilno radno vreme', 'Kreativan + tehnički', 'Brze promene', 'Freelance opcije', 'Globalno tržište'],
    market: { adsTotal: 580, adsYoung: 175, competition: 4 },
    mapStages: {
      now: ['Napravi svoj prvi mali sajt — može biti samo CV stranica.'],
      explore: ['Probaj Figmu i CodePen.', 'Mini projekti za prijatelje (besplatno za portfolio).'],
      learn: ['Bootcamp ili online kursevi (FreeCodeCamp, Frontend Masters).', 'Stalna izgradnja portfolija.'],
      first: ['Junior web designer ili front-end developer u agenciji.', 'Paralelni freelance projekti.'],
      grow: ['Senior, tehnički vođa, ili samostalni studio.', 'Specijalizacija (UX research, accessibility, animacija).'],
    },
  },
  {
    id: "front-end-developer",
    name: "Front-end developer",
    short: "Pretvaraš dizajn u stranice koje korisnici zaista koriste — React, JavaScript, CSS, responzivnost na svim ekranima. Posao za one koji žele vidljiv rezultat na kraju dana i istovremeno traže preciznost u kodu.",
    startujCat: "informatika", startujSlug: "front-end-developer",
    daily: "Standup u 9 sa timom — pregled jučerašnjeg, plan za danas. Pa pisanje koda za novu funkcionalnost, code review tuđih PR-ova, debug bug-ova koji nisu reproduktivni. Razgovor sa dizajnerom o pixel-perfect detaljima, sa back-end-om o API ugovorima.",
    education: "Računarstvo (ETF, FON, FTN) ili IT bootcamp + portfolio. Mnogi su samouki — bitno je šta umeš da napraviš.",
    growth: "Senior front-end, tech lead, full-stack, engineering manager. Ili specijalizacija (React arhitektura, performance, accessibility).",
    areas: { informatika: 1.0, dizajn_umetnost: 0.3 },
    traits: { savesnost: 7, volja: 8, istrajnost: 7, kontakti: 5, timski: 6, emotivna: 6 },
    salary: { avg: 220000, min: 120000, max: 450000 },
    salaryByCity: [{ city: "Beograd", v: 240000 }, { city: "Novi Sad", v: 220000 }, { city: "Niš", v: 180000 }],
    topEmployers: ["Endava", "EPAM", "Levi9", "Vega IT", "HTEC", "Devtech", "Holycode"],
    topCities: [{ city: "Beograd", share: 48 }, { city: "Novi Sad", share: 28 }, { city: "Niš", share: 12 }],
    lifestyle: ["Hibridno radno vreme", "Remote opcije", "Visoke plate", "Stalno učenje", "Manje fizičkog rada", "Stresni rokovi"],
    market: { adsTotal: 580, adsYoung: 180, competition: 12 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "back-end-developer",
    name: "Back-end developer",
    short: "Gradiš sisteme koji rade ispod površine — baze podataka, API-jeve, skalabilnost, sigurnost. Tvoj kod ne vidi krajnji korisnik direktno, ali ako padne — svi vide. Posao za sistemske mislioce koji uživaju u arhitekturi.",
    startujCat: "informatika", startujSlug: "back-end-developer",
    daily: "Pregled produkcionih logova jutros — da li je nešto puklo? Pisanje endpoint-a za novu funkcionalnost, optimizacija query-ja koji su spori. Sastanak sa front-endom oko data ugovora, sa devops-om oko deploy-a. Code review.",
    education: "Računarstvo (ETF, FON, FTN, Singidunum) ili samostalno + portfolio. Java, Python, Node, .NET najtraženiji.",
    growth: "Senior, tech lead, principal engineer, software arhitekta. Specijalizacija u distribuisanim sistemima, baza podataka, sigurnosti.",
    areas: { informatika: 1.0 },
    traits: { savesnost: 8, volja: 7, istrajnost: 8, emotivna: 6, timski: 5 },
    salary: { avg: 240000, min: 140000, max: 500000 },
    salaryByCity: [{ city: "Beograd", v: 260000 }, { city: "Novi Sad", v: 240000 }, { city: "Niš", v: 200000 }],
    topEmployers: ["Endava", "EPAM", "Microsoft DC", "NCR", "Levi9", "HTEC", "Nordeus"],
    topCities: [{ city: "Beograd", share: 52 }, { city: "Novi Sad", share: 25 }, { city: "Niš", share: 14 }],
    lifestyle: ["Hibridno radno vreme", "Remote opcije", "Visoke plate", "Stalno učenje", "On-call dežurstvo", "Manje fizičkog rada"],
    market: { adsTotal: 720, adsYoung: 195, competition: 10 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "devops-inzenjer",
    name: "DevOps inženjer",
    short: "Mostiš development i produkciju — automatizuješ deploy, monitorišeš sisteme, gasiš požare kad nešto padne. Spajaš kod i sistem administraciju u jedinstvenu disciplinu.",
    startujCat: "informatika", startujSlug: "devops-inzenjer",
    daily: "Pregled alerta sa monitoring sistema. Pisanje CI/CD pipeline-a za novi servis, optimizacija Docker image-a, debug Kubernetes klastera. Sastanak sa security timom oko vulnerability scan-a, sa developerima oko deployment strategije.",
    education: "Računarstvo + sertifikati (AWS, Azure, GCP, Kubernetes). Često se ulazi iz sysadmin ili developer karijere.",
    growth: "Senior DevOps, Site Reliability Engineer (SRE), platform engineering lead, cloud arhitekta.",
    areas: { informatika: 1.0 },
    traits: { savesnost: 8, emotivna: 7, istrajnost: 8, volja: 7, timski: 6 },
    salary: { avg: 280000, min: 160000, max: 550000 },
    salaryByCity: [{ city: "Beograd", v: 300000 }, { city: "Novi Sad", v: 270000 }, { city: "Niš", v: 230000 }],
    topEmployers: ["Endava", "EPAM", "Microsoft DC", "NCR", "Levi9", "Schneider Electric"],
    topCities: [{ city: "Beograd", share: 55 }, { city: "Novi Sad", share: 25 }, { city: "Niš", share: 10 }],
    lifestyle: ["Hibridno radno vreme", "Remote opcije", "Visoke plate", "On-call dežurstvo", "Stresni momenti", "Stalno učenje"],
    market: { adsTotal: 290, adsYoung: 60, competition: 8 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "data-analiticar",
    name: "Data analitičar",
    short: "Pretvaraš sirove podatke u odluke — gradiš dashboarde, pišeš SQL upite, prezentuješ insights menadžmentu. Posao za one koji vole brojeve, ali još više vole priče koje brojevi govore.",
    startujCat: "informatika", startujSlug: "data-analiticar",
    daily: "Jutarnji pull podataka, čišćenje, validacija. Build dashboard-a u Tableau ili Power BI. Sastanak sa marketing timom: \"zašto je konverzija pala 15% u februaru\". Analiza A/B testa, pisanje izveštaja.",
    education: "Ekonomija, statistika, matematika, računarstvo. SQL, Excel, Python/R, Tableau/Power BI obavezno.",
    growth: "Senior analitičar, data engineer, data scientist, BI manager.",
    areas: { informatika: 0.7, ekonomija_administracija: 0.6 },
    traits: { savesnost: 8, volja: 7, istrajnost: 7, emotivna: 7, kontakti: 5 },
    salary: { avg: 180000, min: 100000, max: 350000 },
    salaryByCity: [{ city: "Beograd", v: 195000 }, { city: "Novi Sad", v: 175000 }, { city: "Niš", v: 145000 }],
    topEmployers: ["Telekom Srbija", "NIS", "Delta Holding", "Banca Intesa", "Coca-Cola HBC", "Endava"],
    topCities: [{ city: "Beograd", share: 60 }, { city: "Novi Sad", share: 20 }, { city: "Niš", share: 8 }],
    lifestyle: ["Standardno radno vreme", "Hibridno radno vreme", "Manje fizičkog rada", "Često rok-driven"],
    market: { adsTotal: 320, adsYoung: 95, competition: 9 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "qa-tester",
    name: "QA tester",
    short: "Loviš bag-ove pre nego što stignu do korisnika — manualno testiraš ili pišeš automatske testove. Posao za detalj-orijentisane ljude koji vole da slome stvari da bi ih popravili.",
    startujCat: "informatika", startujSlug: "qa-tester",
    daily: "Test runs novog buil-da, regresija nakon nove funkcionalnosti. Pisanje bug reporta sa tačnim koracima reprodukcije. Pisanje Cypress/Selenium test skripti. Refining test plana sa product managerom.",
    education: "Često ulaz iz drugih IT pozicija ili nakon bootcamp-a. ISTQB sertifikat se ceni.",
    growth: "Senior QA, QA lead, SDET (Software Developer in Test), test automation engineer.",
    areas: { informatika: 0.9 },
    traits: { savesnost: 8, istrajnost: 7, volja: 6, emotivna: 6, timski: 6 },
    salary: { avg: 150000, min: 90000, max: 280000 },
    salaryByCity: [{ city: "Beograd", v: 165000 }, { city: "Novi Sad", v: 150000 }, { city: "Niš", v: 125000 }],
    topEmployers: ["Endava", "EPAM", "Levi9", "Vega IT", "HTEC", "Devtech", "NCR"],
    topCities: [{ city: "Beograd", share: 45 }, { city: "Novi Sad", share: 30 }, { city: "Niš", share: 15 }],
    lifestyle: ["Hibridno radno vreme", "Remote opcije", "Standardno radno vreme", "Stalno učenje", "Manje fizičkog rada"],
    market: { adsTotal: 245, adsYoung: 85, competition: 8 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "mobile-developer",
    name: "Mobile developer",
    short: "Praviš aplikacije za telefone — iOS u Swiftu, Android u Kotlinu, ili obe u React Native/Flutteru. Posao gde tvoj rad ima 200 miliona potencijalnih korisnika ako uspe.",
    startujCat: "informatika", startujSlug: "mobile-developer",
    daily: "Pisanje nove ekrane za aplikaciju, integracija sa back-end API-jem. Debug crash-ova iz Firebase Crashlytics. Testiranje na različitim Android telefonima i iOS verzijama. Submit na App Store, čekanje review-a.",
    education: "Računarstvo + samostalni projekti. Portfolio aplikacija je važniji od diplome.",
    growth: "Senior mobile, mobile tech lead, cross-platform arhitekta.",
    areas: { informatika: 1.0, dizajn_umetnost: 0.3 },
    traits: { savesnost: 7, volja: 7, istrajnost: 7, emotivna: 6 },
    salary: { avg: 230000, min: 130000, max: 480000 },
    salaryByCity: [{ city: "Beograd", v: 250000 }, { city: "Novi Sad", v: 225000 }, { city: "Niš", v: 190000 }],
    topEmployers: ["Endava", "Nordeus", "Microsoft DC", "HTEC", "EPAM", "Holycode"],
    topCities: [{ city: "Beograd", share: 55 }, { city: "Novi Sad", share: 25 }, { city: "Niš", share: 12 }],
    lifestyle: ["Hibridno radno vreme", "Remote opcije", "Visoke plate", "Stalno učenje", "Manje fizičkog rada"],
    market: { adsTotal: 195, adsYoung: 55, competition: 11 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "ux-dizajner",
    name: "UX/UI dizajner",
    short: "Spajaš estetiku sa funkcionalnošću — kako bi korisnici mogli da završe ono što su došli da urade, bez frustracije. Mostiš dizajn i istraživanje korisnika.",
    startujCat: "dizajn-umetnost", startujSlug: "ux-ui-dizajner",
    daily: "User research intervjui — gledanje kako neko realno koristi proizvod. Wireframes, prototipovi u Figmi. Sastanak sa developerima oko izvodljivosti, sa stakeholderima oko prioriteta. Iteracija dizajna na osnovu A/B test rezultata.",
    education: "FPU, FLU, dizajn programi + portfolio. Mnogo ljudi iz psihologije, sociologije takođe ulazi u UX.",
    growth: "Senior UX, UX lead, design system manager, product designer, design director.",
    areas: { dizajn_umetnost: 1.0, informatika: 0.5 },
    traits: { kontakti: 6, volja: 8, savesnost: 7, emotivna: 7, timski: 7 },
    salary: { avg: 175000, min: 100000, max: 320000 },
    salaryByCity: [{ city: "Beograd", v: 190000 }, { city: "Novi Sad", v: 170000 }, { city: "Niš", v: 140000 }],
    topEmployers: ["Endava", "HTEC", "Vega IT", "Microsoft DC", "Holycode", "Devtech"],
    topCities: [{ city: "Beograd", share: 50 }, { city: "Novi Sad", share: 30 }, { city: "Niš", share: 10 }],
    lifestyle: ["Hibridno radno vreme", "Remote opcije", "Standardno radno vreme", "Kreativna sloboda", "Manje fizičkog rada"],
    market: { adsTotal: 165, adsYoung: 55, competition: 13 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "lekar",
    name: "Lekar opšte prakse",
    short: "Prvi kontakt pacijenata sa zdravstvenim sistemom — od prehlade do hroničnih oboljenja. Posao za one koji su istovremeno detektivi (dijagnostika) i komunikatori (objašnjavanje pacijentima šta se dešava).",
    startujCat: "zdravstvo-medicina", startujSlug: "lekar-opste-prakse",
    daily: "Smena u domu zdravlja — 20-30 pacijenata dnevno, svaki sa drugačijim problemom. Pisanje recepata, uputa za specijaliste, sistematski pregledi. Telefonske konsultacije, pregled lab rezultata, kućne posete za nepokretne.",
    education: "Medicinski fakultet (6 godina) + obavezan staž + polaganje državnog ispita. Specijalizacija opcionalno.",
    growth: "Specijalizacija (interna, pedijatrija, hirurgija, ginekologija...), privatna ordinacija, direktor doma zdravlja.",
    areas: { zdravlje: 1.3 },
    traits: { savesnost: 8, emotivna: 7, kontakti: 7, volja: 7, istrajnost: 7 },
    salary: { avg: 145000, min: 95000, max: 280000 },
    salaryByCity: [{ city: "Beograd", v: 165000 }, { city: "Novi Sad", v: 145000 }, { city: "Niš", v: 125000 }],
    topEmployers: ["Dom zdravlja", "KCS Beograd", "KCV Novi Sad", "Bel Medic", "MediGroup", "Euromedik"],
    topCities: [{ city: "Beograd", share: 35 }, { city: "Novi Sad", share: 18 }, { city: "Niš", share: 12 }],
    lifestyle: ["Smenski rad", "Stalno sa ljudima", "Emocionalno zahtevno", "Stabilan posao", "Visoka tražnja", "Visoka odgovornost"],
    market: { adsTotal: 285, adsYoung: 75, competition: 6 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "stomatolog",
    name: "Stomatolog",
    short: "Spajaš tehničku preciznost (ruke koje moraju da rade na milimetar) sa razgovornom strpljivošću (pacijenti koji se boje stolice). Posao gde estetika i funkcija idu zajedno.",
    startujCat: "zdravstvo-medicina", startujSlug: "stomatolog",
    daily: "Pacijenti redom svakih 30-60 min — pregled, čišćenje, pomb, ekstrakcija, krunice. Razgovor o planu lečenja i ceni. Sterilizacija instrumenata između pacijenata. Mnogo stojeg ili sedećeg rada u istom polozaju.",
    education: "Stomatološki fakultet (6 godina) + staž + državni ispit. Specijalizacije: ortodoncija, oralna hirurgija, protetika, dečija stomatologija.",
    growth: "Specijalizacija + sopstvena ordinacija. Ili rad u privatnim lancima (Dental Studio, Bel Medic, Euromedik).",
    areas: { zdravlje: 1.0, lepota_sport: 0.3 },
    traits: { savesnost: 9, istrajnost: 7, kontakti: 6, emotivna: 7 },
    salary: { avg: 165000, min: 100000, max: 400000 },
    salaryByCity: [{ city: "Beograd", v: 185000 }, { city: "Novi Sad", v: 165000 }, { city: "Niš", v: 140000 }],
    topEmployers: ["Privatne ordinacije", "Bel Medic", "Euromedik", "Dental Studio", "MediGroup"],
    topCities: [{ city: "Beograd", share: 38 }, { city: "Novi Sad", share: 20 }, { city: "Niš", share: 14 }],
    lifestyle: ["Standardno radno vreme", "Stalno sa ljudima", "Fizički precizan rad", "Visoka odgovornost", "Stabilan posao"],
    market: { adsTotal: 215, adsYoung: 55, competition: 6 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "farmaceut",
    name: "Farmaceut",
    short: "U apoteci si lice koje pacijent vidi češće nego doktora — savetuješ oko lekova, interakcija, kontraindikacija. Posao za one koji vole hemiju i ljude u istoj meri.",
    startujCat: "zdravstvo-medicina", startujSlug: "farmaceut",
    daily: "Pacijenti sa receptima i bez — savet kako uzeti terapiju, kombinovati sa drugim lekovima. Magistralne pripreme (kreme, sirupi), recepture na osnovu lekarske odluke. Kontrola roka, narudžbine, popis.",
    education: "Farmaceutski fakultet (5 godina) + staž + državni ispit. Specijalizacije: klinička farmacija, farmaceutska tehnologija.",
    growth: "Šef apoteke, vlasnik privatne apoteke, medicinski predstavnik (farmaceutska kompanija), regulatorni poslovi.",
    areas: { zdravlje: 1.0, hemija_fizika: 0.4 },
    traits: { savesnost: 9, kontakti: 6, volja: 6, emotivna: 6 },
    salary: { avg: 120000, min: 85000, max: 200000 },
    salaryByCity: [{ city: "Beograd", v: 130000 }, { city: "Novi Sad", v: 120000 }, { city: "Niš", v: 105000 }],
    topEmployers: ["Apoteke Galenika", "Jankovic", "Eko Apoteka", "Phoenix Pharma", "Hemofarm", "Galenika"],
    topCities: [{ city: "Beograd", share: 32 }, { city: "Novi Sad", share: 18 }, { city: "Niš", share: 12 }],
    lifestyle: ["Smenski rad", "Stalno sa ljudima", "Standardno radno vreme", "Stabilan posao", "Visoka odgovornost"],
    market: { adsTotal: 195, adsYoung: 45, competition: 7 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "psiholog",
    name: "Psiholog",
    short: "Razgovor je tvoj glavni alat — sa korisnicima, decom, parovima, timovima u kompanijama. Posao gde rezultat nije odmah vidljiv ali se grade godišnji odnosi koji menjaju živote.",
    startujCat: "zdravstvo-medicina", startujSlug: "psiholog",
    daily: "Po 50 minuta sa svakim klijentom — slušanje, postavljanje pitanja, pomoć u istraživanju misli i osećanja. Pisanje napomena, plan sledeće seanse. Supervizija sa kolegom, kontinuirana edukacija.",
    education: "Filozofski fakultet (psihologija, 5 godina) + edukacija iz nekog modaliteta (KBT, gestalt, sistemski...). Edukacija traje 4-6 godina nakon fakulteta.",
    growth: "Privatna praksa, savetovalište, korporativni psiholog (HR), klinički psiholog, supervizor.",
    areas: { zdravlje: 0.8, obrazovanje: 0.7 },
    traits: { kontakti: 7, emotivna: 8, savesnost: 7, volja: 7, istrajnost: 8 },
    salary: { avg: 130000, min: 75000, max: 280000 },
    salaryByCity: [{ city: "Beograd", v: 145000 }, { city: "Novi Sad", v: 130000 }, { city: "Niš", v: 110000 }],
    topEmployers: ["Centar za zaštitu mentalnog zdravlja", "Privatne ordinacije", "Škole", "Bel Medic", "IAN"],
    topCities: [{ city: "Beograd", share: 45 }, { city: "Novi Sad", share: 18 }, { city: "Niš", share: 10 }],
    lifestyle: ["Standardno radno vreme", "Stalno sa ljudima", "Emocionalno zahtevno", "Tihi rad", "Stabilan posao"],
    market: { adsTotal: 165, adsYoung: 38, competition: 9 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "vaspitac",
    name: "Vaspitač u vrtiću",
    short: "Sa decom uzrasta 1-6 godina provodiš više vremena nego njihovi roditelji u radnoj nedelji. Posao za strpljive osobe koje znaju da je ovo godine kad se temelji svega formiraju.",
    startujCat: "obrazovanje-briga-o-deci", startujSlug: "vaspitac",
    daily: "Doručak sa decom, igre, kreativne aktivnosti, pesma, šetnja. Ručak i tihi sat. Posle podne — slobodna igra, predaja deci roditeljima. Pisanje dnevnika rada, planiranje sledećeg dana.",
    education: "Visoka škola strukovnih studija za vaspitače (3 godine) ili Učiteljski fakultet (smer vaspitač).",
    growth: "Glavni vaspitač, direktor vrtića, savetnik u ministarstvu, autor knjiga za decu.",
    areas: { obrazovanje: 1.3 },
    traits: { kontakti: 6, emotivna: 7, volja: 7, savesnost: 7, istrajnost: 7 },
    salary: { avg: 70000, min: 55000, max: 95000 },
    salaryByCity: [{ city: "Beograd", v: 75000 }, { city: "Novi Sad", v: 72000 }, { city: "Niš", v: 65000 }],
    topEmployers: ["PU \"Boško Buha\"", "PU \"Radost\"", "Privatni vrtići", "PU \"Mladost\"", "Montessori centri"],
    topCities: [{ city: "Beograd", share: 35 }, { city: "Novi Sad", share: 18 }, { city: "Niš", share: 10 }],
    lifestyle: ["Standardno radno vreme", "Stalno sa decom", "Letnji raspust", "Niža plata", "Stabilan posao", "Fizički aktivno"],
    market: { adsTotal: 245, adsYoung: 75, competition: 6 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "profesor-jezika",
    name: "Profesor jezika",
    short: "Privatno ili u školi koli učenika svih nivoa — od početnika do business English-a. Posao gde se znanje gradi sporo ali jasno (učenik koji nije znao reči pre 3 meseca sad drži prezentaciju).",
    startujCat: "obrazovanje-briga-o-deci", startujSlug: "profesor-jezika",
    daily: "Časovi po 45 minuta — gramatika, konverzacija, pisanje. Priprema vežbi, kontrolnih, igre za mlađe. Online časovi su sve češći. Pregled domaćih, individualne konsultacije.",
    education: "Filološki fakultet (jezik) + pedagoški modul. Za privatne časove: certifikat (CELTA, TEFL).",
    growth: "Privatna škola jezika, autor udžbenika, prevodilac, business trainer.",
    areas: { obrazovanje: 1.0, kultura: 0.3 },
    traits: { kontakti: 7, volja: 7, savesnost: 6, emotivna: 6 },
    salary: { avg: 95000, min: 60000, max: 200000 },
    salaryByCity: [{ city: "Beograd", v: 105000 }, { city: "Novi Sad", v: 95000 }, { city: "Niš", v: 85000 }],
    topEmployers: ["Galilejski Beograd", "IH Beograd", "Crnjanski", "Privatne škole", "Državne škole", "Online platforme"],
    topCities: [{ city: "Beograd", share: 40 }, { city: "Novi Sad", share: 18 }, { city: "Niš", share: 12 }],
    lifestyle: ["Standardno radno vreme", "Hibridno radno vreme", "Stalno sa ljudima", "Letnji raspust", "Stabilan posao"],
    market: { adsTotal: 285, adsYoung: 95, competition: 8 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "univerzitetski-profesor",
    name: "Univerzitetski profesor",
    short: "Spajaš predavanja sa istraživanjem — pišeš radove, mentorišeš studente, držiš ispite. Posao gde se prestiž gradi godinama (od asistenta do redovnog profesora put traje 15+ godina).",
    startujCat: "obrazovanje-briga-o-deci", startujSlug: "univerzitetski-profesor",
    daily: "Predavanja 2-3 puta nedeljno + vežbe sa asistentima. Pisanje istraživačkih radova, recenziranje, prijava na projekte. Ispitni rokovi (juni-jul, januar-februar) — pregled stotina ispita. Konsultacije sa studentima.",
    education: "Master + doktorat. Pa asistent → docent → vanredni → redovni profesor. Stručna habilitacija svake 5 godina.",
    growth: "Šef katedre, dekan, prorektor, rektor. Ili karijera u inostranstvu sa boljom platom za istraživanje.",
    areas: { obrazovanje: 1.2, kultura: 0.3 },
    traits: { volja: 9, savesnost: 8, istrajnost: 9, kontakti: 6 },
    salary: { avg: 130000, min: 95000, max: 280000 },
    salaryByCity: [{ city: "Beograd", v: 145000 }, { city: "Novi Sad", v: 130000 }, { city: "Niš", v: 120000 }],
    topEmployers: ["BU", "UNS", "UNI", "Megatrend", "Singidunum", "EDUCONS"],
    topCities: [{ city: "Beograd", share: 50 }, { city: "Novi Sad", share: 20 }, { city: "Niš", share: 15 }],
    lifestyle: ["Fleksibilno radno vreme", "Letnji raspust", "Intelektualno zahtevno", "Stabilan posao", "Stalno učenje"],
    market: { adsTotal: 95, adsYoung: 12, competition: 12 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "hr-specijalista",
    name: "HR specijalista",
    short: "Posredan između kompanije i zaposlenih — vodiš zapošljavanja, prati zadovoljstvo, rešavaš konflikte, organizuješ obuke. Posao za one koji vole da grade kulturu, ne samo da popunjavaju pozicije.",
    startujCat: "ekonomija-administracija", startujSlug: "hr-specijalista",
    daily: "Intervju sa kandidatima, pregled CV-ova, pisanje oglasa za nove pozicije. 1-na-1 sa zaposlenima koji imaju problem. Organizacija team buildinga, planiranje obuka. Onboarding novog zaposlenog.",
    education: "Ekonomija, psihologija, pravo, FON. Sertifikacije: SHRM, CIPD korisne.",
    growth: "Senior HR, HR manager, People director, CHRO. Specijalizacija: talent acquisition, comp & ben, L&D.",
    areas: { ekonomija_administracija: 0.8, obrazovanje: 0.5 },
    traits: { kontakti: 8, emotivna: 7, savesnost: 7, volja: 6, timski: 7 },
    salary: { avg: 145000, min: 90000, max: 280000 },
    salaryByCity: [{ city: "Beograd", v: 160000 }, { city: "Novi Sad", v: 145000 }, { city: "Niš", v: 120000 }],
    topEmployers: ["Telekom Srbija", "Delhaize Srbija", "Endava", "NIS", "Banca Intesa", "Coca-Cola HBC"],
    topCities: [{ city: "Beograd", share: 55 }, { city: "Novi Sad", share: 22 }, { city: "Niš", share: 10 }],
    lifestyle: ["Standardno radno vreme", "Hibridno radno vreme", "Stalno sa ljudima", "Emocionalno zahtevno", "Manje fizičkog rada"],
    market: { adsTotal: 235, adsYoung: 65, competition: 10 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "marketing-specijalista",
    name: "Marketing specijalista",
    short: "Misliš kao kupac, govoriš kao kompanija. Vodiš digitalne kampanje, content, brand, ili sve od toga — zavisi od veličine firme. Posao gde brzo vidiš da li te ideja radi (klikovi, prodaja, engagement).",
    startujCat: "ekonomija-administracija", startujSlug: "marketing-specijalista",
    daily: "Pregled metrika prethodne kampanje. Brifovanje kreativnih agencija, pisanje copy-a za posts. Sastanak sa prodajom oko leads. Analiza konkurencije, A/B test setup, planiranje budžeta.",
    education: "FON, ekonomija, FLU + portfolio. Sertifikati: Google Ads, Meta Blueprint, HubSpot korisni.",
    growth: "Senior marketer, brand manager, marketing manager, CMO. Ili konsalting, freelance.",
    areas: { ekonomija_administracija: 0.7, dizajn_umetnost: 0.4, prodaja: 0.3 },
    traits: { kontakti: 7, volja: 7, savesnost: 6, emotivna: 7, timski: 6 },
    salary: { avg: 160000, min: 90000, max: 320000 },
    salaryByCity: [{ city: "Beograd", v: 175000 }, { city: "Novi Sad", v: 155000 }, { city: "Niš", v: 125000 }],
    topEmployers: ["McCann", "Communis", "Saatchi & Saatchi", "Coca-Cola HBC", "Telekom Srbija", "Delta Holding"],
    topCities: [{ city: "Beograd", share: 60 }, { city: "Novi Sad", share: 20 }, { city: "Niš", share: 8 }],
    lifestyle: ["Hibridno radno vreme", "Standardno radno vreme", "Kreativna sloboda", "Često rokovi", "Manje fizičkog rada"],
    market: { adsTotal: 285, adsYoung: 95, competition: 12 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "prodajni-predstavnik",
    name: "Prodajni predstavnik (B2B)",
    short: "Tvoja zarada raste sa tvojom efikasnošću — bonusi vezani za prodaju nekad budu većina plate. Posao za one koji vole takmičenje sa sobom, podnesu odbijanja, i znaju da slušaju pre nego što prodaju.",
    startujCat: "ekonomija-administracija", startujSlug: "prodajni-predstavnik",
    daily: "Telefonski razgovori sa prospektima, slanje ponuda, prezentacije produkta. Sastanci sa klijentima — često na njihovoj lokaciji. Praćenje pipeline-a u CRM-u. Sastanak sa product timom oko feedback-a sa terena.",
    education: "Bilo koji fakultet ili srednja škola + veštine prodaje. Često se uči \"na poslu\".",
    growth: "Senior sales, key account manager, sales manager, sales director, regional director.",
    areas: { prodaja: 1.0, ekonomija_administracija: 0.5 },
    traits: { kontakti: 8, emotivna: 7, istrajnost: 7, volja: 7 },
    salary: { avg: 150000, min: 80000, max: 400000 },
    salaryByCity: [{ city: "Beograd", v: 165000 }, { city: "Novi Sad", v: 150000 }, { city: "Niš", v: 120000 }],
    topEmployers: ["Coca-Cola HBC", "Pepsi", "Atlantic Grupa", "Carlsberg", "Telekom Srbija", "NIS"],
    topCities: [{ city: "Beograd", share: 45 }, { city: "Novi Sad", share: 18 }, { city: "Niš", share: 12 }],
    lifestyle: ["Puno terenskog rada", "Stalno sa ljudima", "Varijabilan dohodak", "Pritisak ciljeva", "Mogućnost putovanja"],
    market: { adsTotal: 425, adsYoung: 125, competition: 7 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "advokat",
    name: "Advokat",
    short: "Klijenti dolaze sa problemom — krivični, građanski, privredni — a ti tražiš najbolju strategiju. Spajaš čitanje zakona, pisanje argumenata, i razgovor sa sudijama i klijentima.",
    startujCat: "ekonomija-administracija", startujSlug: "advokat",
    daily: "Priprema za ročište — čitanje predmeta, sastavljanje žalbi, podnesaka. Sastanak sa klijentima — često hitnima. Ročišta u sudu (može da traje cijelo prijepodne za samo jedan slučaj). Pisanje ugovora, mišljenja.",
    education: "Pravni fakultet (5 godina) + pravosudni ispit + 3 godine pripravništva u advokaturi. Stručni ispit za advokata.",
    growth: "Sopstvena advokatska kancelarija, partner u velikoj firmi, sudija, tužilac, korporativni pravnik.",
    areas: { ekonomija_administracija: 1.0 },
    traits: { savesnost: 9, volja: 8, istrajnost: 8, kontakti: 6, emotivna: 7 },
    salary: { avg: 180000, min: 90000, max: 500000 },
    salaryByCity: [{ city: "Beograd", v: 215000 }, { city: "Novi Sad", v: 180000 }, { city: "Niš", v: 145000 }],
    topEmployers: ["Advokatske kancelarije", "JPM", "Karanović Partners", "BDK Advokati", "Schoenherr"],
    topCities: [{ city: "Beograd", share: 55 }, { city: "Novi Sad", share: 18 }, { city: "Niš", share: 12 }],
    lifestyle: ["Često prekovremeno", "Stalno sa ljudima", "Stresni rokovi", "Stabilan posao", "Visoke plate", "Visoka odgovornost"],
    market: { adsTotal: 165, adsYoung: 35, competition: 11 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "bankarski-sluzbenik",
    name: "Bankarski službenik",
    short: "Prvo lice banke za klijente — od otvaranja računa do kredita. Posao za detalj-orijentisane ljude koji znaju da svaka greška kreće kompletno (regulator, pravne posledice, ljubavna pisma od menadžera).",
    startujCat: "ekonomija-administracija", startujSlug: "bankarski-sluzbenik",
    daily: "Klijenti dolaze sa pitanjima — od stanja na računu do plana refinansiranja kredita. Otvaranje računa, kartica, kredita. Mali keš transakcije, devize. Praćenje ciljeva (broj prodatih proizvoda mesečno).",
    education: "Ekonomija, FON, FEFA, bilo koji fakultet + interne obuke banke.",
    growth: "Senior savetnik, referent kredita, šef poslovnice, regionalni manager, korporativni bankar.",
    areas: { ekonomija_administracija: 1.0, prodaja: 0.4 },
    traits: { savesnost: 8, kontakti: 6, emotivna: 6, volja: 5 },
    salary: { avg: 95000, min: 70000, max: 165000 },
    salaryByCity: [{ city: "Beograd", v: 105000 }, { city: "Novi Sad", v: 95000 }, { city: "Niš", v: 85000 }],
    topEmployers: ["Banca Intesa", "UniCredit Bank", "OTP Banka", "NLB Komercijalna banka", "Erste Bank", "Raiffeisen"],
    topCities: [{ city: "Beograd", share: 30 }, { city: "Novi Sad", share: 15 }, { city: "Niš", share: 10 }],
    lifestyle: ["Standardno radno vreme", "Stalno sa ljudima", "Pritisak ciljeva", "Stabilan posao", "Suit dress code"],
    market: { adsTotal: 345, adsYoung: 110, competition: 8 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "elektricar",
    name: "Električar",
    short: "Strujno kolo nije šala — jedan pogrešan kontakt i ili nešto izgori ili neko ostane bez struje na 3 dana. Posao za ljude koji vole konkretan, vidljiv rezultat i precizan rad sa rukama.",
    startujCat: "elektrotehnika", startujSlug: "elektricar",
    daily: "Posete novogradnji ili stanovima u renoviranju — postavljanje instalacija, kabliranje, prekidači, utičnice. Servisni izlasci kad nekome \"ne radi struja u kuhinji\". Pregled razvodnih ormana, popravka.",
    education: "Srednja škola — električar (3-4 godine). Sertifikacija za rad pod naponom, niskog/srednjeg napona.",
    growth: "Specijalizacija (industrijski, automatika, solar, EV punjači), sopstvena radnja, izvođač radova.",
    areas: { elektrotehnika: 1.2, zgradarstvo: 0.5 },
    traits: { savesnost: 8, istrajnost: 7, emotivna: 6, volja: 6 },
    salary: { avg: 95000, min: 65000, max: 175000 },
    salaryByCity: [{ city: "Beograd", v: 110000 }, { city: "Novi Sad", v: 100000 }, { city: "Niš", v: 80000 }],
    topEmployers: ["Lokalni servisi", "EPS", "Energoprojekt", "Schneider Electric", "Privatni izvođači radova"],
    topCities: [{ city: "Beograd", share: 35 }, { city: "Novi Sad", share: 18 }, { city: "Niš", share: 12 }],
    lifestyle: ["Puno terenskog rada", "Fizički zahtevno", "Vikend pozivi za hitne", "Stabilan posao", "Visoka tražnja"],
    market: { adsTotal: 325, adsYoung: 95, competition: 5 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "vodoinstalater",
    name: "Vodoinstalater",
    short: "Voda kad krene gde ne treba, niko se ne nasmeje. Posao za ljude koji se ne plaše prljavog rada, znaju da rade pod pritiskom (i bukvalno i metaforički) i daju klijentu konkretno rešenje.",
    startujCat: "zgradarstvo", startujSlug: "vodoinstalater",
    daily: "Hitni pozivi — \"iz kupatila ide voda u podu\", \"ne curi iz česme\". Servisni izlasci. Postavljanje cevi u novogradnji, povezivanje sa kotlovima, bojlerima. Mokar i prljav posao.",
    education: "Srednja škola — vodoinstalater (3 godine) ili praksa.",
    growth: "Specijalizacija (gas instalacije, sanitarija, industrijske), sopstvena radnja, izvođač radova.",
    areas: { zgradarstvo: 1.0, metal_masine: 0.4 },
    traits: { savesnost: 7, istrajnost: 7, emotivna: 6, volja: 5 },
    salary: { avg: 90000, min: 60000, max: 165000 },
    salaryByCity: [{ city: "Beograd", v: 105000 }, { city: "Novi Sad", v: 95000 }, { city: "Niš", v: 75000 }],
    topEmployers: ["Lokalni servisi", "Beogradski vodovod", "Privatni izvođači", "JKP \"Vodovod\""],
    topCities: [{ city: "Beograd", share: 32 }, { city: "Novi Sad", share: 15 }, { city: "Niš", share: 11 }],
    lifestyle: ["Puno terenskog rada", "Fizički zahtevno", "Hitni pozivi 24/7", "Vikend rad", "Stabilan posao", "Mokar i prljav"],
    market: { adsTotal: 285, adsYoung: 85, competition: 5 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "stolar",
    name: "Stolar",
    short: "Pravi rad sa drvetom — od kuhinjskih elemenata do enterijera. Posao gde se vidi šta si napravio i koliko će trajati (dobar stolarski rad traje generacijama).",
    startujCat: "drvo-enterijer", startujSlug: "stolar",
    daily: "Mere u stanu klijenta, crtanje plana. Sečenje drveta, lepljenje, brušenje, lakiranje u radionici. Montaža na lokaciji — kuhinja, garderober, vrata. Razgovor sa klijentom oko detalja, izmene tokom rada.",
    education: "Srednja škola — stolar (3-4 godine). Specijalizacije: enterijer, restauratorski rad, brodogradnja.",
    growth: "Sopstvena radnja, dizajner enterijera, šef proizvodnje u fabrici nameštaja.",
    areas: { drvo_enterijer: 1.2, metal_masine: 0.3 },
    traits: { savesnost: 8, istrajnost: 7, emotivna: 6, volja: 6 },
    salary: { avg: 95000, min: 60000, max: 200000 },
    salaryByCity: [{ city: "Beograd", v: 110000 }, { city: "Novi Sad", v: 100000 }, { city: "Niš", v: 80000 }],
    topEmployers: ["Lokalne stolarije", "Simpo", "Forma Ideale", "Privatne radionice"],
    topCities: [{ city: "Beograd", share: 30 }, { city: "Novi Sad", share: 18 }, { city: "Niš", share: 12 }],
    lifestyle: ["Fizički zahtevno", "Standardno radno vreme", "Vidljiv rezultat rada", "Buka i prašina", "Stabilan posao"],
    market: { adsTotal: 195, adsYoung: 65, competition: 5 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "varilac",
    name: "Varilac (zavarivač)",
    short: "Sa elektrodom u ruci spojavaš metalne komade na milimetar precizno — od krovne konstrukcije do brodskih trupova. Visok rizik (UV, dim, struja) ali i visoka tražnja i plate u inostranstvu.",
    startujCat: "metal-masine", startujSlug: "varilac",
    daily: "U radionici ili na gradilištu — priprema mete, podešavanje aparata, varenje (TIG, MIG/MAG, REL). Maske, rukavice, koža na sebi cele smene. Provera kvaliteta zavarenog spoja, RTG ako treba.",
    education: "Srednja škola — varilac (3 godine) + sertifikacije (po EN/ISO standardima za različite tipove zavarivanja).",
    growth: "Specijalizacija (atestirani varilac, naftovod, brodogradnja, nuklearno). Plate u Nemačkoj/Norveškoj 3-5× veće.",
    areas: { metal_masine: 1.3, gradjevina: 0.4 },
    traits: { savesnost: 8, istrajnost: 7, emotivna: 6, volja: 5 },
    salary: { avg: 120000, min: 75000, max: 280000 },
    salaryByCity: [{ city: "Beograd", v: 130000 }, { city: "Novi Sad", v: 125000 }, { city: "Niš", v: 105000 }],
    topEmployers: ["MIN Niš", "Tigar", "NIS", "Brodogradilište Apatin", "Železnice Srbije", "Energoprojekt"],
    topCities: [{ city: "Beograd", share: 22 }, { city: "Novi Sad", share: 18 }, { city: "Niš", share: 15 }, { city: "Manji gradovi", share: 30 }],
    lifestyle: ["Fizički zahtevno", "Smenski rad", "Visoka tražnja inostranstvo", "UV i dim opasnost", "Stabilan posao"],
    market: { adsTotal: 285, adsYoung: 75, competition: 4 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "zidar",
    name: "Zidar",
    short: "Ručno gradiš zidove od cigle, blokova, kamena. Posao za fizički jake i precizne — viseći vrtni zid mora da bude prav, krivina nije opcija. Tražnja gigantska, posebno na sezonskim gradilištima.",
    startujCat: "gradjevina", startujSlug: "zidar",
    daily: "Rana smena na gradilištu, 6-7h dolazak. Mešanje maltera, slaganje cigli, malterisanje. Pauza za doručak, nastavak. Saradnja sa armiračem, betoneraom, krovopokrivačem. Završi smena 14-15h.",
    education: "Srednja škola — zidar (3 godine) ili praksa. Bez formalnog obrazovanja takođe moguće, ali primanja niža.",
    growth: "Predradnik, šef gradilišta, izvođač radova sa svojom firmom, specijalizacija (klasične fasade, kamen, stari objekti).",
    areas: { gradjevina: 1.3, zgradarstvo: 0.3 },
    traits: { istrajnost: 8, savesnost: 7, emotivna: 6, volja: 5 },
    salary: { avg: 85000, min: 60000, max: 165000 },
    salaryByCity: [{ city: "Beograd", v: 100000 }, { city: "Novi Sad", v: 95000 }, { city: "Niš", v: 75000 }],
    topEmployers: ["Privatni izvođači", "Energoprojekt", "GP Granit", "Strabag", "Mali izvođači"],
    topCities: [{ city: "Beograd", share: 35 }, { city: "Novi Sad", share: 18 }, { city: "Niš", share: 12 }, { city: "Manji gradovi", share: 25 }],
    lifestyle: ["Fizički veoma zahtevno", "Rana smena", "Sezonski rad", "Spoljašnji rad (sva godišnja doba)", "Visoka tražnja", "Često inostranstvo"],
    market: { adsTotal: 365, adsYoung: 95, competition: 4 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "kamiondzija",
    name: "Kamionski vozač",
    short: "Lokalna distribucija ili međunarodne ture — ti si spona između fabrike i kupca. Posao za samostalne ljude koji vole vožnju, podnose duge sate u kabini i naviknu se na noći u kamion-spavaonici.",
    startujCat: "saobracaj-logistika", startujSlug: "kamionski-vozac",
    daily: "Učitavanje robe ujutru, plan rute. Vožnja, papirologija na granicama, tahograf, pauze po zakonu. Istovar — često ti ne pomažu, sam si. Spavanje u kamionu na medjunarodnim turama, kući svaki vikend ili ređe.",
    education: "C ili CE kategorija vozačkog. CPC (Certificate of Professional Competence) za međunarodni transport.",
    growth: "Vlastiti kamion (mini-firma), dispečer, šef voznog parka, transport manager.",
    areas: { saobracaj_logistika: 1.2 },
    traits: { istrajnost: 8, savesnost: 7, emotivna: 7 },
    salary: { avg: 130000, min: 80000, max: 280000 },
    salaryByCity: [{ city: "Beograd", v: 140000 }, { city: "Novi Sad", v: 130000 }, { city: "Niš", v: 115000 }, { city: "Manji gradovi", v: 0 }],
    topEmployers: ["Milšped", "Schenker", "DHL Srbija", "Lagermax", "Kuehne+Nagel", "Privatni prevoznici"],
    topCities: [{ city: "Beograd", share: 30 }, { city: "Novi Sad", share: 22 }, { city: "Niš", share: 12 }, { city: "Manji gradovi", share: 25 }],
    lifestyle: ["Dugi sati za volanom", "Nedeljama van kuće (internacionalno)", "Visoka tražnja", "Samostalan rad", "Nepoznavanje porodice (international)", "Visoka tražnja inostranstvo"],
    market: { adsTotal: 685, adsYoung: 185, competition: 3 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "konobar",
    name: "Konobar",
    short: "Posao gde ti je svaki dan drugačiji, brz i pun ljudi. Tip plate dolazi često (vikendima, praznicima), bonusi takođe. Posao za ekstroverte koji ne stoje na mestu i vole hladnoću kuhinje + toplotu sale.",
    startujCat: "ugostiteljstvo", startujSlug: "konobar",
    daily: "Prepostavljanje stolova, čišćenje, postavljanje. Prijem gostiju, preporuke jela, narudžba. Trčanje između sale i kuhinje. Naplate. Posle smene — sortiranje peškira, čišćenje. Smene 8-12h.",
    education: "Srednja ugostiteljska škola (3-4 godine) ili praksa. Strani jezici (engleski/turski) povećavaju platu na primorju.",
    growth: "Šef sale, sommelier, restaurant manager, vlasnik svog lokala. Sezonski rad u inostranstvu (Italija, Grčka, Skandinavija).",
    areas: { ugostiteljstvo: 1.2 },
    traits: { kontakti: 8, emotivna: 7, istrajnost: 7, savesnost: 6 },
    salary: { avg: 80000, min: 50000, max: 200000 },
    salaryByCity: [{ city: "Beograd", v: 95000 }, { city: "Novi Sad", v: 85000 }, { city: "Niš", v: 70000 }, { city: "Primorje (sezona)", v: 180000 }],
    topEmployers: ["Privatni restorani", "Salt & Pepper Group", "Hyatt Regency", "Crowne Plaza", "Iguana Hospitality", "Mladost Hoteli"],
    topCities: [{ city: "Beograd", share: 35 }, { city: "Novi Sad", share: 18 }, { city: "Niš", share: 10 }, { city: "Primorje (sezona)", share: 15 }],
    lifestyle: ["Smenski rad", "Vikendi i praznici", "Fizički zahtevno", "Bakšiš", "Sezonski rad", "Stalno sa ljudima"],
    market: { adsTotal: 685, adsYoung: 285, competition: 4 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "recepcionar-hotel",
    name: "Recepcionar u hotelu",
    short: "Lice hotela — prvo i poslednje što gost vidi. Spajaš servis, jezike, i upravljanje stresnim situacijama (overbooking, žalba na buku, ključ koji ne radi u 2 ujutru).",
    startujCat: "ugostiteljstvo", startujSlug: "recepcionar-hotel",
    daily: "Check-in dolazaka, check-out odlazaka, telefonske rezervacije. Pomoć sa preporukama (gde u grad, gde naveče izaći). Mejlovi, papirologija. Smenski rad uključujući noćne smene u većim hotelima.",
    education: "Srednja ugostiteljska + jezici (engleski obavezan, drugi jezik veliki plus). Visoka turistička povećava potencijal.",
    growth: "Šef recepcije, F&B manager, hotel manager. Internacionalni lanci nude internu rotaciju u inostranstvo.",
    areas: { ugostiteljstvo: 1.0, kultura: 0.3 },
    traits: { kontakti: 8, savesnost: 7, emotivna: 7, volja: 6 },
    salary: { avg: 85000, min: 60000, max: 160000 },
    salaryByCity: [{ city: "Beograd", v: 95000 }, { city: "Novi Sad", v: 85000 }, { city: "Niš", v: 75000 }, { city: "Primorje (sezona)", v: 130000 }],
    topEmployers: ["Hyatt Regency", "Crowne Plaza", "Marriott", "Square Nine", "Hilton", "Privatni hoteli"],
    topCities: [{ city: "Beograd", share: 40 }, { city: "Novi Sad", share: 18 }, { city: "Niš", share: 8 }, { city: "Primorje", share: 15 }],
    lifestyle: ["Smenski rad", "Noćne smene", "Stalno sa ljudima", "Bilingualni rad", "Vikendi i praznici", "Stabilan posao"],
    market: { adsTotal: 245, adsYoung: 95, competition: 5 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "cuvar-sekuritas",
    name: "Čuvar / sekuritas",
    short: "Posao gde se često \"ništa ne dešava\" ali u trenutku kad se nešto desi, ti si jedina razlika između bezbednog i lošeg ishoda. Mnogo ulaza u industriju — ne treba puno škole, ali treba sertifikat.",
    startujCat: "usluge", startujSlug: "cuvar-sekuritas",
    daily: "Pregled video nadzora, obilazak objekta, ulaz/izlaz lica, kontrola identiteta. Smenski rad 12 sati. Nešto pisanja dnevnika smene. Ručak iz menze ili poneseno.",
    education: "Srednja škola + sertifikat za fizičko obezbeđenje (kursom).",
    growth: "Šef smene, supervizor regiona, manager u securitas firmi. Specijalizacija — banke, ambasade, VIP zaštita.",
    areas: { usluge: 1.0 },
    traits: { savesnost: 7, emotivna: 8, istrajnost: 7 },
    salary: { avg: 65000, min: 50000, max: 110000 },
    salaryByCity: [{ city: "Beograd", v: 75000 }, { city: "Novi Sad", v: 70000 }, { city: "Niš", v: 58000 }],
    topEmployers: ["Securitas Srbija", "G4S", "Progard", "Štit", "Privatne firme za obezbeđenje"],
    topCities: [{ city: "Beograd", share: 38 }, { city: "Novi Sad", share: 18 }, { city: "Niš", share: 12 }],
    lifestyle: ["Smenski rad", "12-časovne smene", "Noćne smene", "Statičan rad", "Stabilan posao", "Niža plata"],
    market: { adsTotal: 425, adsYoung: 145, competition: 3 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "fotograf",
    name: "Fotograf",
    short: "Specijalizacija definiše posao — venčanja, portreti, novinarska fotografija, e-commerce, ili kombinacija. Mnogo freelance-a, malo stalnog posla. Investicija u opremu je velika (10-20k EUR).",
    startujCat: "dizajn-umetnost", startujSlug: "fotograf",
    daily: "Snimanje na lokaciji (svadba, događaj, studio) ili sređivanje fotografija u Lightroom-u. Komunikacija sa klijentima oko brifa, dostavljanje galerije, ispravke. Marketing svog rada — Instagram, web sajt, networking.",
    education: "Samouki ili FPU (smer fotografija) / FLU. Najvažniji je portfolio.",
    growth: "Sopstveni studio, autor, urednik fotografije, predavač.",
    areas: { dizajn_umetnost: 1.1, kultura: 0.4 },
    traits: { kontakti: 6, volja: 7, savesnost: 7, emotivna: 6 },
    salary: { avg: 110000, min: 50000, max: 350000 },
    salaryByCity: [{ city: "Beograd", v: 130000 }, { city: "Novi Sad", v: 110000 }, { city: "Niš", v: 85000 }],
    topEmployers: ["Freelance", "Svadbeni studio", "Novinske agencije", "Marketing agencije", "E-commerce kompanije"],
    topCities: [{ city: "Beograd", share: 50 }, { city: "Novi Sad", share: 20 }, { city: "Niš", share: 10 }],
    lifestyle: ["Vikend rad (svadbe)", "Fleksibilno radno vreme", "Kreativna sloboda", "Varijabilan dohodak", "Visoka oprema-investicija"],
    market: { adsTotal: 145, adsYoung: 55, competition: 12 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "novinar",
    name: "Novinar",
    short: "Pišeš o onome što ljudi treba da znaju — od politike do kulture. Posao za radoznale, brzopiše, i one koji ne odustaju kada izvor neće da govori. Tržište je teško, plate skromne, ali uticaj postoji.",
    startujCat: "kultura", startujSlug: "novinar",
    daily: "Praćenje vesti, intervjui (telefonski, na licu mesta), pisanje teksta pre roka. Edit sa urednikom, dodatne provere izvora. Sastanak redakcije ujutru za plan dana. Sve češće — video, podcast, social media koji prati tekst.",
    education: "FPN (žurnalistika) ili filološki + iskustvo. Mnogi su samouki, ulaze kroz stažiranje.",
    growth: "Senior novinar, urednik rubrike, glavni urednik, dopisnik iz inostranstva, vlasnik medija.",
    areas: { kultura: 0.8, obrazovanje: 0.4 },
    traits: { kontakti: 7, volja: 8, istrajnost: 8, emotivna: 7 },
    salary: { avg: 80000, min: 50000, max: 165000 },
    salaryByCity: [{ city: "Beograd", v: 95000 }, { city: "Novi Sad", v: 80000 }, { city: "Niš", v: 65000 }],
    topEmployers: ["RTS", "N1", "Politika", "Nova S", "Insajder", "Danas", "Blic"],
    topCities: [{ city: "Beograd", share: 60 }, { city: "Novi Sad", share: 15 }, { city: "Niš", share: 8 }],
    lifestyle: ["Nepravilno radno vreme", "Stresni rokovi", "Vikend pozivi za breaking news", "Niža plata", "Visok društveni uticaj"],
    market: { adsTotal: 95, adsYoung: 25, competition: 14 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "prevodilac",
    name: "Prevodilac",
    short: "Pisani prevod (knjige, pravni dokumenti, marketing materijali) ili usmeni (konferencije, sastanci). Solitarni posao za detalj-orijentisane, sa flexibility-jem koju malo ko ima.",
    startujCat: "kultura", startujSlug: "prevodilac",
    daily: "Pisani: 6-8h dnevno za kompjuterom, prevod + provera + edit. Usmeni: priprema za sastanak, simultani/konsekutivni prevod, naporan po 2-3h. Klijenti svih veličina — od pojedinaca do kompanija.",
    education: "Filološki fakultet + sertifikacija za sudskog prevodioca (ako želiš da prevodiš ugovore, dokumente za institucije).",
    growth: "Sudski prevodilac (overa), specijalizacija (pravni, medicinski, tehnički prevod), sopstvena prevodilačka agencija.",
    areas: { kultura: 1.0, obrazovanje: 0.3 },
    traits: { savesnost: 9, istrajnost: 7, volja: 6, emotivna: 6 },
    salary: { avg: 95000, min: 50000, max: 280000 },
    salaryByCity: [{ city: "Beograd", v: 110000 }, { city: "Novi Sad", v: 95000 }, { city: "Niš", v: 75000 }],
    topEmployers: ["Freelance", "Prevodilačke agencije", "Sudovi (sudski prevodioci)", "Internacionalne organizacije", "EU projekti"],
    topCities: [{ city: "Beograd", share: 55 }, { city: "Novi Sad", share: 18 }, { city: "Niš", share: 10 }],
    lifestyle: ["Fleksibilno radno vreme", "Tihi rad", "Remote opcije", "Solitarni rad", "Varijabilan dohodak", "Mentalno zahtevno"],
    market: { adsTotal: 165, adsYoung: 45, competition: 9 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "gradjevinski-inzenjer",
    name: "Građevinski inženjer",
    short: "Misliš na mostove, zgrade, puteve, vijadukte u perspektivi od 50 do 100 godina. Posao gde je odgovornost ogromna (zgrada koja se sruši nije bug u kodu) ali i zadovoljstvo (vidiš svoje delo na mapi grada).",
    startujCat: "gradjevina", startujSlug: "gradjevinski-inzenjer",
    daily: "U kancelariji — proračun konstrukcije, čitanje propisa, AutoCAD/Revit modeli. Odlazak na gradilište — kontrola izvođenja, sastanak sa investitorom, izvođačem. Pisanje projekata, dozvola.",
    education: "Građevinski fakultet (Beograd, Niš, Novi Sad, Subotica), 5 godina + master. Licenca za projektovanje.",
    growth: "Senior inženjer, projektant sa licencom, šef projekta, sopstveni biro, inženjer nadzora.",
    areas: { gradjevina: 1.0, zgradarstvo: 0.4, planiranje_konstrukcija: 0.6 },
    traits: { savesnost: 8, volja: 7, istrajnost: 7, emotivna: 6 },
    salary: { avg: 165000, min: 100000, max: 350000 },
    salaryByCity: [{ city: "Beograd", v: 185000 }, { city: "Novi Sad", v: 165000 }, { city: "Niš", v: 140000 }],
    topEmployers: ["Energoprojekt", "GP Granit", "Strabag", "Mašinoprojekt", "CIP", "Privatni biroi"],
    topCities: [{ city: "Beograd", share: 50 }, { city: "Novi Sad", share: 20 }, { city: "Niš", share: 12 }],
    lifestyle: ["Kombinacija kancelarija/teren", "Standardno radno vreme", "Stresni rokovi", "Visoka odgovornost", "Visoka tražnja inostranstvo"],
    market: { adsTotal: 245, adsYoung: 65, competition: 7 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "arhitekta",
    name: "Arhitekta",
    short: "Pravi prostor gde ljudi žive, rade, sastaju se — kuće, zgrade, javne objekte. Spajaš dizajn, funkcionalnost, propisinog vatrobranog izlaza i klijentov budžet. Najbolji rad ostaje 100+ godina.",
    startujCat: "gradjevina", startujSlug: "arhitekta",
    daily: "Idejni projekti — od skice na papiru do 3D modela u Revit/ArchiCAD. Sastanak sa klijentom oko vizije i ograničenja. Komunikacija sa građevinskim inženjerom oko statike, instalacijama oko vode/struje. Praćenje izvođenja.",
    education: "Arhitektonski fakultet (Beograd, Novi Sad, Niš) — 5 godina + 2 godine prakse + licenca. Inženjerska komora Srbije.",
    growth: "Sopstveni biro, vodeći arhitekta, urbanista, ekspert za enterijer, predavač na fakultetu.",
    areas: { gradjevina: 0.8, dizajn_umetnost: 0.8, planiranje_konstrukcija: 0.8 },
    traits: { volja: 8, savesnost: 8, istrajnost: 7, emotivna: 6 },
    salary: { avg: 145000, min: 85000, max: 320000 },
    salaryByCity: [{ city: "Beograd", v: 170000 }, { city: "Novi Sad", v: 145000 }, { city: "Niš", v: 120000 }],
    topEmployers: ["Privatni biroi", "CIP", "Energoprojekt", "Mašinoprojekt", "Cube Studio"],
    topCities: [{ city: "Beograd", share: 60 }, { city: "Novi Sad", share: 20 }, { city: "Niš", share: 8 }],
    lifestyle: ["Kombinacija kancelarija/teren", "Često prekovremeno", "Kreativna sloboda", "Visoka odgovornost", "Stresni rokovi"],
    market: { adsTotal: 165, adsYoung: 45, competition: 11 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "elektroinzenjer",
    name: "Elektroinženjer",
    short: "Od elektroinstalacija velikih zgrada do projektovanja transformatorskih stanica i obnovljivih izvora. Posao za one koji vole struju kao sistem (ne kao jednu utičnicu).",
    startujCat: "elektrotehnika", startujSlug: "elektroinzenjer",
    daily: "Projektovanje — proračun napajanja, izbor opreme, crtanje u AutoCAD-u. Posete gradilištu — nadzor postavljanja, atestiranje. Pisanje tehničke dokumentacije, prijava na tendere.",
    education: "ETF (Beograd), FTN (Novi Sad), Elektronski (Niš) — 5 godina + master. Licenca Inženjerske komore Srbije.",
    growth: "Senior projektant, vodeći inženjer, nadzorni organ, biro za solarne sisteme, ekspert za smart grid.",
    areas: { elektrotehnika: 1.2, planiranje_konstrukcija: 0.5 },
    traits: { savesnost: 8, volja: 7, istrajnost: 7 },
    salary: { avg: 165000, min: 100000, max: 350000 },
    salaryByCity: [{ city: "Beograd", v: 180000 }, { city: "Novi Sad", v: 165000 }, { city: "Niš", v: 145000 }],
    topEmployers: ["EPS", "Energoprojekt", "Schneider Electric", "Siemens", "ABB", "Mašinoprojekt"],
    topCities: [{ city: "Beograd", share: 45 }, { city: "Novi Sad", share: 20 }, { city: "Niš", share: 15 }],
    lifestyle: ["Kombinacija kancelarija/teren", "Standardno radno vreme", "Stabilan posao", "Visoka odgovornost", "Stalno učenje"],
    market: { adsTotal: 215, adsYoung: 55, competition: 7 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "policajac",
    name: "Policajac",
    short: "Posao sa uniformom, oružjem i mnogo papirologije. Posao za ljude koji imaju jak osećaj za pravdu, podnose stres, fizičku spremnost i moralni izazov (svaki dan moraš odlučiti šta je ispravno).",
    startujCat: "usluge", startujSlug: "policajac",
    daily: "Patrole, intervencije po pozivu, uviđaji saobraćajnih nezgoda. Pisanje zapisnika, ispitivanje svedoka. Smene 12 sati, vikendi i praznici. Ponekad razgovor sa nasilnim, ponekad pomoć starijima koji su izgubili put.",
    education: "Centar za osnovnu policijsku obuku (1 godina) ili Kriminalističko-policijska akademija (4 godine, oficir).",
    growth: "Komandir, načelnik PS, viši čin (inspektor, glavni inspektor, šef sektora). Specijalizacija — saobraćajna, kriminalistička, sajber, granična.",
    areas: { usluge: 1.0 },
    traits: { savesnost: 8, emotivna: 8, istrajnost: 8, kontakti: 6 },
    salary: { avg: 95000, min: 75000, max: 165000 },
    salaryByCity: [{ city: "Beograd", v: 105000 }, { city: "Novi Sad", v: 95000 }, { city: "Niš", v: 85000 }],
    topEmployers: ["MUP Srbije"],
    topCities: [{ city: "Beograd", share: 25 }, { city: "Novi Sad", share: 15 }, { city: "Niš", share: 12 }, { city: "Ostali gradovi", share: 40 }],
    lifestyle: ["Smenski rad", "12-časovne smene", "Vikendi i praznici", "Emocionalno zahtevno", "Stabilan posao", "Penzija sa 50+"],
    market: { adsTotal: 145, adsYoung: 65, competition: 5 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "vatrogasac",
    name: "Vatrogasac",
    short: "Posao gde \"biti spreman\" znači biti spreman 24/7 — fizički, psihički, taktički. Kad se pojavi poziv, nije važno koliko vremena imaš da reaguješ — moraš odmah.",
    startujCat: "usluge", startujSlug: "vatrogasac",
    daily: "Smena 24/48 (24h na poslu, 48h slobodno). U toku smene: vežbe, održavanje opreme, edukacija, sport. Pa pozivi — može da bude požar, automobilska nezgoda sa oslobađanjem putnika, mačka na drvetu, hitna medicinska pomoć.",
    education: "Centar za obuku Sektora za vanredne situacije, MUP (osnovni kurs). Profesionalna obuka traje 8 meseci.",
    growth: "Komandir desetine, čete, šef vatrogasne brigade, viši čin u Sektoru za vanredne situacije.",
    areas: { usluge: 1.0 },
    traits: { emotivna: 8, istrajnost: 9, savesnost: 7, timski: 8 },
    salary: { avg: 85000, min: 70000, max: 140000 },
    salaryByCity: [{ city: "Beograd", v: 95000 }, { city: "Novi Sad", v: 85000 }, { city: "Niš", v: 80000 }],
    topEmployers: ["MUP Srbije — SVS", "Privatne vatrogasne službe (rafinerije, industrija)"],
    topCities: [{ city: "Beograd", share: 20 }, { city: "Novi Sad", share: 12 }, { city: "Niš", share: 10 }, { city: "Ostali gradovi", share: 45 }],
    lifestyle: ["Smenski rad 24/48", "Vikendi i praznici", "Fizički zahtevno", "Životno opasno", "Stabilan posao", "Penzija sa 50+"],
    market: { adsTotal: 85, adsYoung: 35, competition: 6 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "magacioner",
    name: "Magacioner",
    short: "Prijemi, smeštaj, izdavanje robe — od malih e-commerce magacina do gigantskih centara distribucije. Posao gde sistem (WMS — skeniranje barkoda) i fizički rad idu zajedno.",
    startujCat: "saobracaj-logistika", startujSlug: "magacioner",
    daily: "Smena u 6h ujutru. Prijem kamiona, raspoređivanje robe na police po WMS-u. Sakupljanje (pikiranje) narudžbi za dostavu. Inventar — popis svake nedelje. Fizički težak posao, mnogo hodanja (20-25 km dnevno).",
    education: "Srednja škola dovoljna. Sertifikat za viljuškar (4-7 dana) povećava platu 20%.",
    growth: "Vođa smene, šef magacina, logističar, koordinator skladišta.",
    areas: { saobracaj_logistika: 1.0 },
    traits: { savesnost: 7, istrajnost: 7, timski: 6 },
    salary: { avg: 75000, min: 55000, max: 130000 },
    salaryByCity: [{ city: "Beograd", v: 85000 }, { city: "Novi Sad", v: 80000 }, { city: "Niš", v: 65000 }],
    topEmployers: ["Delhaize Srbija", "Mercator-S", "DHL Srbija", "Milšped", "Lidl", "IDEA"],
    topCities: [{ city: "Beograd", share: 40 }, { city: "Novi Sad", share: 22 }, { city: "Niš", share: 12 }],
    lifestyle: ["Smenski rad", "Fizički zahtevno", "Standardno radno vreme", "Stabilan posao", "Mnogo hodanja"],
    market: { adsTotal: 585, adsYoung: 195, competition: 3 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "vozac-isporuke",
    name: "Vozač isporuke",
    short: "Last-mile dostava — najbliže do krajnjeg kupca. Posao u rastu zbog e-commerce buma. Mnogo vožnje u gradu, fizički prenos paketa, kontakt sa kupcima na vratima.",
    startujCat: "saobracaj-logistika", startujSlug: "vozac-isporuke",
    daily: "Učitavanje paketa u kombi ujutru, optimizacija rute u aplikaciji. Vožnja, predaja, potpis. Često 80-120 stanica dnevno. Stresno tokom Black Friday, prazničnih sezona — ali bonusi takođe.",
    education: "B kategorija (auto), bez specifične škole. Sertifikat za vozača C kategorije za veće kombije.",
    growth: "Dispečer, vođa tima, manager logistike u poslednjoj milji, sopstvena dostavna firma.",
    areas: { saobracaj_logistika: 1.0 },
    traits: { istrajnost: 8, savesnost: 7, emotivna: 6, kontakti: 5 },
    salary: { avg: 85000, min: 60000, max: 145000 },
    salaryByCity: [{ city: "Beograd", v: 95000 }, { city: "Novi Sad", v: 85000 }, { city: "Niš", v: 75000 }],
    topEmployers: ["Pošta Srbije", "DHL Srbija", "D Express", "AKS", "Bex", "GLS"],
    topCities: [{ city: "Beograd", share: 45 }, { city: "Novi Sad", share: 20 }, { city: "Niš", share: 12 }],
    lifestyle: ["Standardno radno vreme", "Fizički zahtevno", "Sezonski peak (decembar)", "Stabilan posao", "Mnogo vožnje u gradu"],
    market: { adsTotal: 425, adsYoung: 145, competition: 4 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  },
  {
    id: "administrativni-radnik",
    name: "Administrativni radnik",
    short: "Strukturisan posao iza kulisa — papirologija, evidencije, ugovori, organizacija. Posao za ljude koji vole red, predvidljivost i nemaju potrebu da budu \"u centru pažnje\".",
    startujCat: "ekonomija-administracija", startujSlug: "administrativni-radnik",
    daily: "E-mail kutija, telefonski pozivi. Pisanje zvaničnih dopisa, evidencija u sistemima. Priprema sastanaka — pozivnice, materijal, zapisnik. Arhiviranje, skeniranje dokumentacije.",
    education: "Srednja ekonomska, gimnazija ili bilo koji fakultet. Excel i Word skill obavezni, ECDL korisno.",
    growth: "Office manager, executive assistant CEO-u, šef administracije, HR ili finansijski referent.",
    areas: { ekonomija_administracija: 1.0 },
    traits: { savesnost: 8, kontakti: 5, volja: 5, timski: 6 },
    salary: { avg: 80000, min: 60000, max: 145000 },
    salaryByCity: [{ city: "Beograd", v: 90000 }, { city: "Novi Sad", v: 85000 }, { city: "Niš", v: 72000 }],
    topEmployers: ["Sve veće kompanije", "Telekom Srbija", "NIS", "Banca Intesa", "Delhaize Srbija", "Javne institucije"],
    topCities: [{ city: "Beograd", share: 45 }, { city: "Novi Sad", share: 18 }, { city: "Niš", share: 10 }],
    lifestyle: ["Standardno radno vreme", "Manje fizičkog rada", "Tihi rad", "Stabilan posao", "Predvidljiv ritam"],
    market: { adsTotal: 685, adsYoung: 285, competition: 5 },
    mapStages: { now: [], explore: [], learn: [], first: [], grow: [] },
  }
];

// ================================================================
// === Infostud integration URLs ===================================
// ================================================================

function startujCareerUrl(c) {
  return 'https://startuj.infostud.com/zanimanja/' + c.startujCat + '/' + c.startujSlug;
}
function poslovi_searchUrl(c) {
  return 'https://poslovi.infostud.com/poslovi-pretraga?keyword=' + encodeURIComponent(c.name);
}
function startuj_firstJobUrl(c) {
  return 'https://startuj.infostud.com/prvi-posao?keyword=' + encodeURIComponent(c.name);
}
function poslovi_salaryUrl(c) {
  return 'https://poslovi.infostud.com/plate/pozicije';
}
function startuj_descriptionsUrl() {
  return 'https://startuj.infostud.com/opisi-zanimanja/detaljni-opisi-poslova';
}

// ================================================================
// === HELPERS: scoring =============================================
// ================================================================

function rawToStanine(raw) {
  const normalized = (raw - 3) / 15;
  const s = Math.round(normalized * 8 + 1);
  return Math.max(1, Math.min(9, s));
}

function computePersonality(answers) {
  const sums = {};
  IDENTYFI_QUESTIONS.forEach((q, i) => {
    const v = answers[i];
    if (v === undefined) return;
    sums[q.d] = (sums[q.d] || 0) + v;
  });
  const result = {};
  DIMENSIONS.forEach(d => { result[d.id] = rawToStanine(sums[d.id] || 9); });
  return result;
}

function computeInterests(answers) {
  const result = {};
  INTEREST_AREAS.forEach((a, i) => { result[a.id] = answers[i] !== undefined ? answers[i] : 0; });
  return result;
}

function matchCareer(career, personality, interests) {
  let iScore = 0, iWeight = 0;
  Object.entries(career.areas).forEach(([k, w]) => {
    iScore += (interests[k] || 0) * w;
    iWeight += w;
  });
  iScore = iWeight > 0 ? iScore / iWeight : 0;

  let pDelta = 0, pCount = 0;
  Object.entries(career.traits).forEach(([k, ideal]) => {
    pDelta += Math.abs((personality[k] || 5) - ideal);
    pCount += 1;
  });
  const pScore = Math.max(0, 100 - (pCount > 0 ? pDelta / pCount : 4) * 14);

  return {
    overall: Math.round(iScore * 0.55 + pScore * 0.45),
    interest: Math.round(iScore),
    personality: Math.round(pScore),
  };
}

function rankCareers(personality, interests) {
  return CAREERS
    .map(c => ({ ...c, match: matchCareer(c, personality, interests) }))
    .sort((a, b) => b.match.overall - a.match.overall);
}

function topInterests(interests, n = 5) {
  return INTEREST_AREAS
    .map(a => ({ ...a, score: interests[a.id] || 0 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n);
}

function stanineLevel(s) {
  if (s <= 3) return { label: 'nizak', tone: 'low' };
  if (s <= 6) return { label: 'prosečan', tone: 'mid' };
  return { label: 'visok', tone: 'high' };
}

function formatRSD(n) {
  if (n >= 1000) return (n / 1000).toFixed(0) + 'k';
  return n.toString();
}

function formatSalaryRange(s) {
  return formatRSD(s.min) + '–' + formatRSD(s.max) + ' RSD';
}

function generateNarrative(p) {
  const bits = [];
  if (p.kontakti >= 7) bits.push('topla si i otvorena, lako prilaziš novim ljudima');
  else if (p.kontakti <= 3) bits.push('rezervisana si i pažljiva u prilazu — biraš sa kim ćeš deliti vreme');
  else bits.push('umereno si otvorena ka ljudima — komotnija kad je razgovor smislen');

  if (p.volja >= 7) bits.push('voliš da učiš nove stvari iz čiste radoznalosti');
  else if (p.volja <= 3) bits.push('radije učiš ono što ti odmah treba');
  else bits.push('učiš kad vidiš svrhu');

  if (p.emotivna <= 3) bits.push('osetljiva si i duboko proživljavaš stres i kritiku');
  else if (p.emotivna >= 7) bits.push('odlično se nosiš sa pritiskom');

  if (p.istrajnost >= 7) bits.push('imaš dugačak dah — istrajavaš i posle prepreka');
  else if (p.istrajnost <= 3) bits.push('fleksibilna si — radije menjaš pravac nego što gubiš vreme');

  if (p.timski >= 7) bits.push('najbolja si kada radiš sa drugima');
  else if (p.timski <= 3) bits.push('najefikasnija si kada radiš sama');

  if (p.savesnost >= 7) bits.push('precizna si i pedantna');
  else if (p.savesnost <= 3) bits.push('pragmatična si — bitnije ti je da je urađeno nego da je savršeno');

  return bits.slice(0, 4).join(', ') + '.';
}

function counselorFlags(p) {
  const flags = [];
  if (p.emotivna <= 3) flags.push({
    kind: 'support', title: 'Niža emotivna snaga',
    detail: 'Razgovarati o strategijama za nošenje sa kritikom i stresom. Razmotriti pozicije sa manje pritiska u prvim godinama.',
  });
  if (p.istrajnost <= 3) flags.push({
    kind: 'attention', title: 'Niža istrajnost',
    detail: 'Naglasiti važnost dovršavanja započetog. Bolje pristaje raznovrstan rad sa kraćim projektima.',
  });
  if (p.savesnost <= 3) flags.push({
    kind: 'attention', title: 'Niža savesnost',
    detail: 'Razgovor o tehnikama planiranja. Uloge sa puno detaljnog rada verovatno neće biti komforne.',
  });
  if (p.kontakti >= 8 && p.timski <= 4) flags.push({
    kind: 'attention', title: 'Visoki kontakti, niska spremnost za timski rad',
    detail: 'Voli ljude, ali ne timsku strukturu. Bolji su za uloge sa puno interakcije ali samostalnim izvršavanjem.',
  });
  if (p.kontakti <= 3 && p.timski <= 3) flags.push({
    kind: 'note', title: 'Niska društvenost i timski rad',
    detail: 'Bolje se snalazi u samostalnom radu. Tehnička i analitička zanimanja sa minimalnom interakcijom.',
  });
  if (p.volja >= 7 && p.istrajnost >= 7) flags.push({
    kind: 'strength', title: 'Snažna kombinacija: učenje + istrajnost',
    detail: 'Odličan kandidat za studije, naučni rad, ili duge majstorske specijalizacije.',
  });
  return flags;
}

// ================================================================
// === DATA: Career archetypes =====================================
// ================================================================

const ARCHETYPES = [
  {
    id: 'graditelj',
    name: 'Graditelj',
    subtitle: 'Praktičan/a, sistematičan/a, voli konkretne rezultate.',
    description: 'Najbolje radiš sa rukama, alatima i mašinama. Voliš kad vidiš šta si napravio/la na kraju dana. Strpljiv/a si u učenju zanata, ne treba ti puno priče da bi krenuo/la.',
    traits: { savesnost: 1.3, istrajnost: 1.0, volja: 0.4 },
    areas: { metal: 1.5, vozila: 1.3, gradjevina: 1.2, drvo: 1.2, gradj_tehnika: 1.0, planiranje: 0.5, elektro: 0.6 },
    color: '#15803D', soft: '#E0F2E3', icon: 'building',
  },
  {
    id: 'pomagac',
    name: 'Pomagač',
    subtitle: 'Topao/topla, brižan/brižna, ceniš odnose i ljude.',
    description: 'Osećaš se ispunjeno kad nekome pomogneš. Pamtiš tuđe priče. Ljudi ti se otvaraju jer si umiren/a. Karijere u kojima ne radiš sa ljudima bi te brzo zamorile.',
    traits: { kontakti: 1.2, timski: 1.0, savesnost: 0.5, emotivna: 0.4 },
    areas: { zdravlje: 1.5, obrazovanje: 1.4, kultura: 0.5, ugostiteljstvo: 0.6, sport: 0.3 },
    color: '#E5532A', soft: '#FBE9DF', icon: 'user',
  },
  {
    id: 'istrazivac',
    name: 'Istraživač',
    subtitle: 'Radoznao/la, voliš da razumeš kako stvari funkcionišu.',
    description: 'Pitanja te ne plaše — naprotiv, traže ih. Kompleksni problemi ti služe kao gorivo, ne kao prepreka. Komotnije ti je sa idejama nego sa pričom o vremenu.',
    traits: { volja: 1.4, istrajnost: 1.0, savesnost: 0.7 },
    areas: { informatika: 1.4, hemija: 1.3, planiranje: 1.0, elektro: 0.8, priroda: 0.6, ekonomija: 0.4 },
    color: '#1E3A8A', soft: '#DEE5F4', icon: 'spark',
  },
  {
    id: 'tvorac',
    name: 'Tvorac',
    subtitle: 'Vizuelan/a, kreativan/a, voliš da praviš nove stvari.',
    description: 'Vidiš kako stvari izgledaju pre nego što ih napraviš. Imaš osećaj za detalj koji drugi propuste. Voliš slobodu — strukturom te ne možeš zadržati, ali rok jeste pravo gorivo.',
    traits: { volja: 1.3, kontakti: 0.6, savesnost: 0.5 },
    areas: { dizajn: 1.5, kultura: 1.2, stampa: 0.8, tekstil: 0.8, informatika: 0.4 },
    color: '#7C3AED', soft: '#EBE2FB', icon: 'sparkles',
  },
  {
    id: 'strateg',
    name: 'Strateg',
    subtitle: 'Sistematičan/a, organizovan/a, gledaš širu sliku.',
    description: 'Voliš kad sve ima logiku i kad brojevi imaju smisla. Planiraš unapred. Trenutak gde drugi paniče, ti vidiš kao deo procesa koji je već razrešen.',
    traits: { savesnost: 1.3, istrajnost: 1.1, emotivna: 0.7, volja: 0.5 },
    areas: { ekonomija: 1.4, logistika: 1.2, planiranje: 1.0, prodaja: 0.5, informatika: 0.4 },
    color: '#0E7490', soft: '#D9EBEF', icon: 'chart',
  },
  {
    id: 'veza',
    name: 'Veza',
    subtitle: 'Društven/a, dinamičan/a, voliš interakciju i pokret.',
    description: 'Energiju crpiš iz drugih ljudi. Ne sediš dugo na jednom mestu. Pamtiš lica, imena i šta je ko rekao. Najbolji si u poslovima gde svaki dan nije isti.',
    traits: { kontakti: 1.5, timski: 0.7, emotivna: 0.8, istrajnost: 0.5 },
    areas: { prodaja: 1.4, ugostiteljstvo: 1.2, kultura: 0.8, sport: 0.6, logistika: 0.4 },
    color: '#B58513', soft: '#FBF0D6', icon: 'trend',
  },
];

function computeArchetype(personality, interests) {
  let best = ARCHETYPES[0];
  let bestScore = -Infinity;
  ARCHETYPES.forEach(a => {
    let traitScore = 0, traitW = 0;
    Object.entries(a.traits).forEach(([k, w]) => {
      traitScore += (personality[k] || 5) * w;
      traitW += w;
    });
    let interestScore = 0, interestW = 0;
    Object.entries(a.areas).forEach(([k, w]) => {
      interestScore += (interests[k] || 0) * w;
      interestW += w;
    });
    const tNorm = traitW > 0 ? (traitScore / traitW - 1) / 8 * 100 : 50;
    const iNorm = interestW > 0 ? interestScore / interestW : 0;
    const combined = tNorm * 0.35 + iNorm * 0.65;
    if (combined > bestScore) { bestScore = combined; best = a; }
  });
  return best;
}

// ================================================================
// === HELPERS: similarity + explainability ========================
// ================================================================

function similarCareers(career, n = 3) {
  const others = CAREERS.filter(c => c.id !== career.id);
  const scored = others.map(o => {
    let dot = 0, magA = 0, magB = 0;
    const keys = new Set([...Object.keys(career.areas), ...Object.keys(o.areas)]);
    keys.forEach(k => {
      const a = career.areas[k] || 0;
      const b = o.areas[k] || 0;
      dot += a * b;
      magA += a * a;
      magB += b * b;
    });
    const sim = (magA && magB) ? dot / (Math.sqrt(magA) * Math.sqrt(magB)) : 0;
    return { ...o, sim };
  });
  return scored.sort((a, b) => b.sim - a.sim).slice(0, n);
}

function explainMatch(career, personality, interests) {
  // WHY — top matching interest + top matching trait
  const matchingAreas = Object.entries(career.areas)
    .map(([k, w]) => ({ k, w, score: (interests[k] || 0) }))
    .filter(x => x.score >= 60)
    .sort((a, b) => b.score * b.w - a.score * a.w);

  const strongTraits = Object.entries(career.traits)
    .map(([k, ideal]) => ({ k, ideal, delta: (personality[k] || 5) - ideal }))
    .filter(x => x.delta >= -1 && x.ideal >= 6)
    .sort((a, b) => b.ideal - a.ideal);

  let why;
  if (matchingAreas.length > 0) {
    const area = INTEREST_AREAS.find(a => a.id === matchingAreas[0].k);
    if (strongTraits.length > 0) {
      const dim = DIMENSIONS.find(d => d.id === strongTraits[0].k);
      why = 'Interesovanje za „' + area.label.toLowerCase() + '" + jaka ' + dim.label.toLowerCase() + ' — oboje se ovde dobro uklapaju.';
    } else {
      why = 'Imaš jako interesovanje za „' + area.label.toLowerCase() + '", a ovo zanimanje je tačno u toj oblasti.';
    }
  } else if (strongTraits.length > 0) {
    const dim = DIMENSIONS.find(d => d.id === strongTraits[0].k);
    why = 'Tvoja ' + dim.label.toLowerCase() + ' se uklapa sa načinom rada u ovom zanimanju.';
  } else {
    why = 'Profil ti se umereno uklapa sa ovom karijerom — vredi je istražiti.';
  }

  // CHALLENGE — weakest trait + lifestyle red flag
  const weakTraits = Object.entries(career.traits)
    .map(([k, ideal]) => ({ k, ideal, delta: ideal - (personality[k] || 5) }))
    .filter(x => x.delta >= 2)
    .sort((a, b) => b.delta - a.delta);

  let challenge;
  if (weakTraits.length > 0) {
    const dim = DIMENSIONS.find(d => d.id === weakTraits[0].k);
    challenge = 'Ovo zanimanje često traži višu ' + dim.label.toLowerCase() + ', a ti si trenutno na nižem nivou — vredi razviti.';
  } else if (career.lifestyle.some(l => l.toLowerCase().includes('smen') || l.toLowerCase().includes('noćn'))) {
    challenge = 'Posao često uključuje smenski ili noćni rad — proveri da li ti to odgovara.';
  } else if (career.lifestyle.some(l => l.toLowerCase().includes('fizič'))) {
    challenge = 'Posao može biti fizički zahtevan tokom dužeg vremena.';
  } else if (career.lifestyle.some(l => l.toLowerCase().includes('vikend'))) {
    challenge = 'Vikend rad je čest u ovoj profesiji.';
  } else if (career.market.competition >= 8) {
    challenge = 'Konkurencija je značajna (' + career.market.competition + ' kandidata po oglasu) — portfolio i mreža kontakata su važni.';
  } else {
    challenge = 'Nema posebnih signala za pažnju — što ne znači da je sve lako.';
  }

  // NEXT — concrete first step
  const next = career.mapStages.now && career.mapStages.now[0] ? career.mapStages.now[0] : 'Pročitaj pun opis zanimanja na Startuj.';

  return { why, challenge, next };
}

// ================================================================
// === Icon helper =================================================
// ================================================================

function Icon({ name, size = 16, className = '' }) {
  const paths = {
    arrow: 'M5 12h14M13 6l6 6-6 6',
    arrowLeft: 'M19 12H5M11 18l-6-6 6-6',
    chevronDown: 'M6 9l6 6 6-6',
    chevronRight: 'M9 18l6-6-6-6',
    check: 'M5 12l5 5 9-9',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    x: 'M18 6L6 18M6 6l12 12',
    external: 'M14 3h7v7M10 14L21 3M19 14v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6',
    upload: 'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12',
    download: 'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3',
    refresh: 'M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8M3 3v5h5',
    print: 'M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v8H6z',
    user: 'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M16 7a4 4 0 11-8 0 4 4 0 018 0z',
    sparkles: 'M12 3l1.9 4.7L19 9l-4.5 2.4L13 16l-1-4.5-4.5-2.4 4.6-2zM6 16l1 2.4 2 .6-2 1-.7 2.5L5.4 20 3 19l2.6-1L6 16z',
    compass: 'M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10zM16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z',
    pin: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0zM12 13a3 3 0 100-6 3 3 0 000 6z',
    dot: 'M12 13a1 1 0 100-2 1 1 0 000 2z',
    chart: 'M3 3v18h18M7 14l4-4 4 4 6-6',
    book: 'M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2zM22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z',
    trend: 'M22 7l-8.5 8.5-5-5L2 17M16 7h6v6',
    clock: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 6v6l4 2',
    coin: 'M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10zM12 6v12M15 9.5a2.5 2.5 0 00-5 0c0 1 .5 2 2.5 2s2.5 1 2.5 2a2.5 2.5 0 01-5 0',
    building: 'M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9v.01M9 13v.01M9 17v.01',
    spark: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z',
  };
  const d = paths[name] || paths.dot;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={d} />
    </svg>
  );
}

// ================================================================
// === SCREEN: Landing ==============================================
// ================================================================

function Landing({ onStart, onUpload, onDemo, savedState, onResume, onClearSaved }) {
  return (
    <div className="max-w-6xl mx-auto px-6 md:px-12 pt-12 md:pt-20 pb-20 animate-in">
      <div className="flex items-center gap-2 mb-12">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{background: 'var(--ink)', color: 'var(--surface)'}}>
          <Icon name="spark" size={16} />
        </div>
        <div className="font-medium text-[15px]">Moj put</div>
        <span className="pill pill-mute ml-2 text-xs">demo · v2</span>
      </div>

      {savedState && (
        <div className="surface p-5 mb-10 flex items-center justify-between gap-4 flex-wrap" style={{
          background: 'var(--accent-soft)', borderColor: 'var(--accent)',
        }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{background: 'var(--accent)', color: 'white'}}>
              <Icon name="refresh" size={18} />
            </div>
            <div>
              <div className="font-medium text-sm">Imaš sačuvan profil.</div>
              <div className="text-xs text-ink-2">Možeš da nastaviš tamo gde si stao/la — bez ponovnog popunjavanja testova.</div>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={onResume} className="btn btn-accent">
              <Icon name="arrow" size={14} /> Nastavi
            </button>
            <button onClick={onClearSaved} className="btn btn-ghost text-xs">
              Obriši
            </button>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-[1fr,auto] gap-12 items-end mb-16">
        <div>
          <h1 className="text-5xl md:text-7xl leading-[1.02] mb-6 font-medium" style={{letterSpacing: '-0.04em'}}>
            Spojimo <span className="font-display italic font-normal" style={{color: 'var(--accent)'}}>ko si</span> sa <span className="font-display italic font-normal" style={{color: 'var(--highlight)'}}>onim što voliš</span> — i napravimo ti mapu.
          </h1>
          <p className="text-lg md:text-xl text-ink-2 leading-relaxed max-w-2xl">
            Tri pravca koja ti pristaju, sa platama, firmama koje zapošljavaju, gradovima i konkretnim koracima. Bazirano na IdentyFi i WayFi testovima.
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-16">
        <button onClick={onStart} className="surface hover-lift p-8 text-left" style={{cursor: 'pointer'}}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-6" style={{background: 'var(--accent)', color: 'white'}}>
            <Icon name="sparkles" size={18} />
          </div>
          <div className="label mb-2">01 · preporučeno</div>
          <h3 className="text-xl font-medium mb-2">Popuni oba testa</h3>
          <p className="text-sm text-ink-2 leading-relaxed mb-6">18 pitanja o tebi + 22 oblasti rada. Oko 8 minuta.</p>
          <div className="btn btn-primary">
            Krenimo <Icon name="arrow" size={14} />
          </div>
        </button>

        <button onClick={onUpload} className="surface hover-lift p-8 text-left" style={{cursor: 'pointer'}}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-6" style={{background: 'var(--surface-2)', color: 'var(--ink)'}}>
            <Icon name="upload" size={18} />
          </div>
          <div className="label mb-2">02 · imaš izveštaje</div>
          <h3 className="text-xl font-medium mb-2">Dodaj rezultate</h3>
          <p className="text-sm text-ink-2 leading-relaxed mb-6">Već si radio/la IdentyFi i WayFi? Unesi vrednosti iz PDF-a.</p>
          <div className="btn btn-secondary">
            Unesi rezultate <Icon name="arrow" size={14} />
          </div>
        </button>

        <button onClick={onDemo} className="surface hover-lift p-8 text-left" style={{cursor: 'pointer'}}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-6" style={{background: 'var(--highlight-soft)', color: 'var(--highlight)'}}>
            <Icon name="compass" size={18} />
          </div>
          <div className="label mb-2">03 · demo</div>
          <h3 className="text-xl font-medium mb-2">Pogledaj primer</h3>
          <p className="text-sm text-ink-2 leading-relaxed mb-6">Vidi kako mapa izgleda za primer iz priručnika („Ana T.").</p>
          <div className="btn btn-secondary">
            Otvori demo <Icon name="arrow" size={14} />
          </div>
        </button>
      </div>

      <div className="pt-12 border-t border-line grid md:grid-cols-4 gap-8">
        <div>
          <div className="text-3xl font-display italic mb-2">15</div>
          <div className="label mb-1">zanimanja u bazi</div>
          <div className="text-xs text-ink-3">Sa platama, firmama, gradovima i lifestyle podacima</div>
        </div>
        <div>
          <div className="text-3xl font-display italic mb-2">6</div>
          <div className="label mb-1">dimenzija ličnosti</div>
          <div className="text-xs text-ink-3">Iz IdentyFi: savesnost, volja, emotivna snaga, kontakti, tim, istrajnost</div>
        </div>
        <div>
          <div className="text-3xl font-display italic mb-2">22</div>
          <div className="label mb-1">oblasti rada</div>
          <div className="text-xs text-ink-3">Iz WayFi (RIASEC): od mašina do kulture</div>
        </div>
        <div>
          <div className="text-3xl font-display italic mb-2">2</div>
          <div className="label mb-1">perspektive</div>
          <div className="text-xs text-ink-3">Za korisnika i za savetnika / roditelja</div>
        </div>
      </div>
    </div>
  );
}

// ================================================================
// === SCREEN: Tests (IdentyFi + WayFi) ===========================
// ================================================================

function ProgressBar({ value, max }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div className="mb-10">
      <div className="flex items-end justify-between mb-2">
        <span className="label">napredak</span>
        <span className="text-xs font-mono text-ink-2 nums">{value} / {max}</span>
      </div>
      <div className="h-[3px] w-full" style={{background: 'var(--border)'}}>
        <div className="h-full transition-all duration-300" style={{background: 'var(--ink)', width: pct + '%'}} />
      </div>
    </div>
  );
}

const QPP = 6;

function IdentyFiTest({ onComplete, onBack }) {
  const [answers, setAnswers] = useState({});
  const [page, setPage] = useState(0);
  const totalPages = Math.ceil(IDENTYFI_QUESTIONS.length / QPP);
  const startIdx = page * QPP;
  const pageQuestions = IDENTYFI_QUESTIONS.slice(startIdx, startIdx + QPP);
  const pageComplete = pageQuestions.every((_, i) => answers[startIdx + i] !== undefined);
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="max-w-3xl mx-auto px-6 md:px-12 pt-8 pb-24 animate-in" key={page}>
      <button onClick={onBack} className="btn btn-ghost mb-8 -ml-3">
        <Icon name="arrowLeft" size={14} /> Nazad na početak
      </button>

      <div className="label mb-3">Korak 1 od 2 · ko si ti?</div>
      <h2 className="text-3xl md:text-4xl font-medium mb-2" style={{letterSpacing: '-0.025em'}}>Reci koliko ti pristaje svaka tvrdnja.</h2>
      <p className="text-base text-ink-2 mb-10">Nema tačnih ni netačnih odgovora. Idi po prvom utisku.</p>

      <ProgressBar value={answeredCount} max={IDENTYFI_QUESTIONS.length} />

      <div className="space-y-8 mb-10">
        {pageQuestions.map((q, i) => {
          const qIdx = startIdx + i;
          return (
            <div key={qIdx} className="pb-6 border-b border-line">
              <p className="text-base mb-4">
                <span className="label mr-3 nums">{String(qIdx + 1).padStart(2, '0')}</span>
                {q.t}
              </p>
              <div className="grid grid-cols-6 gap-1.5">
                {LIKERT.map(opt => (
                  <button
                    key={opt.v}
                    onClick={() => setAnswers(a => ({...a, [qIdx]: opt.v}))}
                    className={'likert-btn' + (answers[qIdx] === opt.v ? ' selected' : '')}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between">
        <button onClick={() => setPage(p => Math.max(0, p - 1))} className="btn btn-secondary" disabled={page === 0}>
          <Icon name="arrowLeft" size={14} /> Prethodna
        </button>
        <span className="text-xs font-mono text-ink-3 nums">{page + 1} / {totalPages}</span>
        {page < totalPages - 1 ? (
          <button onClick={() => pageComplete && setPage(p => p + 1)} className="btn btn-primary" disabled={!pageComplete}>
            Sledeća <Icon name="arrow" size={14} />
          </button>
        ) : (
          <button onClick={() => pageComplete && onComplete(computePersonality(answers))} className="btn btn-accent" disabled={!pageComplete}>
            Dalje na interesovanja <Icon name="arrow" size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

function WayFiTest({ onComplete, onBack }) {
  const [answers, setAnswers] = useState({});
  const [page, setPage] = useState(0);
  const totalPages = Math.ceil(INTEREST_AREAS.length / QPP);
  const startIdx = page * QPP;
  const pageAreas = INTEREST_AREAS.slice(startIdx, startIdx + QPP);
  const pageComplete = pageAreas.every((_, i) => answers[startIdx + i] !== undefined);
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="max-w-3xl mx-auto px-6 md:px-12 pt-8 pb-24 animate-in" key={page}>
      <button onClick={onBack} className="btn btn-ghost mb-8 -ml-3">
        <Icon name="arrowLeft" size={14} /> Nazad
      </button>

      <div className="label mb-3">Korak 2 od 2 · šta te zanima?</div>
      <h2 className="text-3xl md:text-4xl font-medium mb-2" style={{letterSpacing: '-0.025em'}}>Koliko te zanima…</h2>
      <p className="text-base text-ink-2 mb-10">Razmisli o aktivnosti — ne o tome kako si dobar/dobra u tome.</p>

      <ProgressBar value={answeredCount} max={INTEREST_AREAS.length} />

      <div className="space-y-6 mb-10">
        {pageAreas.map((a, i) => {
          const aIdx = startIdx + i;
          return (
            <div key={a.id} className="pb-5 border-b border-line">
              <div className="mb-3">
                <div className="label mb-1">{a.label}</div>
                <p className="text-base">{a.q}</p>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {WAYFI_LIKERT.map(opt => (
                  <button
                    key={opt.v}
                    onClick={() => setAnswers(an => ({...an, [aIdx]: opt.v}))}
                    className={'likert-btn' + (answers[aIdx] === opt.v ? ' selected' : '')}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between">
        <button onClick={() => setPage(p => Math.max(0, p - 1))} className="btn btn-secondary" disabled={page === 0}>
          <Icon name="arrowLeft" size={14} /> Prethodna
        </button>
        <span className="text-xs font-mono text-ink-3 nums">{page + 1} / {totalPages}</span>
        {page < totalPages - 1 ? (
          <button onClick={() => pageComplete && setPage(p => p + 1)} className="btn btn-primary" disabled={!pageComplete}>
            Sledeća <Icon name="arrow" size={14} />
          </button>
        ) : (
          <button onClick={() => pageComplete && onComplete(computeInterests(answers))} className="btn btn-accent" disabled={!pageComplete}>
            Otvori moju mapu <Icon name="arrow" size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

function ManualEntry({ onComplete, onBack }) {
  const [personality, setPersonality] = useState(() => {
    const init = {}; DIMENSIONS.forEach(d => { init[d.id] = 5; }); return init;
  });
  const [interests, setInterests] = useState(() => {
    const init = {}; INTEREST_AREAS.forEach(a => { init[a.id] = 30; }); return init;
  });
  const [wayfiFile, setWayfiFile] = useState(null);
  const [identyfiFile, setIdentyfiFile] = useState(null);

  return (
    <div className="max-w-4xl mx-auto px-6 md:px-12 pt-8 pb-24 animate-in">
      <button onClick={onBack} className="btn btn-ghost mb-8 -ml-3">
        <Icon name="arrowLeft" size={14} /> Nazad
      </button>

      <div className="label mb-3">Imam izveštaje</div>
      <h2 className="text-3xl md:text-4xl font-medium mb-2" style={{letterSpacing: '-0.025em'}}>Unesi vrednosti iz izveštaja.</h2>
      <p className="text-base text-ink-2 mb-10 max-w-2xl">
        Dodaj PDF izveštaje (za vizuelnu referencu) ili unesi vrednosti ručno. Za IdentyFi koristi Stanine skalu (1–9). Za WayFi unesi procenat poklapanja po oblasti.
      </p>

      <div className="surface p-6 mb-6">
        <div className="label mb-4">PDF izveštaji</div>

        <div className="flex items-center justify-between gap-4 flex-wrap pb-4 mb-4" style={{borderBottom: '1px solid var(--border)'}}>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{background: 'var(--surface-2)'}}>
              <Icon name="upload" size={18} />
            </div>
            <div>
              <div className="text-sm font-medium">WayFi · interesovanja</div>
              <p className="text-sm text-ink-2">{wayfiFile ? 'Dodato: ' + wayfiFile : 'Tvoj WayFi PDF izveštaj (opciono).'}</p>
            </div>
          </div>
          <label className="btn btn-secondary cursor-pointer">
            <Icon name="upload" size={14} /> Dodaj WayFi PDF
            <input type="file" accept="application/pdf" style={{display: 'none'}} onChange={e => setWayfiFile(e.target.files?.[0]?.name || null)} />
          </label>
        </div>

        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{background: 'var(--surface-2)'}}>
              <Icon name="upload" size={18} />
            </div>
            <div>
              <div className="text-sm font-medium">IdentyFi · ličnost</div>
              <p className="text-sm text-ink-2">{identyfiFile ? 'Dodato: ' + identyfiFile : 'Tvoj IdentyFi PDF izveštaj (opciono).'}</p>
            </div>
          </div>
          <label className="btn btn-secondary cursor-pointer">
            <Icon name="upload" size={14} /> Dodaj IdentyFi PDF
            <input type="file" accept="application/pdf" style={{display: 'none'}} onChange={e => setIdentyfiFile(e.target.files?.[0]?.name || null)} />
          </label>
        </div>
      </div>

      <div className="surface p-8 mb-6">
        <div className="flex items-baseline justify-between mb-1">
          <h3 className="text-xl font-medium">IdentyFi · ličnost</h3>
          <span className="label">Stanine 1–9</span>
        </div>
        <p className="text-sm text-ink-2 mb-6">Iz tvog IdentyFi PDF izveštaja.</p>
        <div className="space-y-5">
          {DIMENSIONS.map(d => (
            <div key={d.id}>
              <div className="flex items-baseline justify-between mb-2">
                <label className="text-sm font-medium">{d.label}</label>
                <span className="font-mono text-sm text-ink-2 nums">{personality[d.id]} / 9 · {stanineLevel(personality[d.id]).label}</span>
              </div>
              <input type="range" min="1" max="9" step="1" value={personality[d.id]} className="slider"
                onChange={e => setPersonality(p => ({...p, [d.id]: Number(e.target.value)}))} />
              <p className="label mt-1 normal-case tracking-normal" style={{textTransform: 'none', letterSpacing: 0, color: 'var(--ink-3)'}}>{d.short}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="surface p-8 mb-10">
        <div className="flex items-baseline justify-between mb-1">
          <h3 className="text-xl font-medium">WayFi · interesovanja</h3>
          <span className="label">Procenat 0–100</span>
        </div>
        <p className="text-sm text-ink-2 mb-6">Iz tvog WayFi izveštaja (Holandov RIASEC model).</p>
        <div className="grid md:grid-cols-2 gap-x-8 gap-y-4">
          {INTEREST_AREAS.map(a => (
            <div key={a.id}>
              <div className="flex items-baseline justify-between mb-1">
                <label className="text-sm">{a.label}</label>
                <span className="font-mono text-xs text-ink-2 nums">{interests[a.id]}%</span>
              </div>
              <input type="range" min="0" max="100" step="1" value={interests[a.id]} className="slider"
                onChange={e => setInterests(it => ({...it, [a.id]: Number(e.target.value)}))} />
            </div>
          ))}
        </div>
      </div>

      <button onClick={() => onComplete(personality, interests)} className="btn btn-accent">
        Otvori moju mapu <Icon name="arrow" size={14} />
      </button>
    </div>
  );
}

// ================================================================
// === COMPONENT: Career card (compact) ===========================
// ================================================================

function CareerCard({ career, rank, selected, onClick }) {
  const m = career.match;
  return (
    <button
      onClick={onClick}
      className="surface p-5 text-left w-full transition-all"
      style={{
        cursor: 'pointer',
        background: selected ? 'var(--ink)' : 'var(--surface)',
        color: selected ? 'var(--surface)' : 'var(--ink)',
        borderColor: selected ? 'var(--ink)' : 'var(--border)',
      }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="text-xs font-medium mb-2 nums" style={{color: selected ? 'rgba(255,255,255,0.5)' : 'var(--mute)', letterSpacing: '0.04em'}}>
            #{rank}{selected ? ' · TVOJA' : ''}
          </div>
          <h4 className="text-lg font-medium mb-1 leading-tight">{career.name}</h4>
          <p className="text-xs leading-relaxed" style={{color: selected ? 'rgba(255,255,255,0.6)' : 'var(--ink-3)'}}>{career.short}</p>
        </div>
        <div className="text-right flex-shrink-0">
          <div className="font-display italic text-3xl leading-none" style={{color: selected ? 'white' : 'var(--accent)'}}>
            {m.overall}
          </div>
          <div className="text-[10px] mt-1 nums" style={{color: selected ? 'rgba(255,255,255,0.5)' : 'var(--mute)', letterSpacing: '0.04em'}}>POKLAPANJE</div>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-wrap pt-3 mt-1" style={{borderTop: '1px solid ' + (selected ? 'rgba(255,255,255,0.15)' : 'var(--border)')}}>
        <span className="text-xs font-mono nums" style={{color: selected ? 'rgba(255,255,255,0.8)' : 'var(--ink-2)'}}>
          {formatSalaryRange(career.salary)}
        </span>
        <span style={{color: selected ? 'rgba(255,255,255,0.3)' : 'var(--mute)'}}>·</span>
        <span className="text-xs" style={{color: selected ? 'rgba(255,255,255,0.7)' : 'var(--ink-2)'}}>
          {career.market.adsTotal} oglasa
        </span>
        {career.market.adsYoung > 50 && (
          <>
            <span style={{color: selected ? 'rgba(255,255,255,0.3)' : 'var(--mute)'}}>·</span>
            <span className="text-xs" style={{color: selected ? '#A7F3D0' : 'var(--accent)'}}>
              {career.market.adsYoung} za mlade
            </span>
          </>
        )}
      </div>
    </button>
  );
}

// ================================================================
// === COMPONENT: Salary card ======================================
// ================================================================

function SalaryCard({ career }) {
  const s = career.salary;
  const maxCity = Math.max(...career.salaryByCity.map(c => c.v));
  return (
    <div className="surface p-7">
      <div className="flex items-baseline justify-between mb-5">
        <div>
          <div className="label mb-1">Plata · mesečno neto</div>
          <h3 className="text-xl font-medium">Šta se zarađuje</h3>
        </div>
        <a href={poslovi_salaryUrl(career)} target="_blank" rel="noopener" className="btn btn-ghost text-xs">
          Plate na Poslovima <Icon name="external" size={12} />
        </a>
      </div>

      {/* Big avg number */}
      <div className="mb-6">
        <div className="flex items-baseline gap-3 mb-2">
          <span className="font-display italic text-5xl leading-none">{formatRSD(s.avg)}</span>
          <span className="font-mono text-sm text-ink-3">RSD prosečno</span>
        </div>
        <div className="text-sm text-ink-2 font-mono nums">
          raspon {formatRSD(s.min)} – {formatRSD(s.max)} RSD
        </div>
      </div>

      {/* Range bar */}
      <div className="mb-6">
        <div className="relative h-2 bar-track">
          <div className="bar-fill"
               style={{
                 background: 'var(--surface-2)',
                 width: '100%',
                 position: 'absolute', left: 0,
               }}></div>
          <div className="absolute bar-fill"
               style={{
                 background: 'var(--accent-soft)',
                 left: '20%', width: '60%',
                 height: '100%',
               }}></div>
          <div className="absolute"
               style={{
                 left: '50%', top: '-4px', width: '2px', height: '16px',
                 background: 'var(--accent)',
                 transform: 'translateX(-50%)',
               }}></div>
        </div>
        <div className="flex justify-between font-mono text-xs text-ink-3 mt-2 nums">
          <span>{formatRSD(s.min)}</span>
          <span style={{color: 'var(--accent)'}}>prosek {formatRSD(s.avg)}</span>
          <span>{formatRSD(s.max)}</span>
        </div>
      </div>

      {/* By city */}
      <div className="pt-5 border-t border-line">
        <div className="label mb-3">Po gradu</div>
        <div className="space-y-2">
          {career.salaryByCity.map(c => (
            <div key={c.city} className="grid grid-cols-[110px,1fr,70px] gap-3 items-center text-sm">
              <span className="text-ink-2 truncate">{c.city}</span>
              <div className="bar-track h-1.5">
                <div className="bar-fill" style={{background: 'var(--ink)', width: (c.v / maxCity * 100) + '%'}}></div>
              </div>
              <span className="font-mono text-right text-xs nums">{formatRSD(c.v)} RSD</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ================================================================
// === COMPONENT: Market & employers ===============================
// ================================================================

function MarketCard({ career }) {
  const totalAds = career.market.adsTotal;
  const youngAds = career.market.adsYoung;
  const youngPct = Math.round(youngAds / totalAds * 100);
  const maxCity = Math.max(...career.topCities.map(c => c.share));

  return (
    <div className="surface p-7">
      <div className="flex items-baseline justify-between mb-5">
        <div>
          <div className="label mb-1">Tržište rada · 2025</div>
          <h3 className="text-xl font-medium">Tražnja i konkurencija</h3>
        </div>
        <a href={poslovi_searchUrl(career)} target="_blank" rel="noopener" className="btn btn-ghost text-xs">
          Otvori poslove <Icon name="external" size={12} />
        </a>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="surface-2 p-4">
          <div className="font-display italic text-3xl leading-none mb-2">{totalAds}</div>
          <div className="label">oglasa ukupno</div>
        </div>
        <div className="surface-2 p-4" style={{background: 'var(--accent-soft)'}}>
          <div className="font-display italic text-3xl leading-none mb-2" style={{color: 'var(--accent-ink)'}}>{youngAds}</div>
          <div className="label" style={{color: 'var(--accent-ink)'}}>za prvi posao</div>
        </div>
        <div className="surface-2 p-4">
          <div className="font-display italic text-3xl leading-none mb-2">{career.market.competition}<span className="text-base">×</span></div>
          <div className="label">konkurencija</div>
        </div>
      </div>

      <p className="text-xs text-ink-3 mb-5">
        {youngPct}% oglasa su za mlade bez radnog iskustva · prosečno {career.market.competition} kandidata po oglasu
      </p>

      {/* Top cities */}
      <div className="pt-5 border-t border-line">
        <div className="label mb-3">Gde se najviše zapošljava</div>
        <div className="space-y-2">
          {career.topCities.map(c => (
            <div key={c.city} className="grid grid-cols-[110px,1fr,40px] gap-3 items-center text-sm">
              <span className="text-ink-2 truncate">{c.city}</span>
              <div className="bar-track h-1.5">
                <div className="bar-fill" style={{background: 'var(--ink)', width: (c.share / maxCity * 100) + '%'}}></div>
              </div>
              <span className="font-mono text-right text-xs nums">{c.share}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ================================================================
// === COMPONENT: Employers + Lifestyle ============================
// ================================================================

function EmployersAndLifestyle({ career }) {
  return (
    <div className="surface p-7">
      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <div className="label mb-2">Koje firme zapošljavaju</div>
          <h3 className="text-xl font-medium mb-4">Top poslodavci</h3>
          <div className="flex flex-wrap gap-2">
            {career.topEmployers.map((e, i) => (
              <span key={i} className="pill pill-outline">{e}</span>
            ))}
          </div>
        </div>
        <div>
          <div className="label mb-2">Život uz ovaj posao</div>
          <h3 className="text-xl font-medium mb-4">Lifestyle</h3>
          <div className="flex flex-wrap gap-2">
            {career.lifestyle.map((l, i) => (
              <span key={i} className="pill pill-mute">{l}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ================================================================
// === COMPONENT: Archetype reveal (hero) ==========================
// ================================================================

function ArchetypeReveal({ archetype }) {
  return (
    <div className="surface relative overflow-hidden" style={{
      padding: '36px 32px',
      background: archetype.soft,
      borderColor: archetype.color + '33',
      borderWidth: '1px',
    }}>
      <div className="absolute top-4 right-4 opacity-10 hidden md:block" style={{color: archetype.color}}>
        <Icon name={archetype.icon} size={140} />
      </div>
      <div className="relative">
        <div className="label mb-4" style={{color: archetype.color}}>tvoj karijerni arhetip</div>
        <div className="flex items-baseline gap-3 mb-3 flex-wrap">
          <span className="text-lg md:text-xl text-ink-2">Ti si</span>
          <h2 className="font-display italic leading-none" style={{
            color: archetype.color,
            fontSize: 'clamp(48px, 8vw, 88px)',
            letterSpacing: '-0.025em',
          }}>
            {archetype.name}
          </h2>
        </div>
        <p className="text-base md:text-lg mb-4 font-medium max-w-2xl">{archetype.subtitle}</p>
        <p className="text-sm md:text-base text-ink-2 leading-relaxed max-w-2xl">{archetype.description}</p>
      </div>
    </div>
  );
}

// ================================================================
// === COMPONENT: Why / Challenge / Next (per career) ==============
// ================================================================

function WhyChallengeNext({ career, personality, interests }) {
  const e = explainMatch(career, personality, interests);
  const items = [
    { label: 'Zašto ti odgovara', icon: 'sparkles', text: e.why, color: 'var(--accent-ink)', bg: 'var(--accent-soft)' },
    { label: 'Šta može biti izazov', icon: 'spark', text: e.challenge, color: 'var(--highlight)', bg: 'var(--highlight-soft)' },
    { label: 'Sledeći konkretan korak', icon: 'arrow', text: e.next, color: 'var(--ink)', bg: 'var(--surface-2)' },
  ];
  return (
    <div className="grid md:grid-cols-3 gap-3">
      {items.map((it, i) => (
        <div key={i} className="p-5 rounded-2xl" style={{background: it.bg}}>
          <div className="flex items-center gap-2 mb-3" style={{color: it.color}}>
            <Icon name={it.icon} size={14} />
            <span className="label" style={{color: it.color}}>{it.label}</span>
          </div>
          <p className="text-sm leading-relaxed" style={{color: 'var(--ink)'}}>{it.text}</p>
        </div>
      ))}
    </div>
  );
}

// ================================================================
// === COMPONENT: Similar careers chips ============================
// ================================================================

function SimilarCareersChips({ career, ranked, onSelect }) {
  const similar = similarCareers(career, 4);
  // Enrich with match scores from current ranking
  const enriched = similar.map(s => {
    const r = ranked.find(rc => rc.id === s.id);
    return { ...s, match: r ? r.match.overall : null };
  });
  if (enriched.length === 0) return null;
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="label mr-1">Slično:</span>
      {enriched.map(s => (
        <button key={s.id} onClick={() => onSelect(s.id)} className="pill pill-outline hover-lift" style={{cursor: 'pointer'}}>
          {s.name}
          {s.match !== null && <span className="font-mono nums opacity-60">·{s.match}%</span>}
        </button>
      ))}
    </div>
  );
}

// ================================================================
// === COMPONENT: Action plan 30/90/365 (replaces career map) =====
// ================================================================

function ActionPlan({ career }) {
  const [checked, setChecked] = useState({});

  const now = career.mapStages.now || [];
  const explore = career.mapStages.explore || [];
  const learn = career.mapStages.learn || [];
  const first = career.mapStages.first || [];

  const buckets = [
    { period: '30 dana', sub: 'sledeći mesec', items: [...now, ...explore.slice(0, 1)], color: 'var(--accent)' },
    { period: '90 dana', sub: 'do tri meseca', items: [...explore.slice(1), ...learn.slice(0, 1)], color: 'var(--ink)' },
    { period: '365 dana', sub: 'sledeća godina', items: [...learn.slice(1), ...first.slice(0, 1)], color: 'var(--ink-2)' },
  ];

  const allItems = buckets.flatMap(b => b.items);
  const completedCount = Object.values(checked).filter(Boolean).length;
  const pct = allItems.length > 0 ? (completedCount / allItems.length) * 100 : 0;

  return (
    <div className="surface p-7">
      <div className="flex items-baseline justify-between mb-2 flex-wrap gap-2">
        <div>
          <div className="label mb-1">Akcioni plan · {career.name.toLowerCase()}</div>
          <h3 className="text-xl font-medium">Šta da uradiš sledeće.</h3>
        </div>
        <span className="font-mono text-xs text-ink-3 nums">{completedCount} / {allItems.length} završeno</span>
      </div>
      {/* Progress bar */}
      <div className="bar-track h-1 mb-6">
        <div className="bar-fill" style={{background: 'var(--accent)', width: pct + '%'}}></div>
      </div>

      <div className="grid md:grid-cols-3 gap-3">
        {buckets.map((b, bi) => (
          <div key={b.period} className="p-5 rounded-2xl" style={{background: 'var(--surface-2)'}}>
            <div className="mb-4">
              <h4 className="font-display italic text-3xl leading-none" style={{color: b.color}}>{b.period}</h4>
              <div className="label mt-2">{b.sub}</div>
            </div>
            <div className="space-y-2">
              {b.items.length === 0 && <p className="text-xs text-ink-3 italic py-2">— nema dodatnih koraka —</p>}
              {b.items.map((item, i) => {
                const key = bi + '-' + i;
                const done = checked[key];
                return (
                  <button key={i} onClick={() => setChecked(c => ({...c, [key]: !c[key]}))}
                          className="w-full text-left flex gap-3 p-3 rounded-lg transition-all"
                          style={{
                            background: done ? 'var(--accent-soft)' : 'var(--surface)',
                            border: '1px solid ' + (done ? 'var(--accent)' : 'var(--border)'),
                            cursor: 'pointer',
                          }}>
                    <div className="w-4 h-4 mt-0.5 flex-shrink-0 rounded flex items-center justify-center"
                         style={{
                           background: done ? 'var(--accent)' : 'transparent',
                           border: '1.5px solid ' + (done ? 'var(--accent)' : 'var(--border-2)'),
                         }}>
                      {done && <Icon name="check" size={10} className="text-white" />}
                    </div>
                    <span className="text-sm leading-relaxed" style={{
                      textDecoration: done ? 'line-through' : 'none',
                      color: done ? 'var(--accent-ink)' : 'var(--ink-2)',
                    }}>
                      {item}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-ink-3 mt-5 leading-relaxed">
        Lista koraka je polazna preporuka, ne odluka. Označi šta si uradio/la — možeš se vratiti kasnije i nastaviti.
      </p>
    </div>
  );
}

// ================================================================
// === COMPONENT: Personality + Interest panels ====================
// ================================================================

function PersonalityPanel({ personality, mode = 'user' }) {
  return (
    <div className="surface p-7">
      <div className="label mb-1">Ličnost · IdentyFi</div>
      <h3 className="text-xl font-medium mb-6">Šest dimenzija o tebi</h3>
      <div className="space-y-4">
        {DIMENSIONS.map(d => {
          const s = personality[d.id];
          const lvl = stanineLevel(s);
          const desc = s <= 3 ? d.lowDesc : s >= 7 ? d.highDesc : d.short;
          const pct = (s - 1) / 8 * 100;
          return (
            <div key={d.id} className="pb-4 border-b border-line last:border-0">
              <div className="flex items-baseline justify-between mb-2">
                <div className="font-medium text-sm">{d.label}</div>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-sm nums">{s}</span>
                  <span className="label">{lvl.label}</span>
                </div>
              </div>
              <div className="bar-track h-1.5 mb-2">
                <div className="bar-fill" style={{
                  background: lvl.tone === 'low' ? 'var(--highlight)' : lvl.tone === 'high' ? 'var(--accent)' : 'var(--ink-3)',
                  width: pct + '%'
                }}></div>
              </div>
              <p className="text-xs text-ink-3 leading-relaxed">{desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function InterestPanel({ interests }) {
  const top = topInterests(interests, 8);
  return (
    <div className="surface p-7">
      <div className="label mb-1">Interesovanja · WayFi</div>
      <h3 className="text-xl font-medium mb-6">Šta te najviše vuče</h3>
      <div className="space-y-3">
        {top.map((a, i) => (
          <div key={a.id} className="grid grid-cols-[20px,1fr,40px] gap-3 items-center">
            <span className="label nums">{String(i + 1).padStart(2, '0')}</span>
            <div>
              <div className="text-sm font-medium mb-1">{a.label}</div>
              <div className="bar-track h-1.5">
                <div className="bar-fill" style={{
                  background: i < 3 ? 'var(--accent)' : 'var(--ink-3)',
                  width: a.score + '%'
                }}></div>
              </div>
            </div>
            <span className="font-mono text-sm text-right nums">{a.score}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ================================================================
// === COMPONENT: Counselor extras ================================
// ================================================================

function CounselorPanel({ personality, topCareers }) {
  const flags = counselorFlags(personality);
  const prompts = [
    'Šta od preporučenih puteva ti je najviše uzbuđujuće, a šta nepoznato?',
    'Da li si već probao/la nešto slično u praksi (volontiranje, hobi, projekat u školi)?',
    'Ko od ljudi koje znaš radi nešto blisko ovome — možeš li ih zamoliti za 15 minuta razgovora?',
    'Šta bi bilo dovoljno da odustaneš od ove ideje? A šta da je zacementiraš?',
    'Da li uloga koja te najviše privlači traži crte koje ti nisu jake — kako bi to nadomestio/la?',
  ];

  return (
    <div className="space-y-4">
      <div className="surface p-7">
        <div className="label mb-1">Savetnik · signali</div>
        <h3 className="text-xl font-medium mb-5">Šta treba imati u vidu</h3>
        {flags.length === 0 ? (
          <p className="text-sm text-ink-2">Nema izraženih signala — profil je balansiran.</p>
        ) : (
          <div className="space-y-3">
            {flags.map((f, i) => (
              <div key={i} className="p-4 rounded-lg" style={{
                background: f.kind === 'strength' ? 'var(--accent-soft)' : f.kind === 'support' ? 'var(--highlight-soft)' : 'var(--surface-2)',
                borderLeft: '3px solid ' + (f.kind === 'strength' ? 'var(--accent)' : f.kind === 'support' ? 'var(--highlight)' : 'var(--ink-3)'),
              }}>
                <div className="label mb-1" style={{color: f.kind === 'strength' ? 'var(--accent-ink)' : f.kind === 'support' ? 'var(--highlight)' : 'var(--ink-2)'}}>
                  {f.kind === 'strength' ? 'snaga' : f.kind === 'support' ? 'podrška' : f.kind === 'attention' ? 'pažnja' : 'napomena'}
                </div>
                <div className="font-medium mb-1 text-sm">{f.title}</div>
                <p className="text-sm text-ink-2 leading-relaxed">{f.detail}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="surface p-7">
        <div className="label mb-1">Savetnik · pitanja za razgovor</div>
        <h3 className="text-xl font-medium mb-5">Otvori razgovor</h3>
        <ol className="space-y-3">
          {prompts.map((q, i) => (
            <li key={i} className="grid grid-cols-[24px,1fr] gap-3 text-sm leading-relaxed">
              <span className="label nums">{String(i + 1).padStart(2, '0')}</span>
              <span>{q}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="surface p-7">
        <div className="label mb-1">Savetnik · sirovi skorovi</div>
        <h3 className="text-xl font-medium mb-5">Numerički sažetak</h3>
        <table className="w-full text-sm font-mono nums">
          <thead>
            <tr style={{borderBottom: '1px solid var(--border)'}}>
              <th className="text-left py-2 font-medium">Dimenzija</th>
              <th className="text-right py-2 font-medium">Stanine</th>
              <th className="text-right py-2 font-medium">Nivo</th>
            </tr>
          </thead>
          <tbody>
            {DIMENSIONS.map(d => {
              const s = personality[d.id];
              const lvl = stanineLevel(s);
              return (
                <tr key={d.id} style={{borderBottom: '1px solid var(--border)'}}>
                  <td className="py-2.5 font-body">{d.label}</td>
                  <td className="text-right py-2.5">{s}</td>
                  <td className="text-right py-2.5" style={{color: lvl.tone === 'low' ? 'var(--highlight)' : lvl.tone === 'high' ? 'var(--accent)' : 'var(--ink-2)'}}>{lvl.label}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="text-xs text-ink-3 mt-4">
          Top 3 zanimanja: {topCareers.slice(0, 3).map(c => c.name + ' (' + c.match.overall + '%)').join(' · ')}
        </p>
      </div>
    </div>
  );
}

// ================================================================
// === SCREEN: Results ============================================
// ================================================================

// ================================================================
// === JOURNEY: helpers + illustrations ============================
// ================================================================

function useCountUp(target, duration = 1200) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf;
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return value;
}

function ArchetypeIllustration({ archetype, size = 180 }) {
  const c = archetype.color;
  const soft = archetype.color + '33';

  const shapes = {
    graditelj: (
      // Stacked blocks — solid, grounded
      <g>
        <rect x="40" y="90" width="120" height="60" fill={c} opacity="0.95" rx="4" />
        <rect x="55" y="50" width="90" height="50" fill={c} opacity="0.7" rx="4" />
        <rect x="70" y="20" width="60" height="40" fill={c} opacity="0.45" rx="4" />
        <line x1="20" y1="160" x2="180" y2="160" stroke={c} strokeWidth="2" opacity="0.6" />
      </g>
    ),
    pomagac: (
      // Concentric radiating circles — warmth
      <g>
        <circle cx="100" cy="100" r="75" fill="none" stroke={c} strokeWidth="1.5" opacity="0.2" />
        <circle cx="100" cy="100" r="55" fill="none" stroke={c} strokeWidth="1.5" opacity="0.35" />
        <circle cx="100" cy="100" r="35" fill={c} opacity="0.55" />
        <circle cx="100" cy="100" r="18" fill={c} opacity="1" />
        <circle cx="100" cy="100" r="6" fill="#FFFFFF" />
      </g>
    ),
    istrazivac: (
      // Atom / orbits
      <g transform="translate(100,100)">
        <ellipse cx="0" cy="0" rx="80" ry="28" fill="none" stroke={c} strokeWidth="1.5" opacity="0.4" transform="rotate(0)" />
        <ellipse cx="0" cy="0" rx="80" ry="28" fill="none" stroke={c} strokeWidth="1.5" opacity="0.4" transform="rotate(60)" />
        <ellipse cx="0" cy="0" rx="80" ry="28" fill="none" stroke={c} strokeWidth="1.5" opacity="0.4" transform="rotate(120)" />
        <circle cx="0" cy="0" r="14" fill={c} />
        <circle cx="80" cy="0" r="4" fill={c} />
        <circle cx="-40" cy="69" r="4" fill={c} />
        <circle cx="-40" cy="-69" r="4" fill={c} />
      </g>
    ),
    tvorac: (
      // Overlapping shapes — creation
      <g>
        <circle cx="75" cy="80" r="50" fill={c} opacity="0.4" />
        <rect x="80" y="55" width="80" height="80" fill={c} opacity="0.5" rx="6" transform="rotate(15 120 95)" />
        <polygon points="100,150 140,100 60,100" fill={c} opacity="0.7" />
      </g>
    ),
    strateg: (
      // Grid + path
      <g>
        {[0,1,2,3].map(r => [0,1,2,3].map(col => {
          const isHighlight = (r === 1 && col === 1) || (r === 2 && col === 2) || (r === 3 && col === 3);
          return <rect key={r + '-' + col} x={40 + col * 32} y={40 + r * 32} width="24" height="24" rx="3"
                       fill={isHighlight ? c : 'none'} stroke={c} strokeWidth="1.5" opacity={isHighlight ? 1 : 0.35} />;
        }))}
        <path d="M 52 52 L 84 84 L 116 116 L 148 148" stroke={c} strokeWidth="2.5" fill="none" opacity="0.7" strokeLinecap="round" />
      </g>
    ),
    veza: (
      // Network of connected nodes
      <g>
        <line x1="60" y1="60" x2="140" y2="60" stroke={c} strokeWidth="1.5" opacity="0.4" />
        <line x1="60" y1="60" x2="100" y2="120" stroke={c} strokeWidth="1.5" opacity="0.4" />
        <line x1="60" y1="60" x2="50" y2="140" stroke={c} strokeWidth="1.5" opacity="0.4" />
        <line x1="140" y1="60" x2="100" y2="120" stroke={c} strokeWidth="1.5" opacity="0.4" />
        <line x1="140" y1="60" x2="150" y2="140" stroke={c} strokeWidth="1.5" opacity="0.4" />
        <line x1="100" y1="120" x2="50" y2="140" stroke={c} strokeWidth="1.5" opacity="0.4" />
        <line x1="100" y1="120" x2="150" y2="140" stroke={c} strokeWidth="1.5" opacity="0.4" />
        <circle cx="60" cy="60" r="10" fill={c} />
        <circle cx="140" cy="60" r="10" fill={c} />
        <circle cx="100" cy="120" r="14" fill={c} />
        <circle cx="50" cy="140" r="8" fill={c} opacity="0.7" />
        <circle cx="150" cy="140" r="8" fill={c} opacity="0.7" />
      </g>
    ),
  };

  return (
    <svg viewBox="0 0 200 200" width={size} height={size} style={{overflow: 'visible'}}>
      <circle cx="100" cy="100" r="95" fill={soft} opacity="0.4" />
      {shapes[archetype.id] || shapes.graditelj}
    </svg>
  );
}

// ================================================================
// === JOURNEY: navigation chrome ==================================
// ================================================================

function JourneyChrome({ step, total, onPrev, onNext, onSkip, isLast }) {
  return (
    <>
      <div className="fixed top-0 left-0 right-0 bg-surface border-b border-line px-6 py-3 no-print" style={{zIndex: 50}}>
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{background: 'var(--ink)', color: 'var(--surface)'}}>
              <Icon name="spark" size={13} />
            </div>
            <span className="font-medium text-sm">Moj put</span>
          </div>
          <div className="flex gap-1 flex-1 items-center">
            {Array.from({length: total}).map((_, i) => (
              <div key={i} className="h-1 flex-1 rounded-full transition-all duration-500"
                   style={{background: i <= step ? 'var(--ink)' : 'var(--border)'}} />
            ))}
          </div>
          <span className="text-xs font-mono text-ink-3 nums hidden sm:inline">{step + 1} / {total}</span>
          <button onClick={onSkip} className="btn btn-ghost text-xs" style={{padding: '6px 10px'}}>
            Preskoči
          </button>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-surface border-t border-line px-6 py-3 no-print" style={{zIndex: 50}}>
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <button onClick={onPrev} className="btn btn-secondary" disabled={step === 0} style={{opacity: step === 0 ? 0.35 : 1}}>
            <Icon name="arrowLeft" size={14} /> Nazad
          </button>
          <span className="text-xs text-ink-3 hidden sm:block">↵ ili razmaknica za napred</span>
          <button onClick={onNext} className="btn btn-accent">
            {isLast ? 'Otvori dashboard' : 'Sledeće'} <Icon name="arrow" size={14} />
          </button>
        </div>
      </div>
    </>
  );
}

function StepCard({ children, bg, narrow }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 md:px-12 animate-in"
         style={{background: bg || 'var(--bg)', paddingTop: '88px', paddingBottom: '88px'}}>
      <div className={'w-full ' + (narrow ? 'max-w-2xl' : 'max-w-4xl')}>
        {children}
      </div>
    </div>
  );
}

// ================================================================
// === JOURNEY: step components (Spotify-style, full-bleed) =======
// ================================================================

function AnimatedNumber({ value, suffix = '', prefix = '', formatter }) {
  const animated = useCountUp(value, 1400);
  const text = formatter ? formatter(animated) : animated.toLocaleString('sr-RS');
  return <span className="nums">{prefix}{text}{suffix}</span>;
}

// Unsplash photo IDs for deep-dive backdrops. If photo doesn't load,
// gradient overlay falls back to solid color — works either way.
const CAREER_PHOTOS = {
  'socijalni-radnik':  '1559757148-5c350d0d3c56',
  'medicinska-sestra': '1576091160550-2173dba999ef',
  'animator-kulture':  '1514525253161-7a46d19cd819',
  'programer':         '1517694712202-14dd9538aa97',
  'masinski-inzenjer': '1565793298595-6a879b1d9492',
  'kuvar':             '1556910103-1c02745aae4d',
  'ucitelj':           '1503676260728-1c00da094a0b',
  'graficki-dizajner': '1561070791-2526d30994b5',
  'automehanicar':     '1486754735734-325b5831c3ad',
  'racunovodja':       '1554224155-6726b3ff858f',
  'prodavac':          '1556761175-4b46a572b786',
  'fizioterapeut':     '1571019613454-1cb2f99b2d8b',
  'frizer':            '1562322140-8baeececf3df',
  'logisticar':        '1586528116311-ad8dd3c8310d',
  'web-developer':     '1547658719-da2b51169166',
};
function careerPhotoUrl(careerId) {
  const id = CAREER_PHOTOS[careerId];
  if (!id) return null;
  return 'https://images.unsplash.com/photo-' + id + '?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=70';
}

// Full-bleed step wrapper — sat. color or photo bg, generous padding
function StepFullBleed({ bg, photo, dark, children, narrow, photoOpacity = 0.40, photoBlur = 6, overlayLight = false }) {
  // Dark overlay for dark backgrounds (default), light overlay for light backgrounds
  const overlayBase = overlayLight ? '244,232,208' : '14,14,12'; // cream-tinted or near-black
  return (
    <div className="min-h-screen flex items-center justify-center px-6 md:px-12 relative animate-in"
         style={{
           background: bg || 'var(--bg)',
           paddingTop: '96px',
           paddingBottom: '96px',
           color: dark ? 'white' : 'var(--ink)',
           overflow: 'hidden',
         }}>
      {photo && (
        <div style={{
          position: 'absolute',
          top: '-24px', right: '-24px', bottom: '-24px', left: '-24px',
          backgroundImage: 'linear-gradient(to bottom, rgba(' + overlayBase + ',' + (photoOpacity - 0.1) + '), rgba(' + overlayBase + ',' + (photoOpacity + 0.25) + ')), url(' + photo + ')',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(' + photoBlur + 'px)',
          pointerEvents: 'none',
        }}></div>
      )}
      <div className={'w-full relative ' + (narrow ? 'max-w-2xl' : 'max-w-4xl')}>
        {children}
      </div>
    </div>
  );
}

function StepIntro({ onAuto }) {
  useEffect(() => {
    const t = setTimeout(onAuto, 1800);
    return () => clearTimeout(t);
  }, []);
  return (
    <StepFullBleed bg="#0E0E0C" dark narrow>
      <div className="text-center">
        <div className="w-24 h-24 mx-auto mb-10 rounded-3xl flex items-center justify-center" style={{
          background: 'white', color: 'var(--ink)',
          animation: 'jpulse 1.4s ease-in-out infinite',
        }}>
          <Icon name="spark" size={44} />
        </div>
        <h1 className="font-medium mb-4 leading-[1.05]" style={{
          fontSize: 'clamp(40px, 8vw, 80px)',
          letterSpacing: '-0.04em',
        }}>
          Tvoj profil<br/>je <em className="font-display italic" style={{color: '#FCDE5A'}}>spreman</em>.
        </h1>
        <p className="text-lg md:text-2xl" style={{color: 'rgba(255,255,255,0.7)'}}>Sklapamo poslednje delove…</p>
      </div>
    </StepFullBleed>
  );
}

function StepArchetype({ archetype }) {
  return (
    <StepFullBleed bg={archetype.color} dark>
      <div className="text-center">
        <div className="inline-block mb-6" style={{opacity: 0.45, animation: 'jFadeUp 0.7s ease-out both'}}>
          <ArchetypeIllustration archetype={{...archetype, color: 'white'}} size={140} />
        </div>
        <div className="label mb-6" style={{color: 'rgba(255,255,255,0.7)'}}>tvoj karijerni arhetip</div>
        <p className="text-xl md:text-3xl mb-2" style={{color: 'rgba(255,255,255,0.9)'}}>Ti si</p>
        <h1 className="font-display italic mb-8 leading-[0.88]" style={{
          color: 'white',
          fontSize: 'clamp(72px, 16vw, 200px)',
          letterSpacing: '-0.04em',
          animation: 'jFadeUp 0.9s ease-out 0.25s both',
        }}>
          {archetype.name}
        </h1>
        <p className="font-medium mb-5 max-w-3xl mx-auto leading-tight" style={{
          color: 'white',
          fontSize: 'clamp(20px, 3vw, 30px)',
          animation: 'jFadeUp 0.7s ease-out 0.55s both',
        }}>
          {archetype.subtitle}
        </p>
        <p className="leading-relaxed max-w-2xl mx-auto" style={{
          color: 'rgba(255,255,255,0.85)',
          fontSize: 'clamp(15px, 1.6vw, 18px)',
          animation: 'jFadeUp 0.7s ease-out 0.75s both',
        }}>
          {archetype.description}
        </p>
      </div>
    </StepFullBleed>
  );
}

function StepInterests({ interests }) {
  const topI = topInterests(interests, 3);
  return (
    <StepFullBleed bg="#FCDE5A">
      <div className="label mb-4">interesovanja · šta voliš</div>
      <h1 className="font-medium mb-12 leading-[1.02]" style={{
        fontSize: 'clamp(40px, 7.5vw, 84px)',
        letterSpacing: '-0.035em',
      }}>
        Najviše te vuče<br/>ka <em className="font-display italic">ovome</em>.
      </h1>

      <div className="grid gap-3">
        {topI.map((a, i) => (
          <div key={a.id} className="p-6 md:p-8 rounded-3xl grid grid-cols-[auto,1fr,auto] gap-4 md:gap-6 items-center"
            style={{
              background: 'rgba(0,0,0,0.07)',
              animation: 'jFadeUp 0.7s ease-out ' + (0.1 + i * 0.18) + 's both',
            }}>
            <div className="label nums">0{i + 1}</div>
            <div>
              <div className="font-medium leading-tight" style={{fontSize: 'clamp(20px, 3vw, 30px)'}}>{a.label}</div>
              <div className="text-sm md:text-base text-ink-2 mt-1">{a.q}</div>
            </div>
            <div className="font-display italic" style={{fontSize: 'clamp(40px, 6.5vw, 72px)', lineHeight: 1}}>
              <AnimatedNumber value={a.score} suffix="%" />
            </div>
          </div>
        ))}
      </div>
    </StepFullBleed>
  );
}

function StepStrengths({ personality }) {
  const sorted = DIMENSIONS.map(d => ({ ...d, score: personality[d.id] })).sort((a, b) => b.score - a.score);
  const strongest = sorted.slice(0, 3);
  const strengthsPhoto = 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=70';
  return (
    <StepFullBleed bg="#E5532A" photo={strengthsPhoto} photoOpacity={0.62} dark>
      <div className="label mb-4" style={{color: 'rgba(255,255,255,0.75)'}}>tvoj stil rada</div>
      <h1 className="font-medium mb-12 leading-[1.02]" style={{
        fontSize: 'clamp(40px, 7.5vw, 84px)',
        letterSpacing: '-0.035em',
        color: 'white',
      }}>
        Tvoje <em className="font-display italic">jake</em><br/>strane.
      </h1>

      <div className="grid gap-3">
        {strongest.map((d, i) => (
          <div key={d.id} className="p-6 md:p-7 rounded-3xl"
            style={{
              background: 'rgba(255,255,255,0.12)',
              color: 'white',
              animation: 'jFadeUp 0.7s ease-out ' + (0.1 + i * 0.15) + 's both',
            }}>
            <div className="flex items-baseline justify-between gap-4 mb-3">
              <div className="label nums" style={{color: 'rgba(255,255,255,0.7)'}}>0{i + 1}</div>
              <div className="text-xs font-mono nums" style={{color: 'rgba(255,255,255,0.6)'}}>{d.score} / 9</div>
            </div>
            <div className="font-medium leading-tight mb-3" style={{fontSize: 'clamp(22px, 3.5vw, 32px)'}}>{d.label}</div>
            <p className="leading-relaxed" style={{
              color: 'rgba(255,255,255,0.92)',
              fontSize: 'clamp(15px, 1.5vw, 17px)',
            }}>
              {d.short}
            </p>
          </div>
        ))}
      </div>
    </StepFullBleed>
  );
}

function StepMatches({ top3, onSelect }) {
  return (
    <StepFullBleed bg="var(--bg)">
      <div className="label mb-4">tvoji putevi · upareno sa Infostud bazom</div>
      <h1 className="font-medium mb-3 leading-[1.02]" style={{
        fontSize: 'clamp(40px, 7vw, 76px)',
        letterSpacing: '-0.035em',
      }}>
        Tri pravca koja<br/><em className="font-display italic" style={{color: 'var(--accent)'}}>najbolje</em> pristaju.
      </h1>
      <p className="mb-3 max-w-2xl text-ink-2" style={{fontSize: 'clamp(15px, 1.5vw, 18px)'}}>
        Tvoj profil je upoređen sa <strong className="text-ink">hiljadama aktuelnih oglasa</strong> na Poslovima.infostud i opisima zanimanja na Startuj.infostud — ovo su tri pravca gde se interesovanja, jake strane i tržište najbolje preklapaju.
      </p>
      <p className="mb-10 max-w-2xl text-ink-3 text-sm">
        Klikni na bilo koji da odeš sa njim u dublju analizu, ili „Sledeće" za tvoju #1.
      </p>

      <div className="grid md:grid-cols-3 gap-3">
        {top3.map((c, i) => (
          <button
            key={c.id}
            onClick={() => onSelect(c.id)}
            className="surface text-left hover-lift"
            style={{
              padding: 'clamp(20px, 2.5vw, 28px)',
              cursor: 'pointer',
              background: i === 0 ? 'var(--ink)' : 'var(--surface)',
              color: i === 0 ? 'var(--surface)' : 'var(--ink)',
              borderColor: i === 0 ? 'var(--ink)' : 'var(--border)',
              animation: 'jFadeUp 0.7s ease-out ' + (0.1 + i * 0.2) + 's both',
            }}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="min-w-0 flex-1">
                <div className="label mb-2" style={{color: i === 0 ? 'rgba(255,255,255,0.55)' : 'var(--mute)'}}>
                  #{i + 1}{i === 0 ? ' · tvoja' : ''}
                </div>
                <div className="font-medium leading-tight" style={{fontSize: 'clamp(18px, 2.2vw, 24px)'}}>{c.name}</div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="font-display italic leading-none" style={{
                  fontSize: 'clamp(36px, 4.5vw, 56px)',
                  color: i === 0 ? 'white' : 'var(--accent)',
                }}>
                  {c.match.overall}
                </div>
                <div className="label" style={{
                  color: i === 0 ? 'rgba(255,255,255,0.5)' : 'var(--mute)',
                  fontSize: '10px',
                }}>POKLAPANJE</div>
              </div>
            </div>
            <p className="leading-relaxed mb-4" style={{
              color: i === 0 ? 'rgba(255,255,255,0.7)' : 'var(--ink-3)',
              fontSize: 'clamp(13px, 1.3vw, 15px)',
            }}>
              {c.short}
            </p>
            <div className="pt-4 mt-2 flex items-center gap-2 flex-wrap" style={{
              borderTop: '1px solid ' + (i === 0 ? 'rgba(255,255,255,0.15)' : 'var(--border)'),
              fontSize: '13px',
            }}>
              <span className="font-mono nums">{formatSalaryRange(c.salary)}</span>
              <span style={{color: i === 0 ? 'rgba(255,255,255,0.3)' : 'var(--mute)'}}>·</span>
              <span>{c.market.adsTotal} oglasa na Poslovima</span>
            </div>
          </button>
        ))}
      </div>
    </StepFullBleed>
  );
}

function StepDeepDive({ career, personality, interests, rank = 1 }) {
  const photo = careerPhotoUrl(career.id);
  const e = explainMatch(career, personality, interests);
  const items = [
    { label: 'Zašto ti odgovara', icon: 'sparkles', text: e.why },
    { label: 'Šta može biti izazov', icon: 'spark', text: e.challenge },
    { label: 'Sledeći konkretan korak', icon: 'arrow', text: e.next },
  ];

  return (
    <StepFullBleed bg="#0E0E0C" photo={photo} dark>
      <div className="label mb-3" style={{color: 'rgba(255,255,255,0.7)'}}>tvoja #{rank} preporuka</div>
      <h1 className="font-display italic mb-5 leading-[0.9]" style={{
        fontSize: 'clamp(56px, 11vw, 124px)',
        color: 'white',
        letterSpacing: '-0.035em',
      }}>
        {career.name}
      </h1>
      <p className="leading-snug mb-4 max-w-3xl" style={{
        color: 'rgba(255,255,255,0.95)',
        fontSize: 'clamp(18px, 2.2vw, 26px)',
      }}>{career.short}</p>
      <p className="leading-relaxed mb-10 max-w-3xl" style={{
        color: 'rgba(255,255,255,0.78)',
        fontSize: 'clamp(15px, 1.5vw, 18px)',
      }}>
        <span className="font-medium" style={{color: 'white'}}>Svaki dan:</span> {career.daily}
      </p>

      <div className="grid md:grid-cols-3 gap-3" style={{animation: 'jFadeUp 0.8s ease-out 0.3s both'}}>
        {items.map((it, i) => (
          <div key={i} className="rounded-2xl" style={{
            padding: 'clamp(20px, 2.5vw, 28px)',
            background: 'rgba(255,255,255,0.10)',
            backdropFilter: 'blur(8px)',
          }}>
            <div className="flex items-center gap-2 mb-3" style={{color: 'rgba(255,255,255,0.7)'}}>
              <Icon name={it.icon} size={14} />
              <span className="label" style={{color: 'rgba(255,255,255,0.7)'}}>{it.label}</span>
            </div>
            <p className="leading-relaxed" style={{
              color: 'white',
              fontSize: 'clamp(15px, 1.6vw, 18px)',
            }}>{it.text}</p>
          </div>
        ))}
      </div>
    </StepFullBleed>
  );
}

function StepCourses({ career }) {
  const coursesPhoto = 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=70';
  const { specific, universal } = getCoursesForCareer(career.id);

  // Coral category badge colors
  const catColor = (cat) => {
    const map = {
      'IT kursevi': '#0E2A47',
      'AI': '#7C3AED',
      'MS Office': '#0369A1',
      'Marketing': '#E5532A',
      'Soft skills': '#0F766E',
      'Psihološka ravnoteža': '#9333EA',
      'Menadžment veštine': '#0E2A47',
      'Finansije': '#15803D',
      'Prodaja': '#DC2626',
      'Jezici': '#9A3412',
      'Roditeljstvo': '#7C3AED',
      'Produktivnost': '#0F766E',
    };
    return map[cat] || '#475569';
  };

  const CourseCard = ({ course, i, compact = false }) => (
    <a
      key={course.id}
      href={course.url}
      target="_blank"
      rel="noopener"
      className="surface hover-lift block"
      style={{
        padding: compact ? '14px 16px' : '18px 20px',
        background: 'white',
        cursor: 'pointer',
        textDecoration: 'none',
        color: 'inherit',
        animation: 'jFadeUp 0.5s ease-out ' + (0.05 + i * 0.07) + 's both',
      }}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <span
          className="inline-block px-2 py-0.5 rounded-full font-medium"
          style={{
            fontSize: '10.5px',
            background: catColor(course.category) + '14',
            color: catColor(course.category),
            letterSpacing: '0.02em',
            textTransform: 'lowercase',
          }}
        >
          {course.category}
        </span>
        <Icon name="external" size={12} className="text-ink-3 flex-shrink-0 mt-1" />
      </div>
      <div className="font-medium leading-tight mb-2" style={{
        fontSize: compact ? '14.5px' : '16px',
        letterSpacing: '-0.01em',
      }}>
        {course.title}
      </div>
      <div className="text-xs text-ink-3 flex items-center gap-3 flex-wrap">
        {course.instructor && (
          <span className="flex items-center gap-1">
            <Icon name="user" size={10} /> {course.instructor}
          </span>
        )}
        {course.duration && (
          <span className="flex items-center gap-1">
            <Icon name="clock" size={10} /> {course.duration}
          </span>
        )}
      </div>
    </a>
  );

  return (
    <StepFullBleed bg="#F4E8D0" photo={coursesPhoto} photoOpacity={0.55} overlayLight>
      <div className="label mb-4">preporučene obuke</div>
      <h1 className="font-medium mb-3 leading-[1.02]" style={{
        fontSize: 'clamp(40px, 7vw, 76px)',
        letterSpacing: '-0.035em',
      }}>
        Šta <em className="font-display italic">sledeće</em><br/>da naučiš.
      </h1>
      <p className="mb-10 max-w-2xl text-ink-2" style={{fontSize: 'clamp(15px, 1.5vw, 18px)'}}>
        Obuke iz <strong>Krojačeve škole</strong> koje konkretno pomažu da kreneš ka pozivu {career.name.toLowerCase()}. Uvodna lekcija je besplatna za svaki kurs — klikni na kartice ispod.
      </p>

      {specific.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <div className="h-px flex-1 bg-ink-3 opacity-20"></div>
            <div className="text-xs uppercase tracking-wider text-ink-3 font-medium">
              specifično za {career.name.toLowerCase()}
            </div>
            <div className="h-px flex-1 bg-ink-3 opacity-20"></div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {specific.map((c, i) => <CourseCard key={c.id} course={c} i={i} />)}
          </div>
        </div>
      )}

      {universal.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="h-px flex-1 bg-ink-3 opacity-20"></div>
            <div className="text-xs uppercase tracking-wider text-ink-3 font-medium">
              korisno za svaku karijeru
            </div>
            <div className="h-px flex-1 bg-ink-3 opacity-20"></div>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
            {universal.map((c, i) => <CourseCard key={c.id} course={c} i={specific.length + i} compact />)}
          </div>
        </div>
      )}
    </StepFullBleed>
  );
}

function StepFaculties({ career }) {
  const facultiesPhoto = 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=70';
  const faculties = getFacultiesForCareer(career.id);
  if (faculties.length === 0) return null;

  return (
    <StepFullBleed bg="#0E2A47" photo={facultiesPhoto} photoOpacity={0.35} dark>
      <div className="label mb-4" style={{color: 'rgba(255,255,255,0.55)'}}>fakulteti i škole</div>
      <h1 className="font-medium mb-3 leading-[1.02]" style={{
        fontSize: 'clamp(40px, 7vw, 76px)',
        letterSpacing: '-0.035em',
      }}>
        Koji <em className="font-display italic">fakultet</em><br/>da upišem?
      </h1>
      <p className="mb-10 max-w-2xl" style={{fontSize: 'clamp(15px, 1.5vw, 18px)', color: 'rgba(255,255,255,0.75)'}}>
        Programi i ustanove koje vode ka pozivu {career.name.toLowerCase()}. Klikni na karticu za detalje o prijemnom, smerovima i iskustvima studenata na Startuj.infostud.
      </p>

      <div className="grid sm:grid-cols-2 gap-3 mb-8">
        {faculties.map((f, i) => (
          <a
            key={i}
            href={f.url}
            target="_blank" rel="noopener"
            className="surface hover-lift block"
            style={{
              padding: '18px 20px',
              background: 'white',
              color: '#1A1A1A',
              cursor: 'pointer',
              textDecoration: 'none',
              animation: 'jFadeUp 0.5s ease-out ' + (0.05 + i * 0.08) + 's both',
            }}
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <span
                className="inline-block px-2 py-0.5 rounded-full font-medium"
                style={{
                  fontSize: '10.5px',
                  background: f.type.startsWith('Držav') ? '#15803D14' : '#E5532A14',
                  color: f.type.startsWith('Držav') ? '#15803D' : '#E5532A',
                  letterSpacing: '0.02em',
                }}
              >
                {f.type} · {f.city}
              </span>
              <Icon name="external" size={12} className="text-ink-3 flex-shrink-0 mt-1" />
            </div>
            <div className="font-medium leading-tight mb-1" style={{fontSize: '16.5px', letterSpacing: '-0.01em'}}>
              {f.name}
            </div>
            <div className="text-sm text-ink-2">{f.program}</div>
          </a>
        ))}
      </div>

      <a
        href={ALL_PROGRAMS_URL}
        target="_blank" rel="noopener"
        className="inline-flex items-center gap-2 text-sm font-medium"
        style={{color: 'rgba(255,255,255,0.85)', textDecoration: 'underline', textUnderlineOffset: '3px'}}
      >
        Istraži sve studijske programe u Srbiji <Icon name="external" size={12} />
      </a>
    </StepFullBleed>
  );
}

function StepSalary({ career }) {
  const s = career.salary;
  const salaryPhoto = 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=70';
  return (
    <StepFullBleed bg="#15803D" photo={salaryPhoto} photoOpacity={0.55} dark>
      <div className="label mb-6" style={{color: 'rgba(255,255,255,0.7)'}}>plata · mesečno neto · u Srbiji</div>

      <div className="mb-10" style={{animation: 'jFadeUp 0.6s ease-out both'}}>
        <p className="font-medium mb-2" style={{
          color: 'rgba(255,255,255,0.95)',
          fontSize: 'clamp(20px, 2.5vw, 32px)',
        }}>
          Raspon je
        </p>
        <div className="font-mono nums font-medium" style={{
          color: 'white',
          fontSize: 'clamp(28px, 5vw, 56px)',
        }}>
          {formatRSD(s.min)} – {formatRSD(s.max)} RSD
        </div>
      </div>

      <div style={{animation: 'jFadeUp 0.8s ease-out 0.3s both'}}>
        <p className="mb-2" style={{
          color: 'rgba(255,255,255,0.85)',
          fontSize: 'clamp(16px, 2vw, 22px)',
        }}>
          Prosečno
        </p>
        <h1 className="font-display italic leading-[0.88] mb-2" style={{
          color: 'white',
          fontSize: 'clamp(80px, 18vw, 220px)',
          letterSpacing: '-0.04em',
        }}>
          <AnimatedNumber value={s.avg} formatter={n => n.toLocaleString('sr-RS')} />
        </h1>
        <p className="mb-10" style={{
          color: 'rgba(255,255,255,0.9)',
          fontSize: 'clamp(16px, 2vw, 22px)',
        }}>
          RSD za {career.name.toLowerCase()}
        </p>
      </div>

      <div className="flex items-center gap-3 flex-wrap" style={{
        color: 'rgba(255,255,255,0.75)',
        fontSize: 'clamp(13px, 1.4vw, 16px)',
      }}>
        <span>Izvor:</span>
        <a href={poslovi_salaryUrl(career)} target="_blank" rel="noopener" className="underline" style={{color: 'white'}}>
          Poslovi.infostud · plate po pozicijama, 2025
        </a>
      </div>
    </StepFullBleed>
  );
}

function StepMarket({ career }) {
  const marketPhoto = 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=70';
  return (
    <StepFullBleed bg="#1E3A8A" photo={marketPhoto} photoOpacity={0.55} dark>
      <div className="label mb-4" style={{color: 'rgba(255,255,255,0.7)'}}>tržište rada · 2025</div>
      <h1 className="font-medium mb-12 leading-[1.02]" style={{
        color: 'white',
        fontSize: 'clamp(40px, 7vw, 80px)',
        letterSpacing: '-0.035em',
      }}>
        Koliko ima<br/><em className="font-display italic" style={{color: '#FCDE5A'}}>otvorenih oglasa</em>.
      </h1>

      <div className="grid md:grid-cols-3 gap-3 mb-10">
        <div className="rounded-3xl" style={{padding: 'clamp(24px, 3vw, 36px)', background: 'rgba(255,255,255,0.12)', animation: 'jFadeUp 0.6s ease-out 0.1s both'}}>
          <div className="font-display italic" style={{fontSize: 'clamp(56px, 8vw, 96px)', color: 'white', lineHeight: 1}}>
            <AnimatedNumber value={career.market.adsTotal} />
          </div>
          <div className="mt-3 font-medium" style={{color: 'rgba(255,255,255,0.85)', fontSize: 'clamp(15px, 1.5vw, 18px)'}}>oglasa ukupno</div>
        </div>
        <div className="rounded-3xl" style={{padding: 'clamp(24px, 3vw, 36px)', background: '#FCDE5A', color: 'var(--ink)', animation: 'jFadeUp 0.6s ease-out 0.25s both'}}>
          <div className="font-display italic" style={{fontSize: 'clamp(56px, 8vw, 96px)', lineHeight: 1}}>
            <AnimatedNumber value={career.market.adsYoung} />
          </div>
          <div className="mt-3 font-medium" style={{fontSize: 'clamp(15px, 1.5vw, 18px)'}}>za prvi posao</div>
        </div>
        <div className="rounded-3xl" style={{padding: 'clamp(24px, 3vw, 36px)', background: 'rgba(255,255,255,0.12)', animation: 'jFadeUp 0.6s ease-out 0.4s both'}}>
          <div className="font-display italic" style={{fontSize: 'clamp(56px, 8vw, 96px)', color: 'white', lineHeight: 1}}>
            <AnimatedNumber value={career.market.competition} />
            <span style={{fontSize: '0.4em'}}>×</span>
          </div>
          <div className="mt-3 font-medium" style={{color: 'rgba(255,255,255,0.85)', fontSize: 'clamp(15px, 1.5vw, 18px)'}}>kandidata po oglasu</div>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        <a href={poslovi_searchUrl(career)} target="_blank" rel="noopener" className="btn" style={{background: 'white', color: 'var(--ink)', padding: '14px 22px'}}>
          <Icon name="building" size={14} /> Otvori oglase <Icon name="external" size={12} />
        </a>
        <a href={startuj_firstJobUrl(career)} target="_blank" rel="noopener" className="btn" style={{
          background: 'rgba(255,255,255,0.15)', color: 'white', padding: '14px 22px',
          border: '1px solid rgba(255,255,255,0.2)',
        }}>
          <Icon name="sparkles" size={14} /> Prvi posao <Icon name="external" size={12} />
        </a>
      </div>
    </StepFullBleed>
  );
}

// City coordinates within 400x500 viewBox of Serbia map.
// Derived from real lat/lng via same transform used for SERBIA_OUTLINE_PATH below.
const CITY_COORDS = {
  'Beograd':           { x: 162, y: 182 },  // 44.81°N 20.46°E
  'Novi Sad':          { x: 110, y: 145 },  // 45.26°N 19.85°E
  'Niš':               { x: 283, y: 308 },  // 43.32°N 21.90°E
  'Kragujevac':        { x: 200, y: 249 },  // 44.02°N 20.92°E
  'Subotica':          { x: 93, y: 74 },    // 46.10°N 19.65°E
  'Pančevo':           { x: 177, y: 178 },  // 44.87°N 20.65°E
  'Zrenjanin':         { x: 156, y: 135 },  // 45.38°N 20.40°E
  'Čačak':             { x: 152, y: 260 },  // 43.89°N 20.35°E
  'Kraljevo':          { x: 181, y: 273 },  // 43.73°N 20.69°E
  'Užice':             { x: 109, y: 262 },  // 43.86°N 19.84°E
  'Kruševac':          { x: 235, y: 286 },  // 43.58°N 21.33°E
  'Leskovac':          { x: 287, y: 336 },  // 42.99°N 21.95°E
  'Vranje':            { x: 283, y: 373 },  // 42.55°N 21.90°E
  'Zlatibor':          { x: 98, y: 276 },   // 43.70°N 19.70°E
  'Kopaonik':          { x: 193, y: 311 },  // 43.28°N 20.83°E
  'Sremski Karlovci':  { x: 117, y: 150 },  // 45.20°N 19.93°E
  'Manji gradovi':     { x: 180, y: 240 },
  'Ostali gradovi':    { x: 180, y: 240 },
  'Ostali':            { x: 180, y: 240 },
};

// Serbia outline — REAL geographic data from public GeoJSON
// (Al-bambino/CountriesGeoJSON, Natural Earth source, Kosovo as integral part).
// Original 758 vertices simplified via Douglas-Peucker (epsilon=0.04) to 114
// points. Captures: wide Vojvodina top, Subotica N tip, Banat NE bulge,
// Iron Gates/Đerdap notch, Pirot SE extreme, narrow Kosovo south reaching
// Macedonian border, Drina river W, Bačka NW.
const SERBIA_OUTLINE_PATH = 'M 68 185 L 49 208 L 51 216 L 46 218 L 91 249 L 82 255 L 59 250 L 83 280 L 79 287 L 60 284 L 58 295 L 76 302 L 96 321 L 109 327 L 119 325 L 133 337 L 152 342 L 152 349 L 146 353 L 124 357 L 132 364 L 129 372 L 145 392 L 162 398 L 168 405 L 174 433 L 185 430 L 191 412 L 217 402 L 225 411 L 234 410 L 240 399 L 254 398 L 254 392 L 262 398 L 317 387 L 322 394 L 329 391 L 338 378 L 328 371 L 333 356 L 327 350 L 339 344 L 353 344 L 375 323 L 355 303 L 336 296 L 321 267 L 325 251 L 343 246 L 342 237 L 348 229 L 335 222 L 329 211 L 355 203 L 326 191 L 316 195 L 306 210 L 301 210 L 291 197 L 259 195 L 253 186 L 241 185 L 237 178 L 254 175 L 237 165 L 245 163 L 250 152 L 225 145 L 222 139 L 208 139 L 196 127 L 187 126 L 192 121 L 187 115 L 192 101 L 181 103 L 170 90 L 165 92 L 152 83 L 145 72 L 131 67 L 107 72 L 86 68 L 64 84 L 47 79 L 45 85 L 28 91 L 30 94 L 25 98 L 32 100 L 26 102 L 37 104 L 31 106 L 37 107 L 32 107 L 37 111 L 30 119 L 47 124 L 38 126 L 41 131 L 36 135 L 76 150 L 54 150 L 51 156 L 46 155 L 47 165 L 43 168 L 52 170 L 37 175 L 40 179 L 64 174 L 70 177 L 68 185 Z';

function SerbiaMap({ cities, accent = '#FCDE5A', maxSize = 50 }) {
  const mappable = cities.filter(c => CITY_COORDS[c.city]);
  const maxShare = mappable.length > 0 ? Math.max(...mappable.map(c => c.share || 1)) : 1;

  return (
    <svg viewBox="0 0 400 500" className="w-full h-auto" style={{maxWidth: '420px'}}>
      {/* Serbia outline (real geographic shape, includes Kosovo i Metohija) */}
      <path
        d={SERBIA_OUTLINE_PATH}
        fill="rgba(255,255,255,0.06)"
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Cities — smallest first, largest on top */}
      {[...mappable]
        .sort((a, b) => (a.share || 0) - (b.share || 0))
        .map((c, i) => {
          const coords = CITY_COORDS[c.city];
          const share = c.share || 1;
          const radius = Math.max(10, (share / maxShare) * maxSize);
          return (
            <g key={c.city} style={{ animation: 'jFadeUp 0.6s ease-out ' + (0.1 + i * 0.1) + 's both' }}>
              <circle cx={coords.x} cy={coords.y} r={radius} fill={accent} opacity="0.3" />
              <circle cx={coords.x} cy={coords.y} r={radius * 0.55} fill={accent} />
              <text
                x={coords.x + radius + 6}
                y={coords.y - 2}
                fill="white"
                fontSize="13"
                fontFamily="Onest"
                fontWeight="600"
              >
                {c.city}
              </text>
              <text
                x={coords.x + radius + 6}
                y={coords.y + 14}
                fill="rgba(255,255,255,0.65)"
                fontSize="11"
                fontFamily="JetBrains Mono"
              >
                {c.share}%
              </text>
            </g>
          );
        })}
    </svg>
  );
}

function StepLocations({ career }) {
  return (
    <StepFullBleed bg="#0F172A" dark>
      <div className="label mb-4" style={{color: 'rgba(255,255,255,0.7)'}}>lokacije · gde se najviše zapošljava</div>
      <h1 className="font-medium mb-10 leading-[1.02]" style={{
        color: 'white',
        fontSize: 'clamp(40px, 7vw, 76px)',
        letterSpacing: '-0.035em',
      }}>
        Gde je <em className="font-display italic" style={{color: '#FCDE5A'}}>najviše</em><br/>posla u Srbiji?
      </h1>

      <div className="grid md:grid-cols-[1.3fr,1fr] gap-8 md:gap-10 items-center">
        <div className="flex justify-center">
          <SerbiaMap cities={career.topCities} accent="#FCDE5A" maxSize={48} />
        </div>
        <div className="space-y-3" style={{animation: 'jFadeUp 0.7s ease-out 0.3s both'}}>
          {career.topCities.map((c, i) => (
            <div key={c.city} className="flex items-baseline justify-between gap-3 pb-3 border-b" style={{borderColor: 'rgba(255,255,255,0.1)'}}>
              <div>
                <div className="label nums" style={{color: 'rgba(255,255,255,0.6)'}}>0{i + 1}</div>
                <div className="font-medium" style={{color: 'white', fontSize: 'clamp(17px, 2vw, 22px)'}}>{c.city}</div>
              </div>
              <div className="font-display italic" style={{fontSize: 'clamp(28px, 4vw, 40px)', color: '#FCDE5A', lineHeight: 1}}>
                {c.share}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </StepFullBleed>
  );
}

// Known Serbian employer → domain mapping for Google Favicon API
const KNOWN_LOGOS = {
  // IT / Software
  'Endava': 'endava.com', 'EPAM': 'epam.com', 'Microsoft DC': 'microsoft.com',
  'Nordeus': 'nordeus.com', 'Wargaming': 'wargaming.com', 'Levi9': 'levi9.com',
  'Vega IT': 'vegait.rs', 'NCR': 'ncr.com', 'HTEC': 'htecgroup.com',
  'Devtech': 'devtechgroup.com', 'Holycode': 'holycode.com',
  
  // Health
  'KCS Beograd': 'kcs.ac.rs', 'KCS': 'kcs.ac.rs', 'KCV Novi Sad': 'kcv.rs',
  'Bel Medic': 'belmedic.com', 'MediGroup': 'medigroup.rs', 'Euromedik': 'euromedik.rs',
  'Klinika Re-Med': 'remed.rs', 'Institut za javno zdravlje': 'batut.org.rs',
  
  // Big 4 / Consulting
  'Deloitte': 'deloitte.com', 'PwC': 'pwc.com', 'EY': 'ey.com', 'KPMG': 'kpmg.com',
  'TPA': 'tpa-group.com', 'Mazars': 'mazars.rs',
  
  // Retail / FMCG
  'Delhaize Srbija': 'delhaize.com', 'Mercator-S': 'mercator-s.rs',
  'Coca-Cola HBC': 'coca-colahellenic.com', 'Carlsberg': 'carlsbergsrbija.rs',
  'Atlantic Grupa': 'atlanticgrupa.com', 'IDEA': 'idea.rs', 'Lidl': 'lidl.rs',
  'Pepsi': 'pepsico.com',
  
  // Telco
  'Telekom Srbija': 'mts.rs', 'A1 Srbija': 'a1.rs',
  
  // Logistics
  'DHL Srbija': 'dhl.com', 'FedEx': 'fedex.com', 'Maersk': 'maersk.com',
  'Milšped': 'milsped.com', 'Schenker': 'dbschenker.com', 'Kuehne+Nagel': 'kuehne-nagel.com',
  'MD International': 'mdinternational.rs', 'GLS': 'gls-serbia.com',
  'D Express': 'dexpress.rs', 'Bex': 'bex.rs', 'Pošta Srbije': 'posta.rs',
  'Železnice Srbije': 'srbcargo.rs', 'Lagermax': 'lagermax.com',
  
  // Industry / Manufacturing
  'FCA Srbija (Kragujevac)': 'stellantis.com', 'MIN Niš': 'mininfo.rs',
  'Yura Corporation': 'yura.co.kr', 'Continental': 'continental.com', 'Bosch': 'bosch.com',
  'Tigar Tyres': 'tigartyres.com', 'Tigar': 'tigar.com', 'Simpo': 'simpo.rs',
  'NIS': 'nis.eu', 'EPS': 'eps.rs', 'Energoprojekt': 'energoprojekt.rs',
  'Schneider Electric': 'schneider-electric.com', 'Siemens': 'siemens.com',
  'ABB': 'abb.com', 'Strabag': 'strabag.com', 'Delta Holding': 'deltaholding.com',
  'Mašinoprojekt': 'masinoprojekt.rs', 'Brodogradilište Apatin': 'brodogradiliste-apatin.rs',
  'Forma Ideale': 'forma-ideale.rs',
  
  // Auto retail
  'Star Import (BMW)': 'bmw.com', 'Toyota Beograd': 'toyota.rs', 'Hyundai Auto Beograd': 'hyundai.rs',
  'Astra': 'astra.rs',
  
  // Pharma
  'Hemofarm': 'hemofarm.com', 'Galenika': 'galenika.rs', 'Apoteke Galenika': 'galenika.rs',
  'Phoenix Pharma': 'phoenixgroup.rs', 'Eko Apoteka': 'ekoapoteka.rs',
  
  // Banking
  'Banca Intesa': 'bancaintesa.rs', 'OTP Banka': 'otpbanka.rs',
  'Erste Bank': 'erstebank.rs', 'NLB Komercijalna banka': 'nlbkomb.rs',
  'UniCredit Bank': 'unicreditbank.rs', 'Raiffeisen': 'raiffeisenbank.rs',
  
  // Marketing / Creative agencies
  'McCann': 'mccann.com', 'Communis': 'communis.rs', 'Saatchi & Saatchi': 'saatchi.com',
  'Direct Media': 'directmedia.rs',
  
  // NGO / Social
  'Crveni krst Srbije': 'redcross.org.rs', 'Caritas Srbija': 'caritas.rs',
  'SOS Dečija sela': 'sos-decijasela.rs',
  
  // Culture
  'KCB': 'kcbeograd.rs', 'SKC': 'skc.org.rs', 'MSU': 'msub.org.rs', 'Bitef': 'bitef.rs',
  'Muzej istorije Jugoslavije': 'muzej-jugoslavije.org',
  'Kulturni centar Novi Sad': 'kcns.org.rs',
  
  // Hospitality
  'Square Nine': 'squarenine.rs', 'Crowne Plaza': 'crowneplaza.com',
  'Hyatt Regency': 'hyatt.com', 'Marriott': 'marriott.com', 'Hilton': 'hilton.com',
  'IH Beograd': 'ihbeograd.com', 'Mladost Hoteli': 'mladosthoteli.rs',
  
  // Beauty / Personal
  'Toni & Guy Srbija': 'toniandguy.com',
  
  // Legal
  'BDK Advokati': 'bdkadvokati.com', 'Karanović Partners': 'karanovicpartners.com',
  'JPM': 'jpm.law', 'Schoenherr': 'schoenherr.eu',
  
  // Education
  'Singidunum': 'singidunum.ac.rs', 'Megatrend': 'megatrend.edu.rs',
  'EDUCONS': 'educons.edu.rs', 'BU': 'bg.ac.rs', 'UNS': 'uns.ac.rs',
  
  // Media
  'RTS': 'rts.rs', 'N1': 'n1info.rs', 'Insajder': 'insajder.net',
  'Politika': 'politika.rs', 'Blic': 'blic.rs', 'Danas': 'danas.rs',
  'Nova S': 'nova.rs',
  
  // Government / Public
  'MUP Srbije': 'mup.gov.rs', 'MUP Srbije — SVS': 'mup.gov.rs',
  'Beogradski vodovod': 'bvk.rs', 'JKP "Vodovod"': 'bvk.rs',
  
  // Security
  'G4S': 'g4s.com', 'Securitas Srbija': 'securitas.com',
  
  // Fashion / Lifestyle
  'Diesel': 'diesel.com',
};

function EmployerLogo({ name }) {
  const [imgError, setImgError] = useState(false);
  const domain = KNOWN_LOGOS[name];
  const logoUrl = domain ? 'https://www.google.com/s2/favicons?domain=' + domain + '&sz=128' : null;

  // Generate consistent color from name hash
  const hash = name.split('').reduce((a, c) => ((a * 31) + c.charCodeAt(0)) | 0, 0);
  const hue = Math.abs(hash) % 360;
  const bg = 'hsl(' + hue + ', 45%, 50%)';

  const initials = name.replace(/[()]/g, '').split(/[\s\-+]+/).filter(w => w).slice(0, 2).map(w => w[0].toUpperCase()).join('');

  const showImage = logoUrl && !imgError;

  return (
    <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 overflow-hidden" style={{
      background: showImage ? 'white' : bg,
      border: showImage ? '1px solid var(--border)' : 'none',
      color: 'white',
    }}>
      {showImage ? (
        <img
          src={logoUrl}
          alt={name}
          className="w-full h-full object-contain"
          style={{padding: '6px'}}
          onError={() => setImgError(true)}
        />
      ) : (
        <span className="font-bold" style={{fontSize: '15px'}}>{initials || '·'}</span>
      )}
    </div>
  );
}

function StepEmployers({ career }) {
  const employersPhoto = 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=70';
  return (
    <StepFullBleed bg="#F4E8D0" photo={employersPhoto} photoOpacity={0.62} overlayLight>
      <div className="label mb-4">poslodavci u Srbiji</div>
      <h1 className="font-medium mb-3 leading-[1.02]" style={{
        fontSize: 'clamp(40px, 7vw, 76px)',
        letterSpacing: '-0.035em',
      }}>
        Gde <em className="font-display italic">tačno</em><br/>radiš.
      </h1>
      <p className="mb-10 max-w-2xl text-ink-2" style={{fontSize: 'clamp(15px, 1.5vw, 18px)'}}>
        Kompanije koje najčešće zapošljavaju za poziciju {career.name.toLowerCase()}. Klikni na bilo koju da odeš direktno na Poslovi.infostud.
      </p>

      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
        {career.topEmployers.map((name, i) => (
          <a
            key={i}
            href={'https://poslovi.infostud.com/poslovi-pretraga?keyword=' + encodeURIComponent(name)}
            target="_blank" rel="noopener"
            className="surface hover-lift flex items-center gap-4"
            style={{
              padding: '16px 18px',
              background: 'white',
              cursor: 'pointer',
              animation: 'jFadeUp 0.5s ease-out ' + (0.05 + i * 0.08) + 's both',
            }}
          >
            <EmployerLogo name={name} />
            <div className="flex-1 min-w-0">
              <div className="font-medium leading-tight truncate" style={{fontSize: '15px'}}>{name}</div>
              <div className="text-xs text-ink-3 flex items-center gap-1 mt-1">
                Otvori na Poslovima <Icon name="external" size={10} />
              </div>
            </div>
          </a>
        ))}
      </div>
    </StepFullBleed>
  );
}

function lifestyleIcon(text) {
  const t = text.toLowerCase();
  if (t.includes('smen') || t.includes('noćn')) return 'clock';
  if (t.includes('fizič')) return 'building';
  if (t.includes('remot') || t.includes('hibri')) return 'spark';
  if (t.includes('vikend')) return 'clock';
  if (t.includes('ljud') || t.includes('socijal')) return 'user';
  if (t.includes('stab')) return 'check';
  if (t.includes('putovanj') || t.includes('teren')) return 'arrow';
  if (t.includes('kreativ')) return 'sparkles';
  if (t.includes('stres') || t.includes('pritisak') || t.includes('rok')) return 'spark';
  if (t.includes('plate') || t.includes('plata')) return 'coin';
  if (t.includes('standardno')) return 'clock';
  return 'dot';
}

function StepLifestyle({ career }) {
  const lifestylePhoto = 'https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=70';
  return (
    <StepFullBleed bg="#FBE9DF" photo={lifestylePhoto} photoOpacity={0.62} overlayLight>
      <div className="label mb-4">lifestyle · život uz ovaj posao</div>
      <h1 className="font-medium mb-3 leading-[1.02]" style={{
        fontSize: 'clamp(40px, 7vw, 76px)',
        letterSpacing: '-0.035em',
      }}>
        Kako <em className="font-display italic" style={{color: '#E5532A'}}>izgleda</em><br/>tvoj dan.
      </h1>
      <p className="mb-12 max-w-2xl text-ink-2" style={{fontSize: 'clamp(15px, 1.5vw, 18px)'}}>
        Realan život uz poziciju {career.name.toLowerCase()} — radno vreme, fizički zahtevi, balans.
      </p>

      <div className="grid sm:grid-cols-2 gap-3">
        {career.lifestyle.map((tag, i) => (
          <div
            key={i}
            className="rounded-2xl flex items-center gap-4"
            style={{
              padding: '18px 20px',
              background: 'white',
              animation: 'jFadeUp 0.5s ease-out ' + (0.05 + i * 0.08) + 's both',
            }}
          >
            <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{background: '#FBE9DF', color: '#E5532A'}}>
              <Icon name={lifestyleIcon(tag)} size={20} />
            </div>
            <div className="font-medium" style={{fontSize: '16px'}}>{tag}</div>
          </div>
        ))}
      </div>
    </StepFullBleed>
  );
}

// Plan: shared base
function StepPlanGeneric({ period, title, sub, items, color, soft, career }) {
  const [checked, setChecked] = useState({});
  return (
    <StepFullBleed bg={soft}>
      <div className="label mb-4">tvoj akcioni plan · {career.name.toLowerCase()}</div>
      <div className="flex items-baseline gap-4 mb-3 flex-wrap">
        <h1 className="font-display italic leading-[0.85]" style={{
          fontSize: 'clamp(96px, 18vw, 220px)',
          color: color,
          letterSpacing: '-0.04em',
        }}>
          {period}
        </h1>
        <div className="pb-3">
          <div className="font-medium leading-tight" style={{fontSize: 'clamp(22px, 3vw, 32px)'}}>{title}</div>
          <div className="text-base md:text-lg text-ink-2 mt-1">{sub}</div>
        </div>
      </div>
      <p className="mb-10 max-w-2xl text-ink-2" style={{fontSize: 'clamp(15px, 1.5vw, 18px)'}}>
        {items.length > 0 ? 'Konkretni koraci. Označi šta si započeo/la.' : 'Za ovaj period fokus je na drugim koracima — možeš se direktno baciti na sledeći period.'}
      </p>

      <div className="space-y-3">
        {items.length === 0 && (
          <div className="rounded-2xl p-7" style={{background: 'white', textAlign: 'center'}}>
            <p className="text-ink-3 italic">Ovaj period je prazan za ovo zanimanje.</p>
          </div>
        )}
        {items.map((item, i) => {
          const done = checked[i];
          return (
            <button
              key={i}
              onClick={() => setChecked(c => ({...c, [i]: !c[i]}))}
              className="w-full text-left flex gap-4 rounded-2xl transition-all"
              style={{
                padding: '20px 22px',
                background: done ? 'white' : 'rgba(255,255,255,0.7)',
                border: '1px solid ' + (done ? color : 'rgba(0,0,0,0.08)'),
                cursor: 'pointer',
                animation: 'jFadeUp 0.5s ease-out ' + (0.1 + i * 0.1) + 's both',
              }}
            >
              <div className="w-6 h-6 mt-0.5 flex-shrink-0 rounded-md flex items-center justify-center"
                style={{
                  background: done ? color : 'transparent',
                  border: '2px solid ' + (done ? color : 'rgba(0,0,0,0.2)'),
                }}>
                {done && <Icon name="check" size={14} className="text-white" />}
              </div>
              <span className="leading-relaxed" style={{
                fontSize: 'clamp(15px, 1.6vw, 18px)',
                textDecoration: done ? 'line-through' : 'none',
                color: done ? 'var(--ink-2)' : 'var(--ink)',
              }}>
                {item}
              </span>
            </button>
          );
        })}
      </div>
    </StepFullBleed>
  );
}

function StepPlan30({ career }) {
  const items = [...(career.mapStages.now || []), ...((career.mapStages.explore || []).slice(0, 1))];
  return <StepPlanGeneric period="30" title="Prvi mesec" sub="upoznavanje i istraživanje" items={items} color="#15803D" soft="#E0F2E3" career={career} />;
}

function StepPlan90({ career }) {
  const items = [...((career.mapStages.explore || []).slice(1)), ...((career.mapStages.learn || []).slice(0, 1))];
  return <StepPlanGeneric period="90" title="Do tri meseca" sub="prva praksa, kursevi, mreža kontakata" items={items} color="#0E7490" soft="#D9EBEF" career={career} />;
}

function StepPlan365({ career }) {
  const items = [...((career.mapStages.learn || []).slice(1)), ...((career.mapStages.first || []).slice(0, 1))];
  return <StepPlanGeneric period="365" title="Za godinu dana" sub="ozbiljan korak ka karijeri" items={items} color="#1E3A8A" soft="#DEE5F4" career={career} />;
}

function StepOutro({ archetype, onOpen }) {
  return (
    <StepFullBleed bg={archetype.color} dark narrow>
      <div className="text-center">
        <div className="relative inline-block mb-8" style={{animation: 'jFadeUp 0.8s ease-out both'}}>
          <ArchetypeIllustration archetype={{...archetype, color: 'rgba(255,255,255,0.3)'}} size={180} />
          <div className="absolute -top-2 -right-4" style={{color: 'rgba(255,255,255,0.95)'}}>
            <Icon name="sparkles" size={36} />
          </div>
          <div className="absolute top-6 -left-8" style={{color: 'rgba(255,255,255,0.7)'}}>
            <Icon name="sparkles" size={22} />
          </div>
          <div className="absolute -bottom-2 right-6" style={{color: 'rgba(255,255,255,0.8)'}}>
            <Icon name="spark" size={26} />
          </div>
        </div>

        <div className="label mb-3" style={{color: 'rgba(255,255,255,0.75)'}}>kraj putovanja</div>
        <h1 className="font-medium leading-[1] mb-8" style={{
          color: 'white',
          fontSize: 'clamp(48px, 10vw, 120px)',
          letterSpacing: '-0.04em',
          animation: 'jFadeUp 0.7s ease-out 0.2s both',
        }}>
          Spreman/a si,<br/>
          <em className="font-display italic">{archetype.name}</em>.
        </h1>
        <p className="leading-relaxed mb-10 max-w-xl mx-auto" style={{
          color: 'rgba(255,255,255,0.9)',
          fontSize: 'clamp(16px, 2vw, 22px)',
          animation: 'jFadeUp 0.7s ease-out 0.4s both',
        }}>
          U dashboardu imaš ceo profil sa svim preporukama, platama, gradovima i akcionim planovima. Vraćaj se kad god treba — profil je sačuvan.
        </p>
        <button onClick={onOpen} className="btn" style={{
          padding: '18px 32px', fontSize: '17px',
          background: 'white', color: 'var(--ink)',
          animation: 'jFadeUp 0.7s ease-out 0.55s both',
        }}>
          Otvori dashboard <Icon name="arrow" size={18} />
        </button>
        <p className="text-xs mt-12 max-w-md mx-auto leading-relaxed" style={{color: 'rgba(255,255,255,0.6)'}}>
          Sve preporuke su polazna tačka za razgovor — sa sobom, sa savetnikom, sa nekim ko radi posao koji te zanima. Ne odluka.
        </p>
      </div>
    </StepFullBleed>
  );
}

// ================================================================
// === SCREEN: Results Journey =====================================
// ================================================================

function ResultsJourney({ personality, interests, onOpenDashboard }) {
  const [step, setStep] = useState(0);
  const ranked = useMemo(() => rankCareers(personality, interests), [personality, interests]);
  const archetype = useMemo(() => computeArchetype(personality, interests), [personality, interests]);
  const top3 = ranked.slice(0, 3);
  const [focusCareerId, setFocusCareerId] = useState(top3[0]?.id);
  const focusCareer = ranked.find(c => c.id === focusCareerId) || top3[0];

  const stepDefs = [
    { id: 'intro', el: <StepIntro onAuto={() => setStep(1)} /> },
    { id: 'archetype', el: <StepArchetype archetype={archetype} /> },
    { id: 'interests', el: <StepInterests interests={interests} /> },
    { id: 'strengths', el: <StepStrengths personality={personality} /> },
    { id: 'matches', el: <StepMatches top3={top3} onSelect={(id) => { setFocusCareerId(id); setStep(5); }} /> },
    { id: 'deepdive', el: <StepDeepDive career={top3[0]} personality={personality} interests={interests} rank={1} /> },
    { id: 'deepdive2', el: <StepDeepDive career={top3[1]} personality={personality} interests={interests} rank={2} /> },
    { id: 'deepdive3', el: <StepDeepDive career={top3[2]} personality={personality} interests={interests} rank={3} /> },
    { id: 'courses', el: <StepCourses career={focusCareer} /> },
    ...(getFacultiesForCareer(focusCareer.id).length > 0
      ? [{ id: 'faculties', el: <StepFaculties career={focusCareer} /> }]
      : []),
    { id: 'salary', el: <StepSalary career={focusCareer} /> },
    { id: 'market', el: <StepMarket career={focusCareer} /> },
    { id: 'locations', el: <StepLocations career={focusCareer} /> },
    { id: 'employers', el: <StepEmployers career={focusCareer} /> },
    { id: 'lifestyle', el: <StepLifestyle career={focusCareer} /> },
    { id: 'plan30', el: <StepPlan30 career={focusCareer} /> },
    { id: 'plan90', el: <StepPlan90 career={focusCareer} /> },
    { id: 'plan365', el: <StepPlan365 career={focusCareer} /> },
    { id: 'outro', el: <StepOutro archetype={archetype} onOpen={onOpenDashboard} /> },
  ];
  const total = stepDefs.length;
  const isLast = step === total - 1;

  const next = () => { if (isLast) onOpenDashboard(); else setStep(s => Math.min(total - 1, s + 1)); };
  const prev = () => setStep(s => Math.max(0, s - 1));

  useEffect(() => { window.scrollTo(0, 0); }, [step]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft' || e.key === 'Backspace') { e.preventDefault(); prev(); }
      else if (e.key === 'Escape') { e.preventDefault(); onOpenDashboard(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, isLast]);

  return (
    <div>
      <JourneyChrome step={step} total={total} onPrev={prev} onNext={next} onSkip={onOpenDashboard} isLast={isLast} />
      <div key={step}>{stepDefs[step].el}</div>
    </div>
  );
}

// ================================================================
// === SCREEN: Results dashboard (full view) ======================
// ================================================================

function ResultsDashboard({ personality, interests, onRestart, onReplayJourney }) {
  const ranked = useMemo(() => rankCareers(personality, interests), [personality, interests]);
  const top3 = ranked.slice(0, 3);
  const top5 = ranked.slice(0, 5);
  const [selectedId, setSelectedId] = useState(top3[0]?.id);
  const [mode, setMode] = useState('user');
  const selected = ranked.find(c => c.id === selectedId) || top3[0];
  const narrative = generateNarrative(personality);
  const archetype = useMemo(() => computeArchetype(personality, interests), [personality, interests]);

  useEffect(() => {
    if (!ranked.find(c => c.id === selectedId)) setSelectedId(ranked[0]?.id);
  }, [ranked]);

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-12 pt-8 pb-24 animate-in">

      {/* Top bar */}
      <div className="flex items-center justify-between mb-12 pb-6 border-b border-line no-print">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{background: 'var(--ink)', color: 'var(--surface)'}}>
            <Icon name="spark" size={16} />
          </div>
          <div className="font-medium text-[15px]">Moj put</div>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-xl" style={{background: 'var(--surface-2)'}}>
          <button onClick={() => setMode('user')} className="btn"
            style={{
              background: mode === 'user' ? 'var(--surface)' : 'transparent',
              color: 'var(--ink)',
              padding: '7px 14px',
              fontSize: '13px',
              border: mode === 'user' ? '1px solid var(--border)' : 'none',
              borderRadius: '8px',
            }}>
            <Icon name="user" size={13} /> Korisnik
          </button>
          <button onClick={() => setMode('counselor')} className="btn"
            style={{
              background: mode === 'counselor' ? 'var(--surface)' : 'transparent',
              color: 'var(--ink)',
              padding: '7px 14px',
              fontSize: '13px',
              border: mode === 'counselor' ? '1px solid var(--border)' : 'none',
              borderRadius: '8px',
            }}>
            <Icon name="book" size={13} /> Savetnik
          </button>
        </div>
      </div>

      {/* Hero */}
      <div className="mb-12">
        <div className="label mb-4">{mode === 'user' ? 'tvoja mapa je spremna' : 'analiza za savetovanje'}</div>
        {mode === 'user' ? (
          <h1 className="text-4xl md:text-6xl leading-[1.05] mb-5 font-medium" style={{letterSpacing: '-0.04em'}}>
            Otkrili smo <span className="font-display italic font-normal" style={{color: 'var(--accent)'}}>tri pravca</span> koja ti pristaju.
          </h1>
        ) : (
          <h1 className="text-4xl md:text-6xl leading-[1.05] mb-5 font-medium" style={{letterSpacing: '-0.04em'}}>
            Profil za <span className="font-display italic font-normal">karijerno savetovanje</span>.
          </h1>
        )}
        <p className="text-base md:text-lg text-ink-2 leading-relaxed max-w-3xl">
          {mode === 'user' ? narrative : 'Detaljna analiza profila ličnosti i interesovanja sa preporukama, signalima za pažnju, podacima sa tržišta rada i pitanjima za razgovor.'}
        </p>
      </div>

      {/* Archetype reveal — user mode only */}
      {mode === 'user' && (
        <div className="mb-10">
          <ArchetypeReveal archetype={archetype} />
        </div>
      )}

      {/* Top career cards */}
      <div className="mb-10">
        <div className="flex items-baseline justify-between mb-4">
          <div className="label">Tvoji putevi</div>
          <div className="text-xs text-ink-3">Klikni da otvoriš detalje</div>
        </div>
        <div className="grid md:grid-cols-3 gap-3">
          {top3.map((c, i) => (
            <CareerCard key={c.id} career={c} rank={i + 1} selected={c.id === selectedId} onClick={() => setSelectedId(c.id)} />
          ))}
        </div>
        {mode === 'counselor' && top5.length > 3 && (
          <div className="mt-3 grid md:grid-cols-2 gap-3">
            {top5.slice(3).map((c, i) => (
              <CareerCard key={c.id} career={c} rank={i + 4} selected={c.id === selectedId} onClick={() => setSelectedId(c.id)} />
            ))}
          </div>
        )}
      </div>

      {/* Selected career — narrative description + CTAs */}
      <div className="surface p-8 mb-4">
        <div className="flex items-start justify-between gap-6 mb-6 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="label mb-2">o profesiji · {selected.name.toLowerCase()}</div>
            <h2 className="text-3xl md:text-4xl font-medium mb-3" style={{letterSpacing: '-0.025em'}}>
              {selected.name}
            </h2>
            <p className="text-base text-ink-2 leading-relaxed max-w-2xl mb-4">{selected.short}</p>
            <p className="text-sm text-ink-2 leading-relaxed max-w-2xl"><span className="font-medium">Svaki dan:</span> {selected.daily}</p>
          </div>
          <div className="flex flex-col gap-2 flex-shrink-0">
            <a href={startujCareerUrl(selected)} target="_blank" rel="noopener" className="btn btn-primary">
              <Icon name="book" size={14} /> Pun opis na Startuj <Icon name="external" size={12} />
            </a>
            <a href={poslovi_searchUrl(selected)} target="_blank" rel="noopener" className="btn btn-secondary">
              <Icon name="building" size={14} /> Otvoreni oglasi <Icon name="external" size={12} />
            </a>
            <a href={startuj_firstJobUrl(selected)} target="_blank" rel="noopener" className="btn btn-secondary">
              <Icon name="sparkles" size={14} /> Prvi posao <Icon name="external" size={12} />
            </a>
          </div>
        </div>

        <div className="pt-6 border-t border-line">
          <WhyChallengeNext career={selected} personality={personality} interests={interests} />
        </div>

        <div className="pt-6 mt-6 border-t border-line grid md:grid-cols-2 gap-6">
          <div>
            <div className="label mb-2">Obrazovni put</div>
            <p className="text-sm text-ink-2 leading-relaxed">{selected.education}</p>
          </div>
          <div>
            <div className="label mb-2">Vremenom</div>
            <p className="text-sm text-ink-2 leading-relaxed">{selected.growth}</p>
          </div>
        </div>

        <div className="pt-6 mt-6 border-t border-line">
          <SimilarCareersChips career={selected} ranked={ranked} onSelect={setSelectedId} />
        </div>
      </div>

      {/* Salary + Market */}
      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <SalaryCard career={selected} />
        <MarketCard career={selected} />
      </div>

      {/* Employers + Lifestyle */}
      <div className="mb-4">
        <EmployersAndLifestyle career={selected} />
      </div>

      {/* Action plan 30/90/365 */}
      <div className="mb-10">
        <ActionPlan career={selected} />
      </div>

      {/* Personality + Interest panels */}
      <div className="mb-10">
        <div className="label mb-4">Tvoj profil</div>
        <div className="grid md:grid-cols-2 gap-4">
          <PersonalityPanel personality={personality} mode={mode} />
          <InterestPanel interests={interests} />
        </div>
      </div>

      {/* Counselor extras */}
      {mode === 'counselor' && (
        <div className="mb-10">
          <div className="label mb-4">Za savetnika / roditelja / psihologa</div>
          <CounselorPanel personality={personality} topCareers={ranked} />
        </div>
      )}

      {/* Footer / action bar */}
      <div className="surface p-6 flex items-center justify-between flex-wrap gap-4 no-print">
        <div>
          <div className="label mb-1">izvori</div>
          <div className="text-xs text-ink-2">
            Opisi sa <a href={startuj_descriptionsUrl()} target="_blank" rel="noopener" className="underline">Startuj Infostud</a> · plate i oglasi sa <a href="https://poslovi.infostud.com" target="_blank" rel="noopener" className="underline">Poslovi Infostud</a> · testovi: IdentyFi + WayFi
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={onReplayJourney} className="btn btn-secondary">
            <Icon name="sparkles" size={14} /> Ponovi putovanje
          </button>
          <button onClick={() => window.print()} className="btn btn-secondary">
            <Icon name="print" size={14} /> Štampa
          </button>
          <button onClick={onRestart} className="btn btn-secondary">
            <Icon name="refresh" size={14} /> Iznova
          </button>
        </div>
      </div>
    </div>
  );
}

// ================================================================
// === APP =========================================================
// ================================================================

// Ana je kreativna — Tvorac arhetip. Vodi ka dizajnu, kulturi, vizuelnim profesijama.
const DEMO_PERSONALITY = {
  savesnost: 6, volja: 8, emotivna: 5, kontakti: 6, timski: 5, istrajnost: 6,
};

const DEMO_INTERESTS = {
  vozila: 15, metal: 10, ishrana: 20, hemija: 25, elektro: 15, priroda: 35,
  gradj_tehnika: 10, gradjevina: 10, drvo: 30, planiranje: 35, tekstil: 55,
  stampa: 65, logistika: 15, ugostiteljstvo: 30, informatika: 55, dizajn: 92,
  zdravlje: 20, kultura: 85, prodaja: 35, sport: 25, obrazovanje: 30, ekonomija: 20,
};

const STORAGE_KEY = 'moj-put-state-v1';

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.personality && parsed.interests) return parsed;
    return null;
  } catch { return null; }
}

function App() {
  const [screen, setScreen] = useState('landing');
  const [personality, setPersonality] = useState(null);
  const [interests, setInterests] = useState(null);
  const [savedState, setSavedState] = useState(() => loadSavedState());

  // Persist whenever profile data changes
  useEffect(() => {
    if (personality && interests) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          personality, interests,
          screen: (screen === 'dashboard' || screen === 'journey') ? screen : 'dashboard',
          savedAt: Date.now(),
        }));
      } catch {}
    }
  }, [personality, interests, screen]);

  function reset() {
    setScreen('landing'); setPersonality(null); setInterests(null);
    setSavedState(null);
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    window.scrollTo(0, 0);
  }

  function resumeSaved() {
    if (!savedState) return;
    setPersonality(savedState.personality);
    setInterests(savedState.interests);
    setScreen(savedState.screen || 'dashboard');
  }

  useEffect(() => { window.scrollTo(0, 0); }, [screen]);

  if (screen === 'landing') {
    return <Landing
      onStart={() => setScreen('identyfi')}
      onUpload={() => setScreen('manual')}
      onDemo={() => { setPersonality(DEMO_PERSONALITY); setInterests(DEMO_INTERESTS); setScreen('journey'); }}
      savedState={savedState}
      onResume={resumeSaved}
      onClearSaved={() => { try { localStorage.removeItem(STORAGE_KEY); } catch {} setSavedState(null); }}
    />;
  }
  if (screen === 'identyfi') {
    return <IdentyFiTest onBack={() => setScreen('landing')} onComplete={(p) => { setPersonality(p); setScreen('wayfi'); }} />;
  }
  if (screen === 'wayfi') {
    return <WayFiTest onBack={() => setScreen('identyfi')} onComplete={(i) => { setInterests(i); setScreen('journey'); }} />;
  }
  if (screen === 'manual') {
    return <ManualEntry onBack={() => setScreen('landing')} onComplete={(p, i) => { setPersonality(p); setInterests(i); setScreen('journey'); }} />;
  }
  if (screen === 'journey' && personality && interests) {
    return <ResultsJourney personality={personality} interests={interests} onOpenDashboard={() => setScreen('dashboard')} />;
  }
  if (screen === 'dashboard' && personality && interests) {
    return <ResultsDashboard personality={personality} interests={interests} onRestart={reset} onReplayJourney={() => setScreen('journey')} />;
  }
  return null;
}

export default App;