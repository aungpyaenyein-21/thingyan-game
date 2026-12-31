// yangon/story.js — day 1 as data (docs/script/DAY1.md + SCENARIO v7 §3) and the little runner that plays it (T23a).
// A scene: { when, hour, where, lines: [[who, text, { to, face, act, cue, voice, mood, set }]], beats: { name: lines }, then }.
//   who   — a cast id (who() in main.js turns it into a person) · null for a row that is only a cue
//   text  — the line, word for word from DAY1.md / SCENARIO.md (never paraphrased); {name} {son} {polite} {you} {mr} follow the hero's name / gender
//   face  — CHARACTERS §14 expression · act — a chibi one-shot (T21 names) or a cast act ('loop:huddle', 'umbrella' …)
//   set   — held states put on the speaker's anim before the line ({ droop, away, hold })
//   cue   — something main.js does before the line (awaited); a cue may answer { beat: 'name' } and that beat plays in its place
//   voice — heard, not seen (off screen): the camera stays where it is
// An activity scene (1-4 … 1-8): lines = the opening up to [mission စ]; beats = what the mission plays (mid*, branch beats wrong / bolt /
// miss / shock / reset / done:broken), 'done' (or done:ok / done:broken) after it, 'tick' = May Thu's ✓ line. Each mission is
// its own file (1-4 m1.js · 1-5 m2.js · 1-6 padauk.js · 1-7 m3.js); T23c removed T23a's stand-ins (stubs.js).
// Each line waits for the player (E / tap) — T16. ?autotalk brings back the timer.

import { clusters, mm } from './hud.js?v=15';

export const NAMES = { hero: '{name}', mom: 'အမေ', bwabwa: 'ဘွားဘွား', ngazwe: 'ငဇွဲ', maythu: 'မေသူ', phoekyaw: 'ဖိုးကျော်', chocho: 'ချိုချို',
  sayagyi: 'ဆရာကြီး', kozaw: 'ကိုဇော်', auntsein: 'အန်တီစိန်', ubatin: 'ဦးဘတင်', vendor: 'ဟင်းသီးဟင်းရွက်သည်', htoohtoo: 'ထူးထူး', umyint: 'ဦးမြင့်', grocer: 'ကုန်စုံဆိုင် ဦးလေး' };

// the goal line by name (cue 'goal:<name>'): between activities it is the next item on May Thu's list (DAY1 「ရည်မှန်းချက်」)
export const GOALS = { build: 'ငါတို့ ဘာသာ ငါတို့ ဆောက်မယ်', bowl: 'ဖလား — အိမ်ရှေ့ ဝါးခုံပေါ်က ယူ',
  'list.4': 'မေသူ့ စာရင်း — ပိတ်စ (အန်တီစိန်)', 'list.5': 'မေသူ့ စာရင်း — အသံချဲ့စက် (ဦးဘတင်)', 'list.6': 'မေသူ့ စာရင်း — ပိတောက်ပန်း (မူလတန်းကျောင်း)',
  'list.7': 'မေသူ့ စာရင်း — မီးကြိုး (ကိုဇော်)', 'list.8': 'မေသူ့ စာရင်း — စက္ကူအလံ (ကုန်စုံဆိုင်)', 'list.9': 'ကွက်လပ် — မဏ္ဍပ် ဆောက်ဖို့ ပြန်သွား',
  wait: { ngazwe: 'အိမ်ရှေ့မှာ — ငဇွဲကို စောင့်', maythu: 'အိမ်ရှေ့မှာ — မေသူနဲ့ ချိုချိုကို စောင့်', phoekyaw: 'အိမ်ရှေ့မှာ — ဖိုးကျော်ကို စောင့်' }, build9: n => `မဏ္ဍပ် ဆောက် — ${mm(n)}/၆`, bowlspot: 'ဖလား — ချထားခဲ့တဲ့ နေရာ', chase: 'ဟို ကလေး — လမ်းအတိုင်း လိုက်ပြေး', nobody: 'အိမ် — ပြန်ဝင်' };

export const SCENES = {
  // pro: the Prologue — morning at the house front, the bowl on the bamboo bench, Bwa Bwa polishes it and goes in. No lines (a tap skips).
  pro: { when: 'morning', lines: [], then: '1-1' },
  // 1-1 Scene A (indoors, lines 1–9 — SCENARIO §3): Mum's rule for the day; {son} = သား / သမီး by the hero's gender
  '1-1': { when: 'morning', where: 'home', lines: [
    ['hero', 'အမေ ဒီနှစ် လမ်းထိပ်က မဏ္ဍပ်မှာ {son} သွားကစားမယ်နော်။', { to: 'mom', mood: { all: 'ok' } }],
    ['mom', 'ဟဲ့ ဒီနှစ် လမ်းထိပ်မှာ မဏ္ဍပ် မဆောက်ဘူးတဲ့။ နင့်အမေ ဂျီးထော်တွေပဲ ရှိတယ်။', { to: 'hero', face: 'sly', act: 'hips' }],
    ['hero', 'ဟင်! ဟုတ်လား ဒီနှစ် ဘာလို့ မဆောက်တာလဲ။ ငဇွဲတို့နဲ့ အတူ သွားဖို့တောင် ပြောထားပြီးပြီ။', { to: 'mom', mood: { hero: 'sad' }, face: 'worry' }],
    ['mom', 'ဆရာကြီးက တာဝန်ယူပြီး မလုပ်နိုင်တော့ဘူးတဲ့။ နင်တို့ ဒုက္ခပေးလို့ နေမှာပေါ့။', { to: 'hero' }],
    ['hero', 'ဟာ အမေကလည်း {son}တို့ ဘာမှ မလုပ်ပါဘူး{polite}။', { to: 'mom' }],
    ['bwabwa', 'ဆရာကြီးလဲ အသက်ကြီးပြီလေ မြေးရဲ့။ အသက်ကြီးလာရင် စိတ်သွားတိုင်း ကိုယ်မပါတော့ဘူး။', { to: 'hero' }],
    ['hero', 'ဟာ ဒီနှစ် သင်္ကြန်တော့ သွားပါပြီ။ ပျင်းစရာကြီး။ ငဇွဲတို့နဲ့ သွားဆော့လိုက်ဦးမယ်။', { to: 'mom', face: 'pout' }],
    ['mom', 'ဆော့မယ်ဆို ကိုယ့်ရပ်ကွက်ထဲမှာပဲ ဆော့။ လမ်းထိပ်မှာလဲ ဘာမှ ရှိတာ မဟုတ်ဘူး။', { to: 'hero' }],
    ['hero', 'ဟုတ်ကဲ့', { to: 'mom', face: 'pout', act: 'nod' }],
  ], then: '1-2' },
  // 1-2 Scene B (the house front, lines 10–36: the huddle + May Thu's list at the end): the gang gathers in order — Nga Zwe → May Thu + Cho Cho → Phoe Kyaw — and Cho Cho leads off
  '1-2': { when: 'day', lines: [
    [null, null, { cue: 'ngazwe' }],
    ['ngazwe', '{name}! ဒီနှစ် လမ်းထိပ်မှာ မဏ္ဍပ် မရှိဘူးတဲ့။', { to: 'hero', mood: { hero: 'sad', ngazwe: 'sad', maythu: 'sad', chocho: 'sad', phoekyaw: 'ok' } }],
    ['hero', 'ဟုတ်တယ် အမေ ပြောလို့ သိပြီးပြီ။', { to: 'ngazwe' }],
    ['ngazwe', 'ဘာဆက်လုပ်ကြမလဲ', { to: 'hero', act: 'scratch' }],
    ['hero', 'တို့ကောင်တွေ လာမှ တိုင်ပင်ကြမယ်။', { to: 'ngazwe' }],
    [null, null, { cue: 'maythuchocho' }],
    ['ngazwe', 'မေသူ နင် သိပြီးပြီလား။', { to: 'maythu' }],
    ['maythu', 'သိပြီးပါပြီ။', { to: 'ngazwe' }],
    ['ngazwe', 'ချိုချိုရော သိပြီးပြီလား။', { to: 'chocho' }],
    ['maythu', 'ဒီရပ်ကွက်ထဲမှာ သူ မသိတာ ဘာရှိလို့လဲ၊ ငါ့တောင် သူ ပြောပြတာ။', { to: 'ngazwe' }],
    ['chocho', 'ဟီးဟီး!', { to: 'maythu', face: 'sly' }],
    [null, null, { cue: 'bike' }],
    ['phoekyaw', 'ဘာတွေ ပြောနေကြတာလဲ၊ ငါ နောက်ကျသွားတယ်၊ အန်တီစိန် ရေမှာထားလို့ ဝင်ပို့နေတာ။ လမ်းထိပ်က မဏ္ဍပ် ဆောက်တာ သွားကြည့်ရအောင်။', { to: 'hero' }],
    ['maythu', 'သူ မသိသေးဘူး။', { to: 'phoekyaw' }],
    ['phoekyaw', 'ဘာလဲ! ဘာဖြစ်လို့လဲ!', { to: 'maythu', face: 'shock' }],
    ['maythu', 'ချိုချို ပြောပြလိုက်။', { to: 'chocho' }],
    ['chocho', 'လမ်းထိပ်က မဏ္ဍပ် မဆောက်တော့ဘူးတဲ့။ ဆရာကြီးတို့ ဒီနှစ် သင်္ကြန် အေးအေးဆေးဆေး နားချင်လို့တဲ့။ ကြီးမေ ပြောတာ ကြားခဲ့တာ။', { to: 'phoekyaw' }],
    ['phoekyaw', 'ဟုတ်လား။ ဒါဆို ဘာလုပ်ကြမှာလဲ။', { to: 'hero', mood: { phoekyaw: 'sad' } }],
    ['hero', 'လမ်းထိပ်က မဏ္ဍပ် မရှိတော့လည်း ဘာဖြစ်၊ ငါတို့ ဘာသာ ငါတို့ ဆောက်မယ်။', { to: 'phoekyaw', mood: { all: 'ok' } }],
    [null, null, { cue: 'goal:build' }],
    ['phoekyaw', 'အေး ကောင်းတယ်။', { to: 'hero' }],
    ['ngazwe', 'ဘာပစ္စည်း ရှိလို့ ဘာနဲ့ ဆောက်မှာလဲ။', { to: 'hero' }],
    ['hero', 'လိုက်ရှာမှာပေါ့။', { to: 'ngazwe' }],
    ['ngazwe', 'လိုက်ရှာရအောင် ဘယ်သူ့ဆီမှာ ဘာရှိလဲ {you} သိလို့လား။', { to: 'hero' }],
    ['maythu', 'အဲ့ဒါတော့ ငါတို့ ချိုချိုကို မေး။ ရပ်ကွက်ထဲ အပ်ကျတာ သူ အကုန်သိတယ်။', { to: 'ngazwe' }],
    [null, null, { cue: 'huddle' }],
    [null, null, { cue: 'bwabwaOut' }],
    ['bwabwa', 'မြေး၊ ဘွားဘွား ဘုန်းကြီးကျောင်း သွားလိုက်ဦးမယ်။ ညနေမှ ပြန်လာမယ်နော်။', { to: 'hero', act: 'umbrella' }],
    ['hero', 'ဟုတ်ကဲ့ ဘွားဘွား။', { to: 'bwabwa' }],
    [null, null, { cue: 'bwabwaLeave' }],
    [null, null, { cue: 'card15' }],
    [null, null, { cue: 'bucketOnRing' }],
    [null, null, { cue: 'card30' }],
    [null, null, { cue: 'closebook' }],
    ['maythu', 'ကဲ ပြီးပြီ။ ဆယ့်တစ်ခု။ ဒီနေ့ ခြောက်ခု။', { act: 'showbook' }],
    [null, null, { cue: 'list' }],
    ['ngazwe', 'ကဲ သွားကြမယ်ကွာ။', { to: 'hero' }],
    ['hero', 'ငါတို့ ပိတ်စက စမယ်။'],
    ['chocho', 'ချိုချို အရှေ့က!', { face: 'joy' }],
    [null, null, { cue: 'chochoRun' }],
  ], then: '1-3' },
  '1-3': { when: 'morning', hour: 8, lines: [
    ['ngazwe', 'ငါ့မှာ ပက်စရာ ဘာမှ မပါဘူး။', { to: 'hero', face: 'pout', act: 'shrug' }],
    ['maythu', 'နင် အိမ်က ဘာမှ မယူခဲ့ဘူးလား။', { to: 'ngazwe' }],
    ['ngazwe', 'အမေ့ ပုံးတွေက ဈေးထဲ ဆိုင်မှာ။', { to: 'maythu', face: 'pout' }],
    ['phoekyaw', 'ငါ့ ပုံးက ရေပို့ရမှာ။ မုန့် စားမလား။', { to: 'ngazwe', act: 'handover' }],
    ['ngazwe', 'မုန့်နဲ့ ဘယ်လို ပက်ရမှာလဲကွ။', { to: 'phoekyaw', face: 'mad' }],
    ['chocho', 'မြန်မြန် လာလေ!', { voice: true }],
    [null, null, { cue: 'lookBack' }],
  ], beats: {
    take: [
      ['hero', 'ခဏ… ဖိုးဖိုး့ ဖလား။ ညနေ ပြန်ထားမယ်။', { to: 'ngazwe', face: 'worry', act: 'offer' }],
      [null, null, { cue: 'offerBowl' }],
      [null, null, { cue: 'potSplash' }],
      ['ngazwe', 'ဟ… ဒါ ပက်လို့ ကောင်းတယ်ကွ။', { to: 'hero', face: 'joy' }],
      ['hero', 'ဟေ့ကောင်!', { to: 'ngazwe', face: 'wet', act: 'splash' }],
      [null, null, { cue: 'gangRun' }],
    ],
  }, then: '1-4' },
  '1-4': { when: 'day', hour: 9, item: 'cloth', lines: [
    [null, null, { cue: 'bell' }],
    ['hero', 'အန်တီစိန်! ပိတ်စ တစ်ချပ်လောက် ရနိုင်မလား{polite}။', { to: 'auntsein', act: 'shout', shot: 'balcony' }],
    ['auntsein', 'ဟယ် ကလေးတို့။ ရှိတယ်… ဒါဆို အန်တီ့ ဈေးလေး အရင် ဝယ်ပေးကြဦး။', { face: 'joy', shot: 'balcony' }],
    [null, null, { cue: 'bucketDown' }], // (not awaited: it comes down while row 3 plays)
    ['phoekyaw', 'ကိစ္စမရှိဘူး။', { to: 'auntsein' }],
  ], beats: {
    mid1: [
      ['auntsein', 'ချဉ်… (🚗ပီ ပီ!)… ရွက် တစ်စည်း! ခရမ်း… (🚗ပီ ပီ!)… သီး လေးလုံး! ပြီးတော့… (🛺ကလင် ကလင်!)… ဥ ဆယ်လုံး!', { act: 'call', shot: 'balcony' }],
      ['ngazwe', 'ဘာတဲ့… ဘာရွက်တဲ့လဲကွ။', { to: 'hero', face: 'pout', act: 'hark' }],
    ],
    mid2: [
      ['chocho', 'ချိုချို သိတယ်၊ အန်တီစိန် ဘဲဥ မကြိုက်ဘူးနော်။', { to: 'hero', face: 'sly', act: 'whisper', shot: 'cart' }],
      [null, null, { cue: 'vendorSplash' }],
    ],
    wrong: [
      ['auntsein', 'ဟဲ့ ဒါ ကန်စွန်းရွက်လေ! ပြန်လဲခဲ့။', { to: 'hero', face: 'joy', shot: 'balcony' }],
    ],
    // row 7 for the other two mistakes: only the noun swapped (docs/plans/T23b-m1.md §3 — for the creator to correct)
    'wrong:fruit': [
      ['auntsein', 'ဟဲ့ ဒါ ခရမ်းသီးလေ! ပြန်လဲခဲ့။', { to: 'hero', face: 'joy', shot: 'balcony' }],
    ],
    'wrong:egg': [
      ['auntsein', 'ဟဲ့ ဒါ ဘဲဥလေ! ပြန်လဲခဲ့။', { to: 'hero', face: 'joy', shot: 'balcony' }],
    ],
    'done:ok': [
      ['auntsein', 'တစ်လုံးမှ မကွဲဘူး! ကလေးတို့ တော်လိုက်ကြတာ။', { face: 'joy', shot: 'balcony' }],
      [null, null, { cue: 'clothDown' }],
    ],
    'done:broken': [
      ['auntsein', 'ကွဲတာတွေ ကြက်ဥကြော် လုပ်စားမယ်။ ဟိ', { face: 'joy', shot: 'balcony' }],
      [null, null, { cue: 'clothDown' }],
    ],
    tick: [
      ['maythu', 'ပိတ်စ — ရပြီ။'],
      [null, null, { cue: 'pile' }],
    ],
  }, then: '1-5' },
  '1-5': { when: 'day', hour: 10, item: 'speaker', lines: [
    ['hero', 'ဦးဘတင်! မဏ္ဍပ်အတွက် အသံချဲ့စက် ငှားလို့ ရမလား{polite}။', { to: 'ubatin' }],
    ['ubatin', 'ရတာပေါ့! ဒါပေမဲ့ ဦးလေးရဲ့ ရွှေဝါ မနက်ကတည်းက ဘယ်ရောက်သွားမှန်း မသိဘူး။', { face: 'worry' }],
    ['ubatin', 'ညောင်သံတော့ ကြားနေရတယ်။ ရှာပေးကြပါဦး။', { face: 'worry' }],
  ], beats: {
    mid1: [
      ['chocho', 'ပြေးမလိုက်နဲ့နော်… ဖြည်းဖြည်း။', { to: 'hero', face: 'sly', shot: 'slow' }],
    ],
    bolt: [
      ['ngazwe', 'ဟာ… ပြေးသွားပြန်ပြီကွာ။', { to: 'hero', face: 'pout' }],
    ],
    perch: [
      ['chocho', 'ချိုချို သိတယ်၊ ရွှေဝါက ငါးခြောက် ကြိုက်တယ်။', { to: 'hero', face: 'sly', act: 'whisper', shot: 'perch' }],
    ],
    fish: [
      ['vendor', 'ဦးဘတင့် ရွှေဝါအတွက်လား။ ရော့၊ ပိုက်ဆံ မယူပါဘူး။', { to: 'hero', face: 'joy', shot: 'stall' }],
    ],
    wait: [
      ['maythu', 'ဖိုးကျော်၊ မုန့် မဝါးနဲ့။', { to: 'phoekyaw', face: 'mad', act: 'whisper' }],
    ],
    done: [
      ['ubatin', 'ရွှေဝါ!! ဘယ်တွေ သွားနေတာလဲ သမီးရယ်။', { face: 'joy', shot: 'uncle' }],
      ['ubatin', 'ကျေးဇူးပဲ ကလေးတို့။ ယူသွား။ ဒါပေမဲ့ အကျယ်ကြီး မဖွင့်နဲ့နော်၊ ဘေးအိမ်တွေ အနှောင့်အယှက် ဖြစ်မယ်။', { face: 'joy', shot: 'uncle' }],
    ],
    tick: [
      ['maythu', 'အသံချဲ့စက် — ရပြီ။'],
      [null, null, { cue: 'pile' }],
    ],
  }, then: '1-6' },
  '1-6': { when: 'day', hour: 11, item: 'blossom', lines: [
    ['ngazwe', 'မြင့်လိုက်တာကွာ။', { to: 'hero', face: 'pout', act: 'leap', shot: 'tree' }],
    ['chocho', 'ချိုချို သိတယ်၊ ထူးထူးတို့အိမ်မှာ လှေကား ရှိတယ်။', { to: 'hero', face: 'sly', act: 'point' }],
    ['htoohtoo', 'ဟုတ်တယ်! အဖေ့ဟာ။ လာ၊ လိုက်ခဲ့!', { to: 'chocho', face: 'joy', shot: 'swing' }],
    [null, null, { cue: 'followHtoo' }],
    ['htoohtoo', 'အဖေ! ဒီကလေးတွေ လှေကား ငှားချင်လို့တဲ့!', { to: 'umyint', face: 'joy', shot: 'house' }],
    ['umyint', 'ရော့၊ ဟောင်းပေမဲ့ ခိုင်တယ်။ အကိုင်းငယ်တွေ ကျိုးတတ်တယ်၊ သတိထား တက်နော်။', { shot: 'house' }],
  ], beats: {
    miss: [
      [null, null, { cue: 'sway' }],
    ],
    done: [
      [null, null, { cue: 'cutTree' }],
      ['htoohtoo', 'ပိတောက်ပန်း မွှေးတယ်နော်!', { face: 'joy', shot: 'picked' }],
      [null, null, { cue: 'ladderStays' }],
      [null, null, { cue: 'cutMonastery' }],
      ['hero', 'ဘွားဘွား၊ ပိတောက်ပန်း။ ပထမဆုံး ခူးတဲ့ ခက်။', { to: 'bwabwa', face: 'joy', act: 'handover', shot: 'monkHero' }],
      [null, null, { cue: 'takeBlossom' }],
      ['bwabwa', 'အို… မွှေးလိုက်တာ မြေးရဲ့။ ဘုရား ကပ်လိုက်မယ်။', { to: 'hero', face: 'joy', shot: 'monk' }],
      ['bwabwa', 'မဏ္ဍပ် ဆောက်နေကြတာလား။ ဆော့ကြ ဆော့ကြ။', { shot: 'monk' }],
    ],
    tick: [
      ['maythu', 'ပိတောက်ပန်း — ရပြီ။'],
      [null, null, { cue: 'pile' }],
    ],
  }, then: '1-7' },
  '1-7': { when: 'day', hour: 14, item: 'lights', lines: [
    ['hero', 'ကိုဇော်! မီးကြိုး ရှိလား{polite}။ မဏ္ဍပ်မှာ ချိတ်ချင်လို့။', { to: 'kozaw', shot: 'zawHero' }],
    ['kozaw', 'ရှိတယ်… ဒါပေမဲ့ အစ်ကို အခု လက်မလည်ဘူး။ မမှောင်ခင် ဒီလမ်းမှာ မီးကြိုး ချိတ်ရမယ်။', { to: 'hero', face: 'worry', shot: 'zaw' }],
    ['kozaw', 'ကူပေးရင် အပို တစ်ကြိုး ပေးမယ်။', { face: 'sly', shot: 'zaw' }],
    [null, null, { cue: 'bell' }],
  ], beats: {
    p2: [
      ['kozaw', 'ချိတ်ပြီးပြီ။ မီး စမ်းဖွင့်မယ်… ပလပ်ကို ရေ မထိစေနဲ့နော်။', { face: 'worry', shot: 'plug' }],
      [null, null, { cue: 'plugRing' }],
    ],
    shock: [
      [null, null, { cue: 'plugShock' }],
      ['kozaw', 'ဗျိ… ဗျိ… ပလပ်ကို ရေ မထိစေနဲ့လို့ ပြောထားတယ်လေ!', { to: 'hero', face: 'shock' }],
    ],
    reset: [
      ['maythu', 'သုံးခါ။ ပြန်စရမယ်။', { face: 'pout' }],
    ],
    done: [
      [null, null, { cue: 'lightsOn' }],
      ['kozaw', 'ကျေးဇူးပဲ ကလေးတို့။ ရော့၊ အပို တစ်ကြိုး။', { face: 'joy', shot: 'thanks' }],
    ],
    tick: [
      ['maythu', 'မီးကြိုး — ရပြီ။', { to: 'hero', shot: 'tick' }],
      [null, null, { cue: 'pile' }],
    ],
  }, then: '1-8' },
  '1-8': { when: 'day', hour: 16, item: 'flags', lines: [
    ['maythu', 'ဦးလေး၊ စက္ကူအလံ ရှိလားရှင်။', { to: 'grocer', shot: 'shop' }],
    ['grocer', 'ရှိတယ်။ ကလေးတို့ မဏ္ဍပ်အတွက်လား။', { to: 'maythu', face: 'joy', shot: 'shop' }],
    ['hero', 'ဟုတ်ကဲ့{polite}။ {son}တို့ ဘာသာ ဆောက်နေတာ။', { to: 'grocer' }],
    ['grocer', 'ဒါဆို ယူသွား။ ပိုက်ဆံ မလိုဘူး။', { face: 'joy', shot: 'shop' }],
    ['chocho', 'ဦးလေး… ချိုချိုကို သကြားလုံးလည်း…', { to: 'grocer', face: 'sly' }],
    [null, null, { cue: 'sweets' }],
  ], beats: {
    tick: [
      ['maythu', 'စက္ကူအလံ — ရပြီ။', { shot: 'shop' }],
      [null, null, { cue: 'pile' }],
    ],
  }, then: '1-9' },
  '1-9': { when: 'day', hour: 16, lines: [
    ['maythu', 'ခြောက်ခု — ပြည့်ပြီ။ ဆောက်ရမယ်။', { act: 'closebook', shot: 'lot' }],
    ['hero', 'ငါတို့ ဘာသာ ငါတို့ ဆောက်မယ်!', { face: 'joy', act: 'cheer', shot: 'lot' }],
    [null, null, { cue: 'setdown' }],
    [null, null, { cue: 'build' }], // T26 B4: the player puts the six things up, one by one (a FREE cue)
    [null, null, { cue: 'holdMandat' }],
    [null, null, { cue: 'cardHour' }],
    [null, null, { cue: 'thura' }],
    [null, null, { cue: 'fiveSplash' }],
    [null, null, { cue: 'whistle' }],
    ['sayagyi', 'ဟွန်း… မဆိုးဘူး။', { shot: 'close' }],
    [null, null, { cue: 'longBell' }],
    ['ngazwe', '「မဆိုးဘူး」 တဲ့ကွာ။', { to: 'hero', face: 'pout', shot: 'lot' }],
    ['chocho', 'ချိုချို သိတယ်၊ ဘိုးဘိုး 「မဆိုးဘူး」 ဆိုရင် အရမ်းကောင်းတာ။', { to: 'ngazwe', face: 'sly', shot: 'lot' }],
    [null, null, { cue: 'sayaLeave' }],
  ], then: '1-10' },
  '1-10': { when: 'five', hour: 17, lines: [
    ['hero', 'ငဇွဲ၊ ဖလား ပြန်ပေး။ အိမ်ရှေ့ ပြန်ထားရမယ်။', { to: 'ngazwe', shot: 'lot' }],
    [null, null, { cue: 'patdown' }],
    [null, null, { cue: 'pointSet' }],
    ['ngazwe', '…ဟိုမှာ ချထားခဲ့တာ။', { to: 'hero', face: 'lie', act: 'point', shot: 'lot' }],
    [null, null, { cue: 'goal:bowlspot' }],
    [null, null, { cue: 'checkBowl' }],
    [null, null, { cue: 'startle' }],
    ['phoekyaw', 'ဘာလဲ! ဘာဖြစ်လို့လဲ!', { to: 'ngazwe', face: 'shock' }],
    ['maythu', 'ဒီနားမှာ ချထားတာ သေချာလား။', { to: 'ngazwe', face: 'worry' }],
    ['ngazwe', 'သေချာတယ်ကွာ… ဒီနား။', { to: 'maythu', face: 'lie', set: { droop: .6 } }],
    [null, null, { cue: 'far' }],
    ['chocho', 'ဟို… ဟိုမှာ!', { face: 'shock', act: 'point' }],
    [null, null, { cue: 'chase' }],
    ['mom', '{name}! ၅ နာရီ!', { to: 'hero', voice: true }],
    ['maythu', 'ဘွားဘွားကို ဘယ်လို ပြောရမလဲ…။', { face: 'worry', set: { droop: 1 } }],
    ['hero', 'ဘွားဘွား ညနေ ပြန်လာတော့မယ်…', { face: 'worry', set: { droop: 1 } }],
    ['ngazwe', 'ဘယ်သူမှ မပြောရ။ မနက်ဖြန် ငါတို့ ကိုယ်တိုင် ပြန်ယူမယ်။', { face: 'lie', act: 'fist', set: { droop: 1 } }],
    [null, null, { cue: 'walkHome' }],
  ], then: '1-11' },
  '1-11': { when: 'night', where: 'home', lines: [
    ['mom', 'ဟဲ့… ရွှဲနစ်နေတာပဲ။ အရင် ရေချိုးလိုက်။', { to: 'hero', face: 'sly' }],
    [null, null, { cue: 'towel' }],
    [null, null, { cue: 'toRoom' }],
    ['bwabwa', 'မြေး၊ ဒီနေ့ သင်္ကြန် ဘယ်လို လည်ခဲ့လဲ။', { to: 'hero' }],
    [null, null, { cue: 'choice' }],
    ['bwabwa', 'အင်း။', { to: 'hero' }],
    [null, null, { cue: 'ears' }],
    [null, null, { cue: 'sleep' }],
  ], beats: {
    yes: [
      ['hero', 'ပျော်တယ် ဘွားဘွား။', { to: 'bwabwa', face: 'lie' }],
    ],
    dots: [
      ['hero', '…', { to: 'bwabwa', face: 'worry' }],
    ],
  }, then: 'done' },  // stepping out of Mum's range (day 2+)
  out: { lines: [['mom', '{name}!', { voice: true }]] },
};
{ const L = SCENES['1-9'].lines; SCENES['1-9'].beats = { again: L.slice(L.findIndex(l => l[2]?.cue === 'build')) }; } // T26 B4: a reload with the mandat half up: straight on with it
// 1-11's two answers (hud.menu): 「ပျော်တယ်」 / 「…」 — then Bwa Bwa says 「အင်း」 either way
export const NIGHT = [['yes', 'ပျော်တယ်'], ['dots', '…']];

// how long a line holds before it moves on by itself (s): the time it takes to type (hud.js TYPE = 28 clusters/s) plus a reading
// pause of max(1.6, clusters × .06), never more than 8 s — no line leaves before it is typed and readable (a tap still skips)
export const hold = text => { const n = clusters(text).length; return Math.min(8, n / 28 + Math.max(1.6, n * .06)); };
export const budget = (id, beat) => { const sc = SCENES[id], ls = (beat ? sc.beats[beat] : sc.lines) ?? []; return ls.reduce((s, [, t]) => s + (t ? hold(t) : 0), 0); }; // reading time only (cues add their own)

const FREE = new Set(['checkBowl', 'chase', 'followHtoo', 'build', 'ngazwe', 'maythuchocho', 'bike']); // cues that hand the player the controls until they finish (the 1-10 walk to the spot and the chase)
const ALL = ['hero', 'mom', 'bwabwa', 'ngazwe', 'maythu', 'chocho', 'phoekyaw']; // mood: { all: … }
const EMOTE = { shock: 'bang', joy: 'heart', worry: 'drop', lie: 'dots', sly: 'dots', mad: 'bang', pout: 'dots', wet: 'drop', cry: 'drop' };

// who(id) → { g, ch, anim, act? } or null · cue(name, sceneId) → Promise | void · name() → {နာမည်} · fast() → tests skip the reading time
// girl() → the hero is a girl ({son} သမီး, {polite} ရှင်, {you} နင်)
export function createStory({ W, hud, who, cue = () => {}, name = () => '', girl = () => false, fast = () => false, autotalk = () => false }) {
  let playing = null, lineT = 0, lineN = 0;
  W.tick(dt => { if (playing && hud.talking() && (lineT -= dt) <= 0) { lineT = 1e9; hud.next(); } }); // a line that has been read moves on
  const fill = t => t.replaceAll('{name}', name()).replaceAll('{son}', girl() ? 'သမီး' : 'သား').replaceAll('{polite}', girl() ? 'ရှင်' : 'ဗျ').replaceAll('{you}', girl() ? 'နင်' : 'မင်း').replaceAll('{mr}', girl() ? 'မ' : 'မောင်');
  function face(p, f) {
    if (!f || !p) return;
    if (p.anim.face) return p.anim.face(f, 2);
    if (EMOTE[f]) p.anim.emote(EMOTE[f], 2);
    if (f === 'lie' && p.ch.blushEars) { p.ch.blushEars(true); setTimeout(() => p.ch.blushEars(false), 4000); } // Nga Zwe's ears give him away
  }
  async function run(id, lines) {
    hud.cinematic(true);
    for (const [k, text, o = {}] of lines) {
      if (o.cue) { const keep = playing; if (FREE.has(o.cue)) playing = null; /* the player has the world back while this cue waits (spots, goal marker) */ const r = await cue(o.cue, id); playing = keep; if (r?.beat) await run(id, SCENES[id].beats[r.beat]); }
      if (!text) continue;
      hud.cinematic(true); /* T23a: a cue may have given the player control, or played a beat of its own */
      const p = k && who(k);
      if (o.mood) for (const [id, m] of Object.entries(o.mood)) for (const q of id === 'all' ? ALL : [id]) who(q)?.anim.mood?.(m); // T16: the base face from here on
      if (p && !o.voice && p !== W.player) { W.talkWith = p; if (!(o.to && W.talkDirector)) p.g.rotation.y = Math.atan2(W.player.g.position.x - p.g.position.x, W.player.g.position.z - p.g.position.z); } /* a line with `to`: the talk director turns them to the addressee */
      if (p && o.set) Object.assign(p.anim, o.set);
      if (p && o.act) p.act ? p.act(o.act) : p.anim.play(o.act);
      face(p, o.face);
      lineT = fast() ? .3 : autotalk() ? hold(fill(text)) : 1e9; lineN++; /* T16: a line waits for the player (E / tap) unless ?autotalk (the old reading-time timer) or the tests' fast */
      await hud.say([[fill(NAMES[k] ?? ''), fill(text), { ...o, who: k }]]); // T10: the line's options + the cast id reach the talk director (hud.onLine)
    }
    W.talkWith = null; hud.cinematic(false);
  }
  // play a scene's opening lines, or one of its beats
  async function play(id, beat) {
    const sc = SCENES[id]; if (!sc) return;
    const lines = beat ? sc.beats?.[beat] : sc.lines; if (!lines?.length) return;
    const t0 = W.time(); playing = id + (beat ? ':' + beat : '');
    try { await run(id, lines); } finally { playing = null; }
    return W.time() - t0;
  }
  return { play, get playing() { return playing; }, set playing(v) { playing = v; }, lines: () => lineN, SCENES };
}
