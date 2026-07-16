// Studijski programi i fakulteti sa startuj.infostud.com
// URL-ovi verifikovani jul 2026. Zanatske karijere (automehanicar, kuvar, frizer) nemaju fakultete — slajd se preskače.

export const CAREER_FACULTIES = {
  'socijalni-radnik': [
    { name: 'Fakultet političkih nauka', program: 'Socijalna politika i socijalni rad', city: 'Beograd', type: 'Državni', url: 'https://startuj.infostud.com/visoko-obrazovanje/fakultet-politickih-nauka/83' },
    { name: 'Filozofski fakultet', program: 'Pedagogija / Psihologija', city: 'Beograd', type: 'Državni', url: 'https://startuj.infostud.com/visoko-obrazovanje/filozofski-fakultet/65' },
    { name: 'Filozofski fakultet', program: 'Socijalni rad', city: 'Novi Sad', type: 'Državni', url: 'https://startuj.infostud.com/visoko-obrazovanje/filozofski-fakultet/58' },
  ],
  'medicinska-sestra': [
    { name: 'Medicinski fakultet', program: 'Sestrinstvo (OAS)', city: 'Beograd', type: 'Državni', url: 'https://startuj.infostud.com/visoko-obrazovanje/medicinski-fakultet/92' },
    { name: 'Visoka zdravstvena škola', program: 'Strukovna medicinska sestra', city: 'Beograd', type: 'Državna', url: 'https://startuj.infostud.com/visoko-obrazovanje/akademija-strukovnih-studija-beograd-odsek-visoka-zdravstvena-skola/242' },
    { name: 'Fakultet medicinskih nauka', program: 'Sestrinstvo', city: 'Kragujevac', type: 'Državni', url: 'https://startuj.infostud.com/visoko-obrazovanje/fakultet-medicinskih-nauka/45' },
  ],
  'ucitelj': [
    { name: 'Učiteljski fakultet', program: 'Obrazovanje učitelja', city: 'Beograd', type: 'Državni', url: 'https://startuj.infostud.com/visoko-obrazovanje/uciteljski-fakultet/86' },
    { name: 'Pedagoški fakultet', program: 'Obrazovanje učitelja', city: 'Sombor', type: 'Državni', url: 'https://startuj.infostud.com/visoko-obrazovanje/pedagoski-fakultet/54' },
    { name: 'Filozofski fakultet', program: 'Pedagogija', city: 'Beograd', type: 'Državni', url: 'https://startuj.infostud.com/visoko-obrazovanje/filozofski-fakultet/65' },
  ],
  'fizioterapeut': [
    { name: 'Medicinski fakultet', program: 'Integrisane studije medicine', city: 'Beograd', type: 'Državni', url: 'https://startuj.infostud.com/visoko-obrazovanje/medicinski-fakultet/92' },
    { name: 'Visoka zdravstvena škola', program: 'Strukovni fizioterapeut', city: 'Beograd', type: 'Državna', url: 'https://startuj.infostud.com/visoko-obrazovanje/akademija-strukovnih-studija-beograd-odsek-visoka-zdravstvena-skola/242' },
    { name: 'Fakultet medicinskih nauka', program: 'Zdravstvene studije', city: 'Kragujevac', type: 'Državni', url: 'https://startuj.infostud.com/visoko-obrazovanje/fakultet-medicinskih-nauka/45' },
  ],
  'graficki-dizajner': [
    { name: 'Fakultet primenjenih umetnosti', program: 'Grafički dizajn', city: 'Beograd', type: 'Državni', url: 'https://startuj.infostud.com/visoko-obrazovanje/fakultet-primenjenih-umetnosti/114' },
    { name: 'Fakultet za medije i komunikaciju', program: 'Digitalne umetnosti', city: 'Beograd', type: 'Privatni', url: 'https://startuj.infostud.com/visoko-obrazovanje/fakultet-za-medije-i-komunikaciju/7' },
    { name: 'Fakultet umetnosti', program: 'Primenjene umetnosti', city: 'Niš', type: 'Državni', url: 'https://startuj.infostud.com/visoko-obrazovanje/fakultet-umetnosti/104' },
  ],
  'animator-kulture': [
    { name: 'Fakultet za medije i komunikaciju', program: 'Komunikacije i mediji', city: 'Beograd', type: 'Privatni', url: 'https://startuj.infostud.com/visoko-obrazovanje/fakultet-za-medije-i-komunikaciju/7' },
    { name: 'Fakultet političkih nauka', program: 'Novinarstvo i komunikologija', city: 'Beograd', type: 'Državni', url: 'https://startuj.infostud.com/visoko-obrazovanje/fakultet-politickih-nauka/83' },
    { name: 'Filozofski fakultet', program: 'Sociologija / Istorija umetnosti', city: 'Beograd', type: 'Državni', url: 'https://startuj.infostud.com/visoko-obrazovanje/filozofski-fakultet/65' },
  ],
  'programer': [
    { name: 'Elektrotehnički fakultet', program: 'Softversko inženjerstvo', city: 'Beograd', type: 'Državni', url: 'https://startuj.infostud.com/visoko-obrazovanje/elektrotehnicki-fakultet/78' },
    { name: 'Fakultet organizacionih nauka', program: 'Informacioni sistemi i tehnologije', city: 'Beograd', type: 'Državni', url: 'https://startuj.infostud.com/studijski-programi/informacioni-sistemi-i-tehnologije/378' },
    { name: 'Fakultet tehničkih nauka', program: 'Računarstvo i automatika', city: 'Novi Sad', type: 'Državni', url: 'https://startuj.infostud.com/visoko-obrazovanje/fakultet-tehnickih-nauka/48' },
    { name: 'Visoka škola za informacione tehnologije', program: 'Strukovne IT studije', city: 'Beograd', type: 'Privatna', url: 'https://startuj.infostud.com/visoko-obrazovanje/visoka-skola-strukovnih-studija-za-informacione-tehnologije/175' },
  ],
  'web-developer': [
    { name: 'Fakultet organizacionih nauka', program: 'Informacioni sistemi i tehnologije', city: 'Beograd', type: 'Državni', url: 'https://startuj.infostud.com/studijski-programi/informacioni-sistemi-i-tehnologije/378' },
    { name: 'Elektrotehnički fakultet', program: 'Softversko inženjerstvo', city: 'Beograd', type: 'Državni', url: 'https://startuj.infostud.com/visoko-obrazovanje/elektrotehnicki-fakultet/78' },
    { name: 'Fakultet za medije i komunikaciju', program: 'Digitalne umetnosti', city: 'Beograd', type: 'Privatni', url: 'https://startuj.infostud.com/visoko-obrazovanje/fakultet-za-medije-i-komunikaciju/7' },
    { name: 'Visoka škola za informacione tehnologije', program: 'Strukovne IT studije', city: 'Beograd', type: 'Privatna', url: 'https://startuj.infostud.com/visoko-obrazovanje/visoka-skola-strukovnih-studija-za-informacione-tehnologije/175' },
  ],
  'masinski-inzenjer': [
    { name: 'Mašinski fakultet', program: 'Mašinsko inženjerstvo', city: 'Beograd', type: 'Državni', url: 'https://startuj.infostud.com/studijski-programi/masinsko-inzenjerstvo/444' },
    { name: 'Fakultet tehničkih nauka', program: 'Mašinstvo', city: 'Novi Sad', type: 'Državni', url: 'https://startuj.infostud.com/visoko-obrazovanje/fakultet-tehnickih-nauka/48' },
    { name: 'Fakultet tehničkih nauka', program: 'Inženjerski menadžment', city: 'Novi Sad', type: 'Državni', url: 'https://startuj.infostud.com/studijski-programi/inzenjerski-menadzment/299' },
  ],
  'racunovodja': [
    { name: 'Ekonomski fakultet', program: 'Ekonomija, poslovno upravljanje i statistika', city: 'Beograd', type: 'Državni', url: 'https://startuj.infostud.com/studijski-programi/ekonomija-poslovno-upravljanje-i-statistika/203' },
    { name: 'Fakultet organizacionih nauka', program: 'Menadžment i organizacija', city: 'Beograd', type: 'Državni', url: 'https://startuj.infostud.com/studijski-programi/menadzment-i-organizacija/484' },
    { name: 'Visoka poslovna škola strukovnih studija', program: 'Finansije i računovodstvo', city: 'Novi Sad', type: 'Državna', url: 'https://startuj.infostud.com/visoko-obrazovanje/visoka-poslovna-skola-strukovnih-studija/200' },
  ],
  'logisticar': [
    { name: 'Saobraćajni fakultet', program: 'Saobraćaj', city: 'Beograd', type: 'Državni', url: 'https://startuj.infostud.com/studijski-programi/saobracaj/770' },
    { name: 'Fakultet tehničkih nauka', program: 'Saobraćaj i logistika', city: 'Novi Sad', type: 'Državni', url: 'https://startuj.infostud.com/visoko-obrazovanje/fakultet-tehnickih-nauka/48' },
    { name: 'Visoka poslovna škola strukovnih studija', program: 'Trgovina i logistika', city: 'Novi Sad', type: 'Državna', url: 'https://startuj.infostud.com/visoko-obrazovanje/visoka-poslovna-skola-strukovnih-studija/200' },
  ],
  'prodavac': [
    { name: 'Ekonomski fakultet', program: 'Ekonomija, poslovno upravljanje i statistika', city: 'Beograd', type: 'Državni', url: 'https://startuj.infostud.com/studijski-programi/ekonomija-poslovno-upravljanje-i-statistika/203' },
    { name: 'Fakultet organizacionih nauka', program: 'Menadžment i organizacija', city: 'Beograd', type: 'Državni', url: 'https://startuj.infostud.com/studijski-programi/menadzment-i-organizacija/484' },
    { name: 'Visoka poslovna škola strukovnih studija', program: 'Marketing i trgovina', city: 'Novi Sad', type: 'Državna', url: 'https://startuj.infostud.com/visoko-obrazovanje/visoka-poslovna-skola-strukovnih-studija/200' },
  ],
  // automehanicar, kuvar, frizer — nemaju fakultetski put; slajd se preskače (kursevi pokrivaju dalje učenje)
};

export const ALL_PROGRAMS_URL = 'https://startuj.infostud.com/studijski-programi';

export function getFacultiesForCareer(careerId) {
  return CAREER_FACULTIES[careerId] || [];
}
