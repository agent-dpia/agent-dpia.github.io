import {defaultVariantName,scopedName} from './universal-risks.js';
import {phrase, bindLabels, isDefaultText, t} from './i18n.js';
// These labels are for display. Source titles and identifiers remain in the audit record.

const riskNames = [
  'Agent si vytvorí príliš podrobný obraz o človeku', 'Agent si pamätá údaje dlhšie, než treba', 'Údaje sa použijú na iný účel',
  'O človeku rozhodne systém bez účinnej kontroly', 'Niektoré skupiny ľudí dostanú horší výsledok',
  'Bezpečnostné záznamy sa použijú na sledovanie ľudí', 'Človek nemá skutočnú možnosť odmietnuť', 'Dodávateľ použije údaje aj pre seba',
  'Nie je jasné, kto má vybaviť žiadosť človeka', 'Do systému vstúpia údaje o ďalších ľuďoch',
  'Agent sa riadi cudzím pokynom v správe alebo prílohe', 'Agent zmení alebo vymaže niečo, čo nemal',
  'Zamenia sa údaje dvoch ľudí alebo účtov', 'Agent si zapamätá nesprávny údaj', 'Agent si vymyslí informáciu o človeku',
  'Údaje sa dostanú k inému príjemcovi alebo do inej krajiny', 'Opravené alebo vymazané údaje sa opäť objavia',
  'Niekto zmení alebo zverejní záznamy o činnosti', 'Niekto využije cudzie oprávnenia', 'Po zastavení agenta pokračujú ďalšie úkony',
  'Zmena služby prekročí overený rozsah', 'Človek príde o údaje alebo o prístup k službe',
  'Kontrola prestane fungovať a nikto si to nevšimne', 'Model alebo vyhľadávanie prezradí súkromné údaje'
];
const controlNames = [
  'Vymedziť použitie údajov a podmienky dodávateľov', 'Obmedziť údaje a čas uchovania', 'Zabezpečiť opravu a výmaz aj v pamäti',
  'Preveriť správnosť a spravodlivosť výsledkov', 'Umožniť človeku zasiahnuť', 'Porovnať šetrnejšie riešenia',
  'Zaznamenať verziu agenta a nastavenia', 'Obmedziť prístup len na potrebné záznamy', 'Povoliť iba určených príjemcov údajov',
  'Overovať úkony nezávisle od agenta', 'Oddeliť obsah dokumentov od povolených pokynov', 'Potvrdzovať zásadné a nezvratné kroky',
  'Zastaviť agenta aj nadväzujúce úlohy', 'Zvoliť bezpečný postup pri strate dohľadu', 'Zaznamenávať vykonané úkony v potrebnom rozsahu',
  'Skontrolovať pravidlá pred spustením aj obnovou', 'Kontrolovať obsah odosielaný modelu', 'Oddeliť pamäť jednotlivých používateľov',
  'Preveriť spoločné slabé miesta ochrany', 'Obmedziť a odvolávať prístupové práva', 'Overiť zmeny pred rozšírením práv',
  'Precvičiť reakciu na incident a obnovu', 'Oddeliť prostredia podľa citlivosti úloh', 'Určiť platnosť rozhodnutia a výnimiek',
  'Skúšať, či model neprezradí zapamätaný text', 'Zrozumiteľne informovať ľudí a umožniť im voľbu'
];

function catalogSource(sourceId) {
  if (!/^[RC]\d{2}$/.test(sourceId)) return '';
  return (sourceId[0] === 'R' ? riskNames : controlNames)[Number(sourceId.slice(1)) - 1];
}
export function catalogName(sourceId, translate = t, p) {
  const title=scopedName(p,sourceId,translate.locale);
  if(title)return title;
  const source = catalogSource(sourceId);
  return source ? translate('catalog.' + sourceId, phrase(source,translate.locale)) : '';
}
export function recordTitle(record) {
  const title=defaultVariantName(record.sourceId,record.title,t.locale);
  if (title)return title;
  const source = catalogSource(record.sourceId);
  return source && isDefaultText(record.title,source) ? phrase(source) : record.title;
}
export function localisedRecords(p) {
  const present = row => {
    const title = recordTitle(row);
    return title === row.title ? row : {...row, title};
  };
  return {...p,risks:p.risks.map(present),controls:p.controls.map(present)};
}

export let severity;
bindLabels(() => {
  severity = {
    '': phrase('Vyberte závažnosť'),
    Z1: phrase('Krátka a ľahko napraviteľná ujma'),
    Z2: phrase('Napraviteľná ujma, ktorá si vyžaduje zásah'),
    Z3: phrase('Vážna, dlhotrvajúca alebo ťažko napraviteľná ujma'),
    Z4: phrase('Mimoriadne vážna alebo nenapraviteľná ujma'),
    unknown: phrase('Chýbajú podklady na odhad')
  };
});
export let probability;
bindLabels(() => {
  probability = {
    '': phrase('Vyberte pravdepodobnosť'),
    P1: phrase('Skôr nepravdepodobná'),
    P2: phrase('Vierohodne možná'),
    P3: phrase('Pravdepodobná'),
    P4: phrase('Veľmi pravdepodobná alebo systematická'),
    unknown: phrase('Chýbajú podklady na odhad')
  };
});
