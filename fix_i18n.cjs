const fs = require('fs');

const contents = fs.readFileSync('src/i18n.ts', 'utf8');

const translations = {
  sq: "Kontratat",
  en: "Contracts",
  de: "Verträge",
  fr: "Contrats",
  es: "Contratos",
  it: "Contratti",
  nl: "Contracten",
  pl: "Umowy",
  ru: "Контракты",
  zh: "合同",
  hi: "अनुबंध",
  ar: "العقود"
};

let result = contents;

for (const lang in translations) {
  // Find the block for the language
  const rx = new RegExp(`${lang}:\\s*{\\s*translation:\\s*{`);
  result = result.replace(rx, `${lang}: {\n    translation: {\n      contracts: '${translations[lang]}',`);
}

fs.writeFileSync('src/i18n.ts', result);
console.log('done');
