/* طرح برداری همه‌ی ابزارها، کالاهای تجارت و خوراک‌ها */
'use strict';
const WOOD = '#9b6b3f', IRON = '#aeb8bd', COPPER = '#c9773f', BRASS = '#e0ad42', LEATHER = '#a4623a', CLOTH = '#1f7a83', DARK = '#5d666b';
const TOOL_ART = {
  knife: `<path d="M6 44L42 8Q52 10 50 22L24 48Z" fill="${IRON}"/><path d="M24 48L16 40L8 48Q4 58 12 60Q18 60 24 48Z" fill="${WOOD}"/><path d="M14 52h.1M18 47h.1" stroke-width="3.5"/>`,
  cleaver: `<path d="M22 8H58V36H22Z" fill="${IRON}"/><path d="M22 14H16L6 56L14 60L26 30" fill="${WOOD}"/><circle cx="51" cy="15" r="3" fill="#efdfb8"/><path d="M24 32H56" stroke="#fff" fill="none"/>`,
  board: `<path d="M8 20H52V54H8Z" fill="#b98350"/><path d="M24 20V8H36V20" fill="#b98350"/><circle cx="30" cy="13" r="2.5" fill="#33231a"/><path d="M12 30Q30 26 48 31M12 42Q28 38 48 44" fill="none" stroke-width="1.3"/>`,
  pan: `<ellipse cx="25" cy="36" rx="21" ry="14" fill="${COPPER}"/><ellipse cx="25" cy="33" rx="17" ry="10" fill="#7d4524"/><path d="M44 30L62 16L64 21L46 37Z" fill="${WOOD}"/>`,
  castiron: `<ellipse cx="27" cy="38" rx="24" ry="16" fill="#3d4448"/><ellipse cx="27" cy="34" rx="19" ry="11" fill="#262b2e"/><path d="M48 32L62 24V32L50 40Z" fill="#3d4448"/><path d="M16 34Q27 28 38 34" stroke="#8b979d" fill="none"/>`,
  pot: `<path d="M10 24H54L50 54Q32 62 14 54Z" fill="${COPPER}"/><ellipse cx="32" cy="24" rx="22" ry="7" fill="#7d4524"/><path d="M10 30Q0 32 9 40M54 30Q64 32 55 40" fill="none" stroke-width="4"/><path d="M20 34L22 50" stroke="#f3c79a" fill="none"/>`,
  clay: `<path d="M20 22Q4 40 18 56H46Q60 40 44 22Z" fill="#b4623c"/><ellipse cx="32" cy="22" rx="13" ry="5" fill="#8a4326"/><path d="M22 14Q32 6 42 14L40 20H24Z" fill="#c97a4f"/><path d="M14 38Q32 44 50 38" fill="none" stroke="#efdfb8"/>`,
  pressure: `<path d="M12 28H52V54Q32 60 12 54Z" fill="${IRON}"/><path d="M10 28Q12 16 32 15Q52 16 54 28Z" fill="#cfd8dc"/><path d="M28 14V6H36V14M52 22H64" fill="none" stroke-width="4"/><circle cx="32" cy="42" r="6" fill="#a8362a"/><path d="M40 6Q46 2 44-2" fill="none"/>`,
  skewer: `<path d="M4 60L60 4" stroke-width="4" stroke="${DARK}"/><g fill="#a4553a"><circle cx="24" cy="40" r="8"/><circle cx="46" cy="18" r="8"/></g><path d="M28 28L36 36L41 31L33 23Z" fill="#7fae4a"/><path d="M4 60L10 54" stroke="${WOOD}" stroke-width="7"/>`,
  grill: `<path d="M6 24H58V34Q32 44 6 34Z" fill="#4c555a"/><path d="M12 24V14M22 24V14M32 24V14M42 24V14M52 24V14M8 14H56M14 38L6 60M50 38L58 60" fill="none" stroke-width="3"/><path d="M20 32Q24 26 28 32T40 32" stroke="#ff8a2a" stroke-width="4" fill="none"/>`,
  steamer: `<path d="M8 34H56V54H8Z" fill="#d8b06a"/><path d="M8 22H56V34H8Z" fill="#e6c388"/><path d="M12 22Q32 6 52 22Z" fill="#c4985a"/><path d="M16 38V52M26 38V52M38 38V52M48 38V52M20 25V32M32 25V32M44 25V32" fill="none" stroke-width="1.5"/>`,
  oven: `<path d="M6 58V34Q8 8 32 8Q56 8 58 34V58Z" fill="#b87a55"/><path d="M18 58V42Q20 28 32 28Q44 28 46 42V58Z" fill="#33231a"/><path d="M24 58Q22 46 30 40Q30 48 36 44Q42 52 40 58Z" fill="#ff8a2a"/><path d="M12 28H22M42 28H52M28 16H38" fill="none" stroke-width="1.5"/>`,
  smoker: `<path d="M14 20H50V58H14Z" fill="#6b4a34"/><path d="M8 20L32 4L56 20Z" fill="#8a5a3a"/><path d="M20 28H44M20 28V38M28 28V42M36 28V40M44 28V38" fill="none"/><path d="M18 40h6v8h-6zM33 42h7v8h-7z" fill="#a4362a"/><path d="M40 6Q46 0 42-4" fill="none" stroke="#777"/>`,
  whisk: `<path d="M34 34L52 8" stroke="${WOOD}" stroke-width="8"/><path d="M34 34Q6 34 8 58Q32 60 34 34M34 34Q16 42 8 58Q26 52 34 34" fill="none" stroke="${DARK}" stroke-width="2.6"/>`,
  plate: `<ellipse cx="32" cy="36" rx="29" ry="18" fill="#dfeef0"/><ellipse cx="32" cy="34" rx="18" ry="10" fill="#fff"/><path d="M8 32Q12 26 18 24M46 24Q54 27 56 32M12 46Q18 51 25 52M39 52Q48 50 52 46" stroke="${CLOTH}" stroke-width="3.4" fill="none"/>`,
  thermo: `<circle cx="44" cy="18" r="15" fill="#f6ead0"/><path d="M44 18L51 11" stroke="#a8181b" stroke-width="3"/><path d="M34 28L6 60" stroke="${DARK}" stroke-width="4"/><path d="M34 18H37M44 7V10M52 18H55" fill="none"/>`,
  tent: `<path d="M32 8L60 56H4Z" fill="#c9a26a"/><path d="M32 8L42 56H22Z" fill="#5a3b25"/><path d="M32 8V2M12 42L22 46M52 42L42 46" fill="none"/><path d="M10 50H54" stroke="${CLOTH}" stroke-width="4"/>`,
  bag: `<path d="M8 24Q6 12 20 12H52Q60 12 58 24V46Q58 56 48 56H18Q8 56 8 46Z" fill="${CLOTH}"/><path d="M8 24Q32 36 58 24" fill="none"/><ellipse cx="33" cy="19" rx="16" ry="7" fill="#f3e3bd"/><path d="M20 38V52M34 40V54M47 38V52" fill="none" stroke-width="1.4"/>`,
  lamp: `<path d="M18 24H46L42 52H22Z" fill="#ffe08a"/><path d="M14 24L22 14H42L50 24ZM18 52H46V60H18Z" fill="${BRASS}"/><path d="M24 14Q32-2 40 14" fill="none" stroke-width="3"/><path d="M32 48Q24 40 32 30Q40 40 32 48Z" fill="#ff8a2a"/>`,
  flint: `<path d="M8 38L22 24L34 34L26 52L12 50Z" fill="#6e7a80"/><path d="M34 12Q58 12 56 34Q54 46 44 46L42 38Q48 36 48 30Q46 20 34 20Z" fill="${IRON}"/><path d="M34 40L40 34M38 48L46 52M30 22L26 14" stroke="#ff8a2a" stroke-width="3"/>`,
  flask: `<path d="M24 14Q8 26 10 44Q14 60 32 60Q50 60 54 44Q56 26 40 14Z" fill="${LEATHER}"/><path d="M26 4H38V14H26Z" fill="${WOOD}"/><path d="M14 40Q32 50 50 40" fill="none" stroke="#f3e3bd"/><path d="M40 10Q60 8 54 34" fill="none"/>`,
  cloak: `<path d="M22 8Q32 16 42 8L58 56Q32 64 6 56Z" fill="#a4362a"/><path d="M32 14V60" fill="none"/><path d="M10 50Q32 58 54 50" stroke="${BRASS}" stroke-width="4" fill="none"/><circle cx="32" cy="14" r="4" fill="${BRASS}"/>`,
  raincoat: `<path d="M22 12Q32 0 42 12L60 34L50 40V60H14V40L4 34Z" fill="#e6b93a"/><path d="M32 18V60M24 14Q32 22 40 14" fill="none"/><path d="M8 10V16M56 8V14M60 18V24" stroke="#4f8fb5" stroke-width="3"/>`,
  boots: `<path d="M10 8H28V40L40 46Q46 50 44 56H10Z" fill="${LEATHER}"/><path d="M30 14H46V38L58 46Q62 52 58 56H46" fill="#8a4e2c"/><path d="M8 56H46V61H8Z" fill="#33231a"/><path d="M14 18H26M14 26H26" fill="none" stroke="#f3e3bd"/>`,
  soap: `<path d="M8 34L40 26L56 36V48L24 58L8 46Z" fill="#cfe6bd"/><path d="M8 34L24 44L56 36M24 44V58" fill="none"/><circle cx="20" cy="18" r="7" fill="#e6f4f7"/><circle cx="34" cy="12" r="4" fill="#e6f4f7"/>`,
  spear: `<path d="M8 60L46 18" stroke="${WOOD}" stroke-width="5"/><path d="M42 14L60 4L52 24L46 26Z" fill="${IRON}"/><path d="M38 24L44 30" stroke="#a8362a" stroke-width="6"/>`,
  bow: `<path d="M16 6Q60 16 50 52Q48 58 42 60" fill="none" stroke="${WOOD}" stroke-width="6"/><path d="M16 6L42 60" stroke-width="1.6"/><path d="M4 48L46 24" stroke="${DARK}" stroke-width="2.6"/><path d="M42 20L54 19L47 29Z" fill="${IRON}"/><path d="M4 48L2 40M4 48L12 50" stroke="#a8362a" stroke-width="3"/>`,
  blade: `<path d="M20 40Q28 14 58 4Q50 30 28 48Z" fill="${IRON}"/><path d="M12 34L34 54" stroke="${BRASS}" stroke-width="6"/><path d="M20 46L8 58" stroke="#a8362a" stroke-width="7"/><path d="M28 40Q36 24 50 12" stroke="#fff" fill="none"/>`,
  shield: `<circle cx="32" cy="32" r="27" fill="${COPPER}"/><circle cx="32" cy="32" r="18" fill="#a8362a"/><path d="M22 34Q14 24 20 16Q24 26 30 26H34Q40 26 44 16Q50 24 42 34L36 46H28Z" fill="${BRASS}"/>`,
  rod: `<path d="M6 60L50 6" stroke="${WOOD}" stroke-width="4.5"/><path d="M50 6Q60 26 52 46" fill="none" stroke-width="1.4"/><path d="M52 46Q58 54 50 55Q46 53 48 50" fill="none" stroke="${DARK}" stroke-width="2.6"/><circle cx="55" cy="32" r="4" fill="#a8362a"/>`,
  hoe: `<path d="M10 60L46 14" stroke="${WOOD}" stroke-width="5"/><path d="M34 6L58 22L50 34Q44 20 34 16Z" fill="${IRON}"/>`,
  pick: `<path d="M14 60L42 20" stroke="${WOOD}" stroke-width="6"/><path d="M16 16Q40 4 60 38Q42 24 14 22Z" fill="${IRON}"/>`,
  lens: `<circle cx="27" cy="27" r="20" fill="#cfe9ee"/><circle cx="27" cy="27" r="20" fill="none" stroke="${BRASS}" stroke-width="5"/><path d="M42 42L58 58" stroke="${WOOD}" stroke-width="8"/><path d="M27 12V42M12 27H42" fill="none" stroke-width="1.2"/>`,
  pestle: `<path d="M10 30H54Q52 56 32 56Q12 56 10 30Z" fill="${BRASS}"/><path d="M24 56H40V61H24Z" fill="${BRASS}"/><path d="M34 32L52 4" stroke="#c98f45" stroke-width="8"/>`,
  beds: `<path d="M4 40H60V58H4Z" fill="#7a4e2e"/><path d="M8 40V34M22 40V28M38 40V30M52 40V34" fill="none"/><g fill="#7fae4a"><circle cx="8" cy="30" r="6"/><circle cx="22" cy="22" r="8"/><circle cx="38" cy="25" r="7"/><circle cx="53" cy="29" r="6"/></g><path d="M4 48H60" fill="none"/>`,
  sack: `<path d="M12 26Q6 58 20 60H44Q58 58 52 26Z" fill="${LEATHER}"/><path d="M12 26Q32 6 52 26Q32 34 12 26Z" fill="#c4834f"/><path d="M26 30H38V42H26Z" fill="${BRASS}"/><path d="M18 18Q32-4 46 18" fill="none" stroke-width="4"/>`,
};
const GOOD_ART = {
  salt: `<path d="M4 54Q20 50 32 14Q44 50 60 54Q32 62 4 54Z" fill="#f4f1ea"/><path d="M24 44h.1M34 34h.1M40 50h.1M30 54h.1" stroke-width="3"/>`,
  dates: `<path d="M32 4Q28 20 32 30" fill="none"/><g fill="#7a3b1d"><ellipse cx="20" cy="34" rx="8" ry="12"/><ellipse cx="44" cy="34" rx="8" ry="12"/><ellipse cx="32" cy="46" rx="8" ry="13"/></g><path d="M32 12Q14 4 6 14M32 12Q50 4 58 14" stroke="#5f8a4a" stroke-width="4" fill="none"/>`,
  copper: `<path d="M8 28Q32 40 56 28Q54 56 32 56Q10 56 8 28Z" fill="${COPPER}"/><ellipse cx="32" cy="28" rx="24" ry="7" fill="#7d4524"/><path d="M16 40L22 50" stroke="#f3c79a" fill="none"/><path d="M42 6H56V18H42Z" fill="${COPPER}"/>`,
  spice: `<path d="M6 40H58L50 60H14Z" fill="#b98350"/><path d="M10 40Q20 14 30 40Z" fill="#c0392b"/><path d="M28 40Q38 10 48 40Z" fill="#e2a62f"/><path d="M42 40Q50 24 56 40Z" fill="#7a4a21"/>`,
  turquoise: `<path d="M18 10H46L60 28L32 60L4 28Z" fill="#2fa3a3"/><path d="M4 28H60M18 10L24 28L32 60L40 28L46 10" fill="none" stroke-width="1.4"/>`,
  silk: `<path d="M8 14Q30 4 46 14V48Q30 38 8 48Z" fill="#a4435f"/><ellipse cx="48" cy="31" rx="9" ry="19" fill="#c96b85"/><ellipse cx="48" cy="31" rx="3" ry="8" fill="#5a3b25"/><path d="M12 22Q28 14 40 21M12 36Q28 28 40 35" fill="none" stroke="#f3e3bd"/>`,
  china: `<path d="M24 6H40V16Q58 28 50 46Q46 58 40 60H24Q18 58 14 46Q6 28 24 16Z" fill="#f2f6f8"/><path d="M14 34Q24 24 32 34T50 34M22 48Q32 42 42 48" stroke="#2c5fa0" stroke-width="3" fill="none"/>`,
  carpet: `<path d="M6 14H58V50H6Z" fill="#a8362a"/><path d="M12 20H52V44H12Z" fill="#22496b"/><path d="M32 22L44 32L32 42L20 32Z" fill="${BRASS}"/><path d="M6 14V8M16 14V8M26 14V8M38 14V8M48 14V8M58 14V8M6 50V56M16 50V56M26 50V56M38 50V56M48 50V56M58 50V56" fill="none"/>`,
  pearl: `<path d="M4 34Q32 10 60 34Q32 62 4 34Z" fill="#c9b8c9"/><circle cx="32" cy="32" r="12" fill="#fbf7f2"/><circle cx="28" cy="28" r="3.5" fill="#fff" stroke="none"/>`,
};
const FOOD_SHAPE = {
  meat: c => `<path d="M10 40Q4 18 26 12Q50 6 54 26Q58 48 34 52Q16 56 10 40Z" fill="${c}"/><path d="M20 36Q18 24 30 22Q44 20 44 30Q42 42 30 42Q22 42 20 36Z" fill="#f3d9c6"/><circle cx="33" cy="31" r="4" fill="#fff"/>`,
  leg: c => `<path d="M12 34Q8 12 30 10Q52 12 46 34Q42 46 30 46Q16 46 12 34Z" fill="${c}"/><path d="M38 42L52 56" stroke="#f6ead0" stroke-width="8"/><circle cx="55" cy="54" r="4" fill="#f6ead0"/><circle cx="51" cy="59" r="4" fill="#f6ead0"/>`,
  fish: c => `<path d="M6 32Q24 10 46 32Q24 54 6 32Z" fill="${c}"/><path d="M44 32L60 18V46Z" fill="${c}"/><circle cx="17" cy="29" r="2.6" fill="#33231a"/><path d="M26 22Q32 32 26 42M34 24Q39 32 34 40" fill="none"/>`,
  egg: c => `<path d="M32 6C46 6 52 32 52 40C52 54 42 60 32 60C22 60 12 54 12 40C12 32 18 6 32 6Z" fill="${c}"/>`,
  link: c => `<path d="M10 14Q8 50 50 54" stroke="${c}" stroke-width="15" fill="none"/><path d="M10 14Q8 50 50 54" fill="none" stroke="#fff5" stroke-width="3"/>`,
  block: c => `<path d="M6 26L34 16L58 26V44L30 56L6 44Z" fill="${c}"/><path d="M6 26L30 36L58 26M30 36V56" fill="none"/>`,
  bulb: c => `<path d="M32 10Q34 20 50 32Q56 56 32 58Q8 56 14 32Q30 20 32 10Z" fill="${c}"/><path d="M32 16Q22 36 28 57M32 16Q42 36 36 57" fill="none" stroke-width="1.4"/><path d="M32 10L28 3M32 10L37 3" stroke="#5f8a4a" stroke-width="3"/>`,
  root: c => `<path d="M20 22Q34 10 44 22Q42 44 28 62Q16 40 20 22Z" fill="${c}"/><path d="M32 18Q24 4 18 4M32 18Q32 4 34 2M32 18Q42 6 48 6" stroke="#5f8a4a" stroke-width="4" fill="none"/><path d="M24 32H30M34 40H29" fill="none"/>`,
  round: c => `<path d="M32 18Q14 8 8 30Q8 58 32 58Q56 58 56 30Q50 8 32 18Z" fill="${c}"/><path d="M32 18Q32 8 38 4" fill="none"/>${leaf(34, 12, -20)}<path d="M16 30Q18 22 24 22" stroke="#fff" fill="none"/>`,
  leafy: c => `${leaf(32, 56, -130, c)}${leaf(32, 56, -100, c)}${leaf(32, 56, -70, c)}${leaf(32, 56, -45, c)}<path d="M32 60V30" stroke="${c}" stroke-width="5"/><g transform="translate(32 56) scale(1.9)">${leaf(0, 0, -90, c)}</g>`,
  long: c => `<path d="M14 12Q28 10 44 30Q60 52 46 58Q28 58 16 36Q8 20 14 12Z" fill="${c}"/><path d="M14 12L6 4" stroke="#5f8a4a" stroke-width="6"/><path d="M22 20Q34 28 42 44" fill="none" stroke="#fff6" stroke-width="3"/>`,
  cap: c => RARE_ART.cap(c), bunch: c => RARE_ART.berry(c),
  sack: c => `<path d="M14 24Q4 58 18 60H46Q60 58 50 24Z" fill="#d8b98a"/><path d="M14 24Q32 10 50 24Q32 34 14 24Z" fill="${c}"/><path d="M20 40H44V52H20Z" fill="${c}"/>`,
  loaf: c => `<path d="M6 42Q4 20 32 18Q60 20 58 42Q32 54 6 42Z" fill="${c}"/><path d="M18 26L24 36M30 23L34 34M42 25L44 35" fill="none" stroke="#fbe9c0" stroke-width="3"/>`,
  bottle: c => `<path d="M26 4H38V18Q48 24 48 34V60H16V34Q16 24 26 18Z" fill="${c}"/><path d="M16 38H48V52H16Z" fill="#f6ead0"/><path d="M25 3H39V9H25Z" fill="${WOOD}"/>`,
  jar: c => `<path d="M14 18H50V54Q50 60 44 60H20Q14 60 14 54Z" fill="${c}"/><path d="M11 8H53V18H11Z" fill="${BRASS}"/><path d="M20 30H44V46H20Z" fill="#f6ead0"/>`,
  cup: c => `<path d="M10 24H46V46Q44 58 28 58Q12 58 10 46Z" fill="#f6ead0"/><ellipse cx="28" cy="24" rx="18" ry="6" fill="${c}"/><path d="M46 28Q60 28 56 40Q52 46 45 44" fill="none" stroke-width="4"/><path d="M22 14Q18 8 23 3M34 14Q30 8 35 3" fill="none"/>`,
  box: c => `<path d="M8 14H56V58H8Z" fill="${c}"/><path d="M8 14L16 6H48L56 14" fill="#fff6"/><path d="M16 26H48V44H16Z" fill="#f6ead0"/><path d="M22 32H42M22 38H36" fill="none"/>`,
  can: c => `<path d="M12 12V52Q32 62 52 52V12Z" fill="${c}"/><ellipse cx="32" cy="12" rx="20" ry="6" fill="${IRON}"/><path d="M12 24Q32 34 52 24M12 42Q32 52 52 42" fill="none" stroke="#f6ead0" stroke-width="3"/>`,
  heap: c => RARE_ART.powder(c),
  drop: c => RARE_ART.drop(c),
  logs: c => `<path d="M8 40H50V54H8ZM14 24H56V38H14Z" fill="${c}"/><ellipse cx="50" cy="47" rx="5" ry="7" fill="#e6c388"/><ellipse cx="56" cy="31" rx="5" ry="7" fill="#e6c388"/>`,
  seed: c => RARE_ART.seed(c),
};
const FOOD_ART = {};
`lamb leg #b9524a|beef meat #a8362a|chicken leg #e0ad72|fish fish #7fa3b5|egg egg #f3e3cd|sausage link #a4452e|shrimp link #e88a6a|tofu block #f4efe0|jerky link #6d2f22|onion bulb #c9804a|garlic bulb #f1ebe0|carrot root #e2782a|potato long #c9a26a|tomato round #cc3a2a|spinach leafy #4f8a45|eggplant long #5b3a75|cabbage round #9ac27a|wildmush cap #a4553a|herbs leafy #6fa05a|turnip root #d9a8c4
apple round #c0392b|pomeg round #a4283a|lemon round #e8cf3a|date bunch #7a3b1d|grape bunch #6d4a8f|banana long #ecc840|berry bunch #a4283a|apricot round #e89a3a|salt heap #f4f1ea|pepper heap #4a4038|turmeric heap #e2a62f|zaferan heap #c8401f|chili long #c22a1c|cinnamon link #8f5228|cumin seed #a8834a|curry heap #d08a1f
rice sack #f6f1e4|flour sack #f3ead8|bread loaf #d19a4e|noodle box #e2b85a|lentil sack #a4623a|chickpea sack #dcb878|oat sack #cdb07a|pasta box #d9702f|milk bottle #f7f4ec|butter block #f3d25a|cheese block #eebf4a|yogurt jar #f6f1ea|cream jar #f8ecd2|kashk jar #d9cdb4|ghee jar #edb93a
soy bottle #3d2418|ketchup bottle #b82a1e|mayo jar #f2ead0|bbq bottle #6d2a18|vinegar bottle #c98a4a|honey jar #e6a21f|rob bottle #6d1626|oil bottle #dcc24a|miso jar #9b6238|tea cup #a8562a|coffee cup #3d2418|juice bottle #ec9a2e|soda can #b82a1e|doogh bottle #eef2ea|sharbat bottle #d96b86|cocoa cup #5d3420|broth jar #cf9a55
instant cup #e2a83a|canned can #4c7a52|sandwich loaf #e6c07a|chips box #e2b22f|choc block #5d3420|ration loaf #b98a52|cake block #eec3b0|dumpling bulb #f3e6cf|yeast heap #dcc9a0|gelatin box #dfeef0|truffle seed #33231a|vanilla link #3d2a1a|rosewater bottle #e9a0b4|seaweed leafy #234a3a|charcoal logs #3d3a38|seed seed #d9b45a|seedveg seed #7fae4a|water drop #6ea9c4|wood logs #9b6b3f`.split(/[|\n]/).forEach(x => { const [id, shape, color] = x.trim().split(' '); FOOD_ART[id] = [shape, color]; });
const HIDE = { 'گوشت سرخ': '#a8362a', 'گوشت سپید': '#e6b89a', 'گوشت تیره': '#5d2a35', 'ماهی': '#7fa3b5', 'گوشت سخت‌پوست': '#dd7a55', 'گوشت ژلاتینی': '#9ab58a', 'گوشت اژدر': '#d2541c' };
const pictCache = {};
/* هر ابزار، کالا یا خوراک؛ فقط با شناسه */
function pict(id) {
  if (pictCache[id]) return pictCache[id];
  const f = LD.FOOD[id], up = { lens: 'lens', pestle: 'pestle', beds: 'beds' }[id];
  let body = TOOL_ART[up || id] || GOOD_ART[id];
  if (f) { const m = f.monster && LD.MONSTERS[f.monster], [shape, color] = m ? [m.meat === 'ماهی' ? 'fish' : m.fat > 1 ? 'meat' : 'leg', HIDE[m.meat] || '#a8362a'] : FOOD_ART[id]; body = FOOD_SHAPE[shape](color) + (m && m.arcane ? '<path d="M52 4L55 11L62 14L55 17L52 24L49 17L42 14L49 11Z" fill="#ffd24a"/>' : ''); }
  return pictCache[id] = svg(body || TOOL_ART.sack);
}
const goodPict = id => svg(GOOD_ART[id]);
