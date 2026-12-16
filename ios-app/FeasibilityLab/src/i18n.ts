import {I18nManager} from 'react-native';
import table from './i18n.json';

export type Language='en'|'ar'|'fr'|'es'|'pt';
export const languages:{code:Language|'';name:string}[]=[
 {code:'',name:'system'},
 {code:'en',name:'English'},
 {code:'ar',name:'العربية'},
 {code:'fr',name:'Français'},
 {code:'es',name:'Español'},
 {code:'pt',name:'Português'},
];
const supported:Language[]=['en','ar','fr','es','pt'];
let current:Language='en';
let stored:Language|''='';
const listeners=new Set<()=>void>();

export function deviceLanguage():Language{
 const locale=Intl.DateTimeFormat().resolvedOptions().locale||'en';
 const code=locale.slice(0,2).toLowerCase();
 return (supported as string[]).includes(code)?(code as Language):'en';
}
export function language(){return current;}
/** The stored preference: '' means "follow device language". */
export function languagePref(){return stored;}
export function isRTL(){return current==='ar';}
/** code '' = follow the device language, mirroring Android's "Use phone language". */
export function setLanguage(code:Language|''){
 const next=code===''?deviceLanguage():code;
 const directionChanged=(next==='ar')!==(current==='ar');
 stored=code;
 current=next;
 listeners.forEach(notify=>notify());
 return directionChanged;
}
export function onLanguageChange(listener:()=>void){listeners.add(listener);return()=>{listeners.delete(listener);};}
export function prepareRTL(){
 const want=current==='ar';
 if(I18nManager.isRTL!==want){I18nManager.forceRTL(want);return true;}
 return false;
}
/** Android %1$d / %2$s positional formatting. */
export function t(key:keyof typeof table,...args:(string|number)[]):string{
 const entry=table[key];
 let text=(entry&&(entry[current]||entry.en))??String(key);
 if(args.length>0)text=text.replace(/%(\d+)\$[ds]/g,(match,index)=>{const value=args[Number(index)-1];return value===undefined?match:String(value);});
 return text;
}
/** First sentence of the localized game brief, matching Android AppText.shortBrief. */
export function shortBrief(mode:number):string{
 const text=t(('brief'+mode) as keyof typeof table);
 const stop=text.indexOf('.');
 return stop<0?text:text.slice(0,stop+1);
}
