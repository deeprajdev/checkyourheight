// Height Twin: the single source of truth for data + math.
// Served as a static ES module at /lib/height.js (the page imports it) and imported by
// api/og.js and api/share.js, so the page, the share card and the link previews always agree.

// ---- model constants ---------------------------------------------------------
// NCD-RisC publishes means only, so one SD per sex is used for every country.
export const SD = { male: 7.0, female: 6.5 };
// Rough adult share of a country's population, per sex (used only for the "how many people" estimate).
export const ADULT_SHARE = 0.35;

// ---- countries -----------------------------------------------------------------
// Keyed by lowercase ISO 3166-1 alpha-2 code.
//   m / f : NCD-RisC (Lancet 2020) mean height at age 19 in 2019, cm (men / women)
//   pop   : World Bank 2023 total population (Taiwan, Cook Islands, Niue, Tokelau entered by hand)
export const COUNTRIES = {
  'af': { name: "Afghanistan", m: 168.5, f: 156.1, pop: 41454761 },
  'al': { name: "Albania", m: 174.1, f: 162.2, pop: 2411658 },
  'dz': { name: "Algeria", m: 175, f: 162.3, pop: 46164219 },
  'as': { name: "American Samoa", m: 177.1, f: 167.6, pop: 47521 },
  'ad': { name: "Andorra", m: 178.8, f: 165.5, pop: 80856 },
  'ao': { name: "Angola", m: 168.5, f: 158.1, pop: 36749906 },
  'ag': { name: "Antigua and Barbuda", m: 178.8, f: 165.7, pop: 93316 },
  'ar': { name: "Argentina", m: 174.8, f: 161.2, pop: 45538401 },
  'am': { name: "Armenia", m: 173.7, f: 159.9, pop: 2964300 },
  'au': { name: "Australia", m: 178.8, f: 164.7, pop: 26659922 },
  'at': { name: "Austria", m: 178.5, f: 166.9, pop: 9131761 },
  'az': { name: "Azerbaijan", m: 174, f: 161.4, pop: 10153958 },
  'bs': { name: "Bahamas", m: 174.4, f: 163.5, pop: 399440 },
  'bh': { name: "Bahrain", m: 172.8, f: 158.3, pop: 1577059 },
  'bd': { name: "Bangladesh", m: 165.1, f: 152.4, pop: 171466990 },
  'bb': { name: "Barbados", m: 177, f: 165.7, pop: 282336 },
  'by': { name: "Belarus", m: 178.7, f: 166.9, pop: 9178298 },
  'be': { name: "Belgium", m: 179.1, f: 163.4, pop: 11779946 },
  'bz': { name: "Belize", m: 170.5, f: 158.1, pop: 411106 },
  'bj': { name: "Benin", m: 168.4, f: 158.4, pop: 14111034 },
  'bm': { name: "Bermuda", m: 179.7, f: 166.1, pop: 64698 },
  'bt': { name: "Bhutan", m: 167, f: 155.2, pop: 786385 },
  'bo': { name: "Bolivia", m: 168.1, f: 155.6, pop: 12244159 },
  'ba': { name: "Bosnia and Herzegovina", m: 182.5, f: 167.5, pop: 3185073 },
  'bw': { name: "Botswana", m: 173.2, f: 162.1, pop: 2480244 },
  'br': { name: "Brazil", m: 175.7, f: 162.4, pop: 211140729 },
  'bn': { name: "Brunei", m: 166.3, f: 154.9, pop: 458949 },
  'bg': { name: "Bulgaria", m: 174.2, f: 164.6, pop: 6446596 },
  'bf': { name: "Burkina Faso", m: 171.9, f: 161.3, pop: 23025776 },
  'bi': { name: "Burundi", m: 167.3, f: 155.1, pop: 13689450 },
  'cv': { name: "Cabo Verde", m: 176.3, f: 163.1, pop: 522331 },
  'kh': { name: "Cambodia", m: 165.3, f: 154.7, pop: 17423880 },
  'cm': { name: "Cameroon", m: 172.1, f: 160.4, pop: 28372687 },
  'ca': { name: "Canada", m: 178.7, f: 164.7, pop: 40049088 },
  'cf': { name: "Central African Republic", m: 169, f: 159.7, pop: 5152421 },
  'td': { name: "Chad", m: 171.8, f: 162.1, pop: 19319064 },
  'cl': { name: "Chile", m: 172.9, f: 159.4, pop: 19658835 },
  'cn': { name: "China", m: 175.7, f: 163.5, pop: 1410710000 },
  'co': { name: "Colombia", m: 171.9, f: 158, pop: 52321152 },
  'km': { name: "Comoros", m: 167.7, f: 156.5, pop: 850387 },
  'cg': { name: "Congo", m: 171.2, f: 158.8, pop: 6182885 },
  'ck': { name: "Cook Islands", m: 178.3, f: 167.3, pop: 15000 },
  'cr': { name: "Costa Rica", m: 174, f: 160.4, pop: 5105525 },
  'hr': { name: "Croatia", m: 180.8, f: 166.8, pop: 3859686 },
  'cu': { name: "Cuba", m: 173.6, f: 160.1, pop: 11019931 },
  'cy': { name: "Cyprus", m: 172.7, f: 160.6, pop: 1344976 },
  'cz': { name: "Czechia", m: 181.2, f: 168, pop: 10864042 },
  'ci': { name: "Côte d'Ivoire", m: 168.2, f: 158.7, pop: 31165654 },
  'cd': { name: "DR Congo", m: 168.6, f: 156.3, pop: 105789731 },
  'dk': { name: "Denmark", m: 181.9, f: 169.5, pop: 5946952 },
  'dj': { name: "Djibouti", m: 170.8, f: 159.8, pop: 1152944 },
  'dm': { name: "Dominica", m: 180.2, f: 166.9, pop: 66510 },
  'do': { name: "Dominican Republic", m: 174.6, f: 161.2, pop: 11331265 },
  'ec': { name: "Ecuador", m: 167.3, f: 155.2, pop: 17980083 },
  'eg': { name: "Egypt", m: 174.6, f: 160.9, pop: 114535772 },
  'sv': { name: "El Salvador", m: 170.7, f: 156.4, pop: 6309624 },
  'gq': { name: "Equatorial Guinea", m: 168.2, f: 158, pop: 1847549 },
  'er': { name: "Eritrea", m: 170.6, f: 157.6, pop: 3470390 },
  'ee': { name: "Estonia", m: 182.8, f: 168.7, pop: 1370286 },
  'sz': { name: "Eswatini", m: 169.4, f: 158.9, pop: 1230506 },
  'et': { name: "Ethiopia", m: 168.8, f: 157.2, pop: 128691692 },
  'fj': { name: "Fiji", m: 174, f: 164.3, pop: 924145 },
  'fi': { name: "Finland", m: 180.6, f: 166.5, pop: 5583911 },
  'fr': { name: "France", m: 178.6, f: 164.5, pop: 68372286 },
  'pf': { name: "French Polynesia", m: 178.3, f: 166.5, pop: 281118 },
  'ga': { name: "Gabon", m: 170.5, f: 160, pop: 2484789 },
  'gm': { name: "Gambia", m: 168.4, f: 161.7, pop: 2697845 },
  'ge': { name: "Georgia", m: 176, f: 163.2, pop: 3715483 },
  'de': { name: "Germany", m: 180.3, f: 166.2, pop: 83287273 },
  'gh': { name: "Ghana", m: 170.3, f: 158.9, pop: 33787914 },
  'gr': { name: "Greece", m: 179.3, f: 165.8, pop: 10407351 },
  'gl': { name: "Greenland", m: 173.8, f: 161.4, pop: 56865 },
  'gd': { name: "Grenada", m: 178.7, f: 166, pop: 117081 },
  'gt': { name: "Guatemala", m: 164.4, f: 150.9, pop: 18124838 },
  'gn': { name: "Guinea", m: 170.7, f: 158.8, pop: 14405468 },
  'gw': { name: "Guinea-Bissau", m: 168.2, f: 158.7, pop: 2153339 },
  'gy': { name: "Guyana", m: 172.2, f: 159.6, pop: 826353 },
  'ht': { name: "Haiti", m: 172.2, f: 160.6, pop: 11637398 },
  'hn': { name: "Honduras", m: 169.6, f: 155.2, pop: 10644851 },
  'hk': { name: "Hong Kong", m: 174.8, f: 160.6, pop: 7536100 },
  'hu': { name: "Hungary", m: 176.6, f: 162.5, pop: 9592186 },
  'is': { name: "Iceland", m: 182.1, f: 168.9, pop: 385663 },
  'in': { name: "India", m: 166.5, f: 155.2, pop: 1438069596 },
  'id': { name: "Indonesia", m: 166.3, f: 154.4, pop: 281190067 },
  'ir': { name: "Iran", m: 175.6, f: 161.2, pop: 90608707 },
  'iq': { name: "Iraq", m: 173.8, f: 158.7, pop: 45074049 },
  'ie': { name: "Ireland", m: 179, f: 164.5, pop: 5311538 },
  'il': { name: "Israel", m: 176, f: 162.2, pop: 9849000 },
  'it': { name: "Italy", m: 174.4, f: 161.8, pop: 58984216 },
  'jm': { name: "Jamaica", m: 177, f: 164.3, pop: 2839786 },
  'jp': { name: "Japan", m: 172.1, f: 158.5, pop: 124516650 },
  'jo': { name: "Jordan", m: 174.8, f: 159.5, pop: 11439213 },
  'kz': { name: "Kazakhstan", m: 175.5, f: 161.7, pop: 20330104 },
  'ke': { name: "Kenya", m: 170.5, f: 159.4, pop: 55339003 },
  'ki': { name: "Kiribati", m: 170.1, f: 161, pop: 132530 },
  'kw': { name: "Kuwait", m: 175, f: 160.1, pop: 4853420 },
  'kg': { name: "Kyrgyzstan", m: 171.7, f: 160.2, pop: 7099750 },
  'la': { name: "Laos", m: 162.8, f: 153.1, pop: 7664993 },
  'lv': { name: "Latvia", m: 181.2, f: 168.8, pop: 1883710 },
  'lb': { name: "Lebanon", m: 179, f: 163.7, pop: 5773493 },
  'ls': { name: "Lesotho", m: 167.9, f: 156.7, pop: 2311472 },
  'lr': { name: "Liberia", m: 165.5, f: 156.5, pop: 5493031 },
  'ly': { name: "Libya", m: 176.4, f: 162.6, pop: 7305659 },
  'lt': { name: "Lithuania", m: 180.7, f: 167.6, pop: 2871585 },
  'lu': { name: "Luxembourg", m: 178.5, f: 165.1, pop: 666430 },
  'mg': { name: "Madagascar", m: 165.2, f: 153.1, pop: 31195932 },
  'mw': { name: "Malawi", m: 165.7, f: 156.1, pop: 21104482 },
  'my': { name: "Malaysia", m: 169.2, f: 157.1, pop: 35126298 },
  'mv': { name: "Maldives", m: 167.9, f: 154.3, pop: 525994 },
  'ml': { name: "Mali", m: 175, f: 162, pop: 23769127 },
  'mt': { name: "Malta", m: 174.4, f: 163, pop: 552747 },
  'mh': { name: "Marshall Islands", m: 165.3, f: 154.8, pop: 38827 },
  'mr': { name: "Mauritania", m: 165.5, f: 160.1, pop: 5022441 },
  'mu': { name: "Mauritius", m: 173, f: 158.9, pop: 1248647 },
  'mx': { name: "Mexico", m: 170.3, f: 157.9, pop: 129739759 },
  'fm': { name: "Micronesia", m: 169.6, f: 159.7, pop: 112630 },
  'md': { name: "Moldova", m: 175.6, f: 163, pop: 2457783 },
  'mn': { name: "Mongolia", m: 170.7, f: 159.9, pop: 3481145 },
  'me': { name: "Montenegro", m: 183.3, f: 170, pop: 623529 },
  'ma': { name: "Morocco", m: 176.4, f: 161.2, pop: 37712505 },
  'mz': { name: "Mozambique", m: 164.3, f: 155.4, pop: 33635160 },
  'mm': { name: "Myanmar", m: 166.7, f: 154.7, pop: 54133798 },
  'na': { name: "Namibia", m: 169.7, f: 160.3, pop: 2963095 },
  'nr': { name: "Nauru", m: 169.6, f: 157.8, pop: 11875 },
  'np': { name: "Nepal", m: 164.4, f: 152.4, pop: 29694614 },
  'nl': { name: "Netherlands", m: 183.8, f: 170.4, pop: 17877117 },
  'nz': { name: "New Zealand", m: 177.7, f: 164.7, pop: 5200000 },
  'ni': { name: "Nicaragua", m: 169.9, f: 155.6, pop: 6823613 },
  'ne': { name: "Niger", m: 170.3, f: 159.8, pop: 26159867 },
  'ng': { name: "Nigeria", m: 171.6, f: 158.1, pop: 227882945 },
  'nu': { name: "Niue", m: 177.2, f: 167, pop: 1700 },
  'kp': { name: "North Korea", m: 174.7, f: 161.2, pop: 26418204 },
  'mk': { name: "North Macedonia", m: 176.4, f: 160.9, pop: 1827816 },
  'no': { name: "Norway", m: 180.5, f: 166.4, pop: 5519601 },
  'om': { name: "Oman", m: 171.7, f: 158.4, pop: 5049269 },
  'pk': { name: "Pakistan", m: 167.3, f: 154.8, pop: 247504495 },
  'pw': { name: "Palau", m: 170.6, f: 159.5, pop: 17727 },
  'ps': { name: "Palestine", m: 175, f: 161.3, pop: 5165775 },
  'pa': { name: "Panama", m: 170.2, f: 158.2, pop: 4458759 },
  'pg': { name: "Papua New Guinea", m: 163.1, f: 156.9, pop: 10389635 },
  'py': { name: "Paraguay", m: 173.8, f: 159.8, pop: 6844146 },
  'pe': { name: "Peru", m: 166.8, f: 154.4, pop: 33845617 },
  'ph': { name: "Philippines", m: 165.2, f: 154.1, pop: 114891199 },
  'pl': { name: "Poland", m: 180.7, f: 165.8, pop: 36687353 },
  'pt': { name: "Portugal", m: 174.4, f: 161.2, pop: 10578174 },
  'pr': { name: "Puerto Rico", m: 179.5, f: 163.1, pop: 3203794 },
  'qa': { name: "Qatar", m: 173.3, f: 160.7, pop: 2656032 },
  'ro': { name: "Romania", m: 177.8, f: 164.7, pop: 19061062 },
  'ru': { name: "Russia", m: 176.6, f: 164.5, pop: 143826130 },
  'rw': { name: "Rwanda", m: 166, f: 156.7, pop: 13954471 },
  'kn': { name: "Saint Kitts and Nevis", m: 173.7, f: 162.8, pop: 46758 },
  'lc': { name: "Saint Lucia", m: 176.4, f: 165.5, pop: 179285 },
  'vc': { name: "Saint Vincent and the Grenadines", m: 177.5, f: 165.3, pop: 101323 },
  'ws': { name: "Samoa", m: 174.4, f: 163.8, pop: 216663 },
  'st': { name: "Sao Tome and Principe", m: 170.4, f: 159.8, pop: 230871 },
  'sa': { name: "Saudi Arabia", m: 170.7, f: 158.8, pop: 33702731 },
  'sn': { name: "Senegal", m: 176.2, f: 163.9, pop: 18077573 },
  'rs': { name: "Serbia", m: 180.7, f: 168.3, pop: 6623183 },
  'sc': { name: "Seychelles", m: 175.9, f: 162.5, pop: 119773 },
  'sl': { name: "Sierra Leone", m: 166.4, f: 157.3, pop: 8460512 },
  'sg': { name: "Singapore", m: 173.5, f: 161.3, pop: 5917648 },
  'sk': { name: "Slovakia", m: 181, f: 167.1, pop: 5426740 },
  'si': { name: "Slovenia", m: 181, f: 167.2, pop: 2120461 },
  'sb': { name: "Solomon Islands", m: 163.1, f: 156.8, pop: 800005 },
  'so': { name: "Somalia", m: 171.2, f: 159.9, pop: 18358615 },
  'za': { name: "South Africa", m: 169.6, f: 158.6, pop: 63212384 },
  'kr': { name: "South Korea", m: 175.5, f: 163.2, pop: 51712619 },
  'es': { name: "Spain", m: 176.1, f: 162, pop: 48352528 },
  'lk': { name: "Sri Lanka", m: 168.1, f: 155.9, pop: 22037000 },
  'sd': { name: "Sudan", m: 172.1, f: 160.4, pop: 50042791 },
  'sr': { name: "Suriname", m: 174.5, f: 162.3, pop: 628886 },
  'se': { name: "Sweden", m: 180.5, f: 166.7, pop: 10536632 },
  'ch': { name: "Switzerland", m: 178.7, f: 164.3, pop: 8888822 },
  'sy': { name: "Syria", m: 171.6, f: 159.4, pop: 23594623 },
  'tw': { name: "Taiwan", m: 173.5, f: 160.7, pop: 23420000 },
  'tj': { name: "Tajikistan", m: 168.4, f: 158.1, pop: 10389799 },
  'tz': { name: "Tanzania", m: 167, f: 156.9, pop: 66617606 },
  'th': { name: "Thailand", m: 171.6, f: 159.4, pop: 71702435 },
  'tl': { name: "Timor-Leste", m: 160.1, f: 152.7, pop: 1384286 },
  'tg': { name: "Togo", m: 170.1, f: 159.1, pop: 8223850 },
  'tk': { name: "Tokelau", m: 176.1, f: 166.1, pop: 1400 },
  'to': { name: "Tonga", m: 175.1, f: 166.1, pop: 104597 },
  'tt': { name: "Trinidad and Tobago", m: 176, f: 163.4, pop: 1367510 },
  'tn': { name: "Tunisia", m: 176.9, f: 161.7, pop: 12200431 },
  'tm': { name: "Turkmenistan", m: 174.4, f: 162.8, pop: 7364438 },
  'tv': { name: "Tuvalu", m: 171.3, f: 163.6, pop: 9816 },
  'tr': { name: "Türkiye", m: 176.4, f: 161.8, pop: 85325965 },
  'ug': { name: "Uganda", m: 168.7, f: 158.5, pop: 48656601 },
  'ua': { name: "Ukraine", m: 181, f: 166.6, pop: 37732836 },
  'ae': { name: "United Arab Emirates", m: 174.1, f: 160.5, pop: 10483751 },
  'gb': { name: "United Kingdom", m: 178.2, f: 163.9, pop: 68526000 },
  'us': { name: "United States", m: 176.9, f: 163.3, pop: 336755052 },
  'uy': { name: "Uruguay", m: 174.3, f: 161.6, pop: 3388081 },
  'uz': { name: "Uzbekistan", m: 170.9, f: 160.3, pop: 35652307 },
  'vu': { name: "Vanuatu", m: 168.3, f: 160.5, pop: 320409 },
  've': { name: "Venezuela", m: 173.5, f: 160, pop: 28300854 },
  'vn': { name: "Vietnam", m: 168.9, f: 158.4, pop: 100352192 },
  'ye': { name: "Yemen", m: 164.4, f: 154.8, pop: 39390799 },
  'zm': { name: "Zambia", m: 167.6, f: 157.3, pop: 20723965 },
  'zw': { name: "Zimbabwe", m: 170.7, f: 159.8, pop: 16340822 },
};

// ---- India states --------------------------------------------------------------
// Deaton (2008), NFHS-3 (2005-06): predicted height at age 20. Telangana uses Andhra Pradesh.
// Those are 2005-06 levels, so each state is shifted up to the NCD-RisC 2019 national level while keeping the
// differences between states: men +1.8 cm, women +3.3 cm (state + shift, rounded to 0.1).
// (India national = NCD-RisC 166.5 / 155.2; the Deaton national means were 165.0 / 152.0 -> 1.5 / 3.2, close to these shifts.)
export const INDIA_STATE_SHIFT = { male: 1.8, female: 3.3 };
const DEATON_MALE = {
  'Andhra Pradesh': 165.0,
  'Arunachal Pradesh': 160.5,
  'Assam': 163.6,
  'Bihar': 163.8,
  'Chhattisgarh': 163.9,
  'Delhi': 165.8,
  'Goa': 166.2,
  'Gujarat': 166.3,
  'Haryana': 168.1,
  'Himachal Pradesh': 167.1,
  'Jammu & Kashmir': 168.3,
  'Jharkhand': 162.7,
  'Karnataka': 166.0,
  'Kerala': 168.3,
  'Madhya Pradesh': 165.7,
  'Maharashtra': 166.1,
  'Manipur': 163.5,
  'Meghalaya': 157.2,
  'Mizoram': 163.3,
  'Nagaland': 163.1,
  'Odisha': 163.0,
  'Punjab': 168.6,
  'Rajasthan': 167.5,
  'Sikkim': 160.7,
  'Tamil Nadu': 165.8,
  'Telangana': 165.0,
  'Tripura': 161.6,
  'Uttar Pradesh': 164.6,
  'Uttarakhand': 165.4,
  'West Bengal': 164.6,
};
const DEATON_FEMALE = {
  'Andhra Pradesh': 152.3,
  'Arunachal Pradesh': 151.0,
  'Assam': 150.6,
  'Bihar': 150.4,
  'Chhattisgarh': 151.8,
  'Delhi': 153.6,
  'Goa': 152.4,
  'Gujarat': 152.9,
  'Haryana': 154.8,
  'Himachal Pradesh': 153.9,
  'Jammu & Kashmir': 154.9,
  'Jharkhand': 150.2,
  'Karnataka': 152.7,
  'Kerala': 154.6,
  'Madhya Pradesh': 152.5,
  'Maharashtra': 152.5,
  'Manipur': 152.3,
  'Meghalaya': 149.1,
  'Mizoram': 152.0,
  'Nagaland': 152.5,
  'Odisha': 151.0,
  'Punjab': 154.6,
  'Rajasthan': 154.6,
  'Sikkim': 151.7,
  'Tamil Nadu': 153.4,
  'Telangana': 152.3,
  'Tripura': 150.2,
  'Uttar Pradesh': 150.7,
  'Uttarakhand': 153.1,
  'West Bengal': 151.1,
};
const shiftMap = (map, d) => Object.fromEntries(Object.entries(map).map(([k, v]) => [k, Math.round((v + d) * 10) / 10]));
export const STATE_MALE_MEAN = shiftMap(DEATON_MALE, INDIA_STATE_SHIFT.male);
export const STATE_FEMALE_MEAN = shiftMap(DEATON_FEMALE, INDIA_STATE_SHIFT.female);
const STATE_MEANS = { male: STATE_MALE_MEAN, female: STATE_FEMALE_MEAN };

export const STATE_CODES = {
  'Andhra Pradesh': 'ap',
  'Arunachal Pradesh': 'ar',
  'Assam': 'as',
  'Bihar': 'br',
  'Chhattisgarh': 'cg',
  'Delhi': 'dl',
  'Goa': 'ga',
  'Gujarat': 'gj',
  'Haryana': 'hr',
  'Himachal Pradesh': 'hp',
  'Jammu & Kashmir': 'jk',
  'Jharkhand': 'jh',
  'Karnataka': 'ka',
  'Kerala': 'kl',
  'Madhya Pradesh': 'mp',
  'Maharashtra': 'mh',
  'Manipur': 'mn',
  'Meghalaya': 'ml',
  'Mizoram': 'mz',
  'Nagaland': 'nl',
  'Odisha': 'od',
  'Punjab': 'pb',
  'Rajasthan': 'rj',
  'Sikkim': 'sk',
  'Tamil Nadu': 'tn',
  'Telangana': 'ts',
  'Tripura': 'tr',
  'Uttar Pradesh': 'up',
  'Uttarakhand': 'uk',
  'West Bengal': 'wb',
};
export const CODE_TO_STATE = Object.fromEntries(Object.entries(STATE_CODES).map(([n, c]) => [c, n]));

// ---- math ----------------------------------------------------------------------
export function normalCdf(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  let p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  if (z > 0) p = 1 - p;
  return p;
}
export function normalPdf(x, mean, sd) {
  return (1 / (sd * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * Math.pow((x - mean) / sd, 2));
}

const gk = (gender) => (gender === 'male' ? 'm' : 'f');

// A distribution is a weighted mixture of normals: { comps: [{ m, sd, w }], mean }.
// One component for a country / state, one per country (population-weighted) for the World.
const worldCache = {};
function worldDist(gender) {
  if (worldCache[gender]) return worldCache[gender];
  const list = Object.values(COUNTRIES);
  const total = list.reduce((a, c) => a + c.pop, 0);
  const comps = list.map((c) => ({ m: c[gk(gender)], sd: SD[gender], w: c.pop / total }));
  const mean = comps.reduce((a, c) => a + c.w * c.m, 0);
  return (worldCache[gender] = { comps, mean, sd: null });
}
export const WORLD_POP = Object.values(COUNTRIES).reduce((a, c) => a + c.pop, 0);

export function getDist({ gender, country = 'in', state = '' }) {
  if (gender !== 'male' && gender !== 'female') return null;
  if (country === 'w') return worldDist(gender);
  const c = COUNTRIES[country];
  if (!c) return null;
  let mean = c[gk(gender)];
  if (country === 'in' && state && STATE_MEANS[gender][state] != null) mean = STATE_MEANS[gender][state];
  const sd = SD[gender];
  return { comps: [{ m: mean, sd, w: 1 }], mean, sd };
}

// P(X <= x), P(X >= x) and density of the mixture. Tails are summed directly (no 1 - p) so very rare heights stay accurate.
export const cdf = (dist, x) => dist.comps.reduce((a, c) => a + c.w * normalCdf((x - c.m) / c.sd), 0);
export const upperTail = (dist, x) => dist.comps.reduce((a, c) => a + c.w * normalCdf((c.m - x) / c.sd), 0);
export const pdf = (dist, x) => dist.comps.reduce((a, c) => a + c.w * normalPdf(x, c.m, c.sd), 0);
// P(low < X < high); uses the upper tails when the band sits above a component's mean, to avoid cancellation.
export function bandProb(dist, low, high) {
  return dist.comps.reduce((a, c) => {
    const zl = (low - c.m) / c.sd, zh = (high - c.m) / c.sd;
    const p = zl + zh > 0 ? normalCdf(-zl) - normalCdf(-zh) : normalCdf(zh) - normalCdf(zl);
    return a + c.w * p;
  }, 0);
}
// Sum over 2cm bands of P(band)^2: the chance that two random people land in the same band (for the "any pair" stat).
export function sameBandMass(dist) {
  let mass = 0;
  for (let cm = 120; cm <= 230; cm += 2) {
    const p = bandProb(dist, cm - 1, cm + 1);
    mass += p * p;
  }
  return mass;
}

export function getStanding(percentile) {
  const share = percentile >= 50 ? percentile : 100 - percentile;
  const direction = percentile >= 50 ? 'Taller' : 'Shorter';
  const tier =
    share >= 99 ? 'Legend panel' :
    share >= 95 ? 'Final-boss height' :
    share >= 85 ? 'Tall arc' :
    share >= 65 ? 'Above-average frame' :
    share >= 50 ? 'Main-cast range' :
    'Common panel';

  return {
    share: Math.round(share * 10) / 10,
    direction,
    tail: percentile >= 50 ? 'top' : 'bottom',
    tier,
  };
}

// ---- formatting ----------------------------------------------------------------
export function fmtCm(v) { return String(+Number(v).toFixed(1)); }
export function fmtFtIn(cm) {
  const total = Math.round(cm / 2.54);
  return Math.floor(total / 12) + "'" + (total % 12) + '"';
}

// 12345 -> "12K", 3400000 -> "3.4M", 1.2e9 -> "1.2B" (one decimal below 10, none above)
function compact(n) {
  const units = [[1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
  const fmt = (q) => (q < 10 ? String(+q.toFixed(1)) : String(Math.round(q)));
  for (let i = 0; i < units.length; i++) {
    const [v, u] = units[i];
    if (n < v) continue;
    let s = fmt(n / v);
    if (+s >= 1000 && i > 0) return fmt(n / units[i - 1][0]) + units[i - 1][1]; // 999.6K -> 1M
    return s + u;
  }
  return String(Math.round(n));
}
// "37", "12K", "3.4M", "1.2B", "10B+" (the "1 in " part is added by oneInText)
export function oneInShort(x) {
  if (!isFinite(x) || x >= 1e10) return '10B+';
  if (Math.round(x) < 1000) return String(Math.round(x));
  return compact(x);
}
export function oneInText(x) { return '1 in ' + oneInShort(x); }

// Count of people: India -> lakh / crore, everywhere else -> K / M / B.
export function formatCount(n, indian) {
  if (!(n >= 1)) return n > 0 ? '<1' : '0';
  if (indian) {
    if (n >= 1e7) return (n / 1e7).toFixed(1) + ' crore';
    if (n >= 1e5) return (n / 1e5).toFixed(1) + ' lakh';
    return Math.round(n).toLocaleString('en-IN');
  }
  if (Math.round(n) < 1000) return String(Math.round(n));
  return compact(n);
}

// ---- share codes ---------------------------------------------------------------
// Long form (still accepted): <height><m|f>-<region>, region = <cc> | in-<state> | w, e.g. 168m-in-wb.
// Short form (what links use now): 4 base-36 characters such as "k7q2". It packs height, gender and region
// and scrambles them with an affine map, so the link does not show the height or place.
// REGIONS is append-only in spirit: it is built from sorted country codes and the state list, so changing those
// tables changes old short codes. Long codes keep working regardless.
const REGIONS = ['w', ...Object.keys(COUNTRIES).sort(), ...Object.values(STATE_CODES).map(c => 'in-' + c)];
const REGION_INDEX = Object.fromEntries(REGIONS.map((r, i) => [r, i]));
const H_MIN = 130, H_SPAN = 91; // 130..220
const SPACE = H_SPAN * 2 * REGIONS.length;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
let MUL = 7919; while (gcd(MUL, SPACE) !== 1) MUL += 2;
const OFFSET = 91583 % SPACE;
function modInverse(a, m) { // extended Euclid
  let [r0, r1, t0, t1] = [m, a % m, 0, 1];
  while (r1) { const q = Math.floor(r0 / r1); [r0, r1] = [r1, r0 - q * r1]; [t0, t1] = [t1, t0 - q * t1]; }
  return ((t0 % m) + m) % m;
}
const MUL_INV = modInverse(MUL, SPACE);

function parseLong(code) {
  const m = /^(\d{3})([mf])-(w|[a-z]{2})(?:-([a-z]{2}))?$/.exec(code);
  if (!m) return null;
  const height = Number(m[1]);
  if (height < 130 || height > 220) return null;
  const country = m[3];
  if (country !== 'w' && !COUNTRIES[country]) return null;
  let state = '';
  if (m[4]) {
    if (country !== 'in') return null;
    state = CODE_TO_STATE[m[4]];
    if (!state) return null;
  }
  return { height, gender: m[2] === 'm' ? 'male' : 'female', country, state };
}

function parseShort(code) {
  if (!/^[0-9a-z]{4}$/.test(code)) return null;
  const v = parseInt(code, 36) % SPACE; // the 4-char value carries a filler multiple of SPACE (see makeCode)
  const n = Number((BigInt(v - OFFSET + SPACE) * BigInt(MUL_INV)) % BigInt(SPACE));
  const region = REGIONS[n % REGIONS.length];
  const rest = Math.floor(n / REGIONS.length);
  const height = H_MIN + Math.floor(rest / 2);
  const gender = rest % 2 ? 'female' : 'male';
  if (region.startsWith('in-')) return { height, gender, country: 'in', state: CODE_TO_STATE[region.slice(3)] };
  return { height, gender, country: region, state: '' };
}

export function parseCode(code) {
  const c = String(code || '').toLowerCase();
  return parseShort(c) || parseLong(c);
}

export function makeLongCode({ height, gender, country = 'in', state }) {
  return String(Math.round(height)) + (gender === 'male' ? 'm' : 'f') + '-' + country +
    (country === 'in' && state && STATE_CODES[state] ? '-' + STATE_CODES[state] : '');
}

export function makeCode({ height, gender, country = 'in', state }) {
  const h = Math.round(height);
  const region = country === 'in' && state && STATE_CODES[state] ? 'in-' + STATE_CODES[state] : country;
  const ri = REGION_INDEX[region];
  if (ri == null || h < H_MIN || h >= H_MIN + H_SPAN) return makeLongCode({ height, gender, country, state });
  const n = ((h - H_MIN) * 2 + (gender === 'male' ? 0 : 1)) * REGIONS.length + ri;
  const v = Number((BigInt(n) * BigInt(MUL) + BigInt(OFFSET)) % BigInt(SPACE));
  // add a deterministic filler multiple of SPACE so every code is a full 4 characters and looks varied
  const maxK = Math.floor((36 ** 4 - 1 - v) / SPACE), minK = Math.ceil((36 ** 3 - v) / SPACE);
  const k = minK + ((n * 31 + 7) % (maxK - minK + 1));
  return (v + k * SPACE).toString(36);
}

// ---- the result ------------------------------------------------------------------
// Country names that read with "the" in a sentence ("men in the Netherlands").
const THE_NAMES = new Set(['Netherlands', 'United States', 'United Kingdom', 'Philippines', 'Bahamas', 'Gambia', 'Maldives',
  'Marshall Islands', 'Solomon Islands', 'Cook Islands', 'United Arab Emirates', 'Central African Republic',
  'Dominican Republic', 'Comoros', 'Seychelles']);
export function withThe(name) { return THE_NAMES.has(name) ? 'the ' + name : name; }

export function computeResult({ height, gender, country = 'in', state = '' }) {
  height = Number(height);
  const dist = getDist({ gender, country, state });
  if (!dist || !isFinite(height)) return null;
  if (!(country === 'in' && state && STATE_MEANS[gender][state] != null)) state = '';

  const lower = cdf(dist, height);
  const upper = upperTail(dist, height);
  const percentile = lower >= 0.5 ? 100 - upper * 100 : lower * 100;
  const tailPct = Math.min(lower, upper) * 100; // smaller tail, in %
  const oneInX = tailPct > 0 ? 100 / tailPct : Infinity;
  const diff = Math.round((height - dist.mean) * 10) / 10;
  const standing = getStanding(percentile);
  const rawShare = percentile >= 50 ? percentile : 100 - percentile;
  const shareText = rawShare >= 99.95 ? '>99.9%' : standing.share + '%';

  const group = gender === 'male' ? 'men' : 'women';
  const regionName = country === 'w' ? 'World' : state || COUNTRIES[country].name;
  const audience = country === 'w' ? group + ' worldwide' : group + ' in ' + withThe(regionName);
  // full sentence, e.g. "Taller than 70% of men in India" / "Taller than over 99.9% of men in India"
  const sentence = standing.direction + ' than ' + (rawShare >= 99.95 ? 'over 99.9%' : standing.share + '%') + ' of ' + audience;

  return {
    height, gender, country, state, dist, mean: dist.mean, percentile, tailPct, oneInX, diff, standing, audience, regionName,
    share: standing.share,
    shareText,
    sentence,
    direction: standing.direction,
    tail: standing.tail,
    tier: standing.tier,
    oneInText: oneInText(oneInX),
    rarityText: standing.tail.toUpperCase() + ' ' + oneInText(oneInX),
    band: bandProb(dist, height - 1, height + 1), // P(within +-1cm) under the selected distribution
    feetInches: fmtFtIn(height),
    code: makeCode({ height, gender, country, state }),
  };
}

// "How many people are around your height?": band probability x (country pop x ADULT_SHARE per sex).
// A state shows the India-wide count (labelled India); the World uses the total population.
export function populationEstimate(r) {
  let size, band = r.band, where, indian = false;
  if (r.country === 'w') {
    size = WORLD_POP * ADULT_SHARE; where = 'worldwide';
  } else if (r.state) {
    size = COUNTRIES.in.pop * ADULT_SHARE; where = 'in India'; indian = true;
    band = bandProb(getDist({ gender: r.gender, country: 'in' }), r.height - 1, r.height + 1);
  } else {
    size = COUNTRIES[r.country].pop * ADULT_SHARE; where = 'in ' + withThe(COUNTRIES[r.country].name); indian = r.country === 'in';
  }
  return { count: band * size, where, indian };
}

// Marks for "Your height, in perspective": [{ tag, x (cm), you?, kind, cc?, state? }], measured under the selected distribution.
// `tag` is the English label (used by the API); `kind` ('you' | 'avg' | 'world' | 'india' | 'tallest' | 'shortest') plus
// `cc` (country code) / `state` let the page rebuild the label in another language.
export function comparisonPoints(r) {
  const k = gk(r.gender);
  const countries = Object.entries(COUNTRIES);
  const tallest = countries.reduce((a, c) => (c[1][k] > a[1][k] ? c : a));
  const shortest = countries.reduce((a, c) => (c[1][k] < a[1][k] ? c : a));
  const pts = [{ tag: 'You', x: r.height, you: true, kind: 'you' }];
  if (r.country === 'w') {
    pts.push({ tag: 'World average', x: worldDist(r.gender).mean, kind: 'world' });
    pts.push({ tag: tallest[1].name + ' average (tallest)', x: tallest[1][k], kind: 'tallest', cc: tallest[0] });
    pts.push({ tag: shortest[1].name + ' average (shortest)', x: shortest[1][k], kind: 'shortest', cc: shortest[0] });
  } else if (r.state) {
    const map = STATE_MEANS[r.gender];
    const names = Object.keys(map);
    const tState = names.reduce((a, n) => (map[n] > map[a] ? n : a));
    const sState = names.reduce((a, n) => (map[n] < map[a] ? n : a));
    pts.push({ tag: r.state + ' average', x: r.mean, kind: 'avg', state: r.state });
    pts.push({ tag: 'India average', x: COUNTRIES.in[k], kind: 'india' });
    pts.push({ tag: tState + ' average (tallest)', x: map[tState], kind: 'tallest', state: tState });
    pts.push({ tag: sState + ' average (shortest)', x: map[sState], kind: 'shortest', state: sState });
  } else {
    pts.push({ tag: COUNTRIES[r.country].name + ' average', x: r.mean, kind: 'avg', cc: r.country });
    pts.push({ tag: 'World average', x: worldDist(r.gender).mean, kind: 'world' });
    pts.push({ tag: tallest[1].name + ' average (tallest)', x: tallest[1][k], kind: 'tallest', cc: tallest[0] });
  }
  return pts;
}

// ---- height duel ------------------------------------------------------------------
// "Rarer" = the smaller tail percentage (the more extreme height within its own group). a, b are computeResult() results.
export function duelVerdict(a, b) {
  const lo = Math.min(a.tailPct, b.tailPct), hi = Math.max(a.tailPct, b.tailPct);
  const ratio = lo > 0 ? hi / lo : Infinity;
  if (!(ratio > 1.005)) return { winner: 'draw', ratio: 1, ratioText: '1×' };
  const text = ratio < 10 ? String(+ratio.toFixed(1)) : oneInShort(ratio);
  return { winner: a.tailPct < b.tailPct ? 'a' : 'b', ratio, ratioText: text + '×' };
}

// Tanner mid-parental (target) height, cm. Boys: (father + mother + 13) / 2, girls: (father + mother - 13) / 2.
export const MPH_RANGE_CM = 8.5; // about 95% of children land within this of the target
export function targetHeight(motherCm, fatherCm, gender) {
  return (Number(fatherCm) + Number(motherCm) + (gender === 'male' ? 13 : -13)) / 2;
}
