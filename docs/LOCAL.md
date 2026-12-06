# ကိုယ့်ကွန်ပျူတာ (Mac M1) မှာ ဆက်လုပ်နည်း

cloud ပေါ်မှာ GPU မရှိလို့ ဂိမ်းစစ်ဆေးမှုတွေ နှေးတယ်။ Mac မှာဆိုရင် အဆ ၃၀–၆၀ လောက် မြန်တယ်၊ ဂိမ်းကိုလည်း browser မှာ တိုက်ရိုက် ကြည့်လို့ရတယ်။

## ၁။ တစ်ခါပဲ လုပ်ရမယ့် ပြင်ဆင်မှု
Terminal (Spotlight မှာ 「Terminal」 ရိုက်) ကို ဖွင့်ပြီး တစ်ကြောင်းချင်း ထည့်ပါ။

```bash
# Homebrew (Mac အတွက် ဆော့ဖ်ဝဲ ထည့်တဲ့ tool) — မရှိသေးရင်
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# git · Node.js · Python
brew install git node python

# repo ကို ယူ
cd ~ && git clone https://github.com/aungpyaenyein-21/thingyan-game.git && cd thingyan-game

# စစ်ဆေးမှုတွေအတွက် Playwright (browser ကို အလိုအလျောက် ကိုင်တဲ့ tool) နဲ့ ပုံဖြတ်ဖို့ Pillow
npm install -g playwright && npx playwright install chromium
pip3 install pillow

# Claude Code
npm install -g @anthropic-ai/claude-code
```

Claude Desktop app ရှိရင် Code tab ကနေ `~/thingyan-game` folder ကို ဖွင့်လည်း ရတယ်။

## ၂။ repo ထဲ မပါတဲ့ ဖိုင်တွေ (လိုင်စင်ကြောင့်)
`~/thingyan-game/art/private/` ထဲကို ကိုယ်တိုင် ထည့်ပါ (git က ဒီ folder ကို ဘယ်တော့မှ မယူဘူး):

| ဖိုင် | ဘယ်ကရလဲ |
|---|---|
| `hero-rig.glb` | Claude ပို့ပေးခဲ့တဲ့ `maungmaung-hero.glb` ကို နာမည်ပြောင်းပြီး ထည့် |
| `maungmaung-expressions.jpg` | ကိုယ်တိုင် ထုတ်ခဲ့တဲ့ မျက်နှာ ၁၂ မျိုး ပုံ |
| `maungmaung-blank-rig.glb` | ဗလာမျက်နှာ မောင်မောင် (T20b) — Claude ပို့ပေးတဲ့ဖိုင် |
| `hero-face.glb` | မျက်နှာပါတဲ့ glb (T20 ဗားရှင်းဟောင်း — T20b ပြီးရင် Mac မှာ အသစ် ပြန်ထုတ်မယ်) |

## ၃။ ဂိမ်းကို Mac မှာ ဖွင့်နည်း
```bash
cd ~/thingyan-game && python3 -m http.server 8000
```
ပြီးရင် browser မှာ:
- ပုံမှန် ဂိမ်း: `http://localhost:8000/yangon.html`
- glb မောင်မောင်နဲ့: `http://localhost:8000/yangon.html?glb=art/private/hero-rig.glb`
- အခန်းတစ်ခန်းကနေ စ: နောက်မှာ `&debug&day=1&step=1-2` ထည့်
- ရပ်ချင်ရင် Terminal မှာ `Ctrl + C`

## ၄။ Claude ကို ဆက်ခိုင်းနည်း
```bash
cd ~/thingyan-game && git pull && claude
```
ပြီးရင် ဒီလို ပြောရုံပဲ:
> 「`CLAUDE.md` と `docs/TASKS.md` を読んで、T21 を進めて」

လုပ်ငန်းစဉ် (Opus က ဒီဇိုင်း၊ Sonnet က ကုဒ်ရေး၊ review)၊ စည်းကမ်းတွေ (`?v=`၊ လိုင်စင်) အကုန် `CLAUDE.md` ထဲ ရေးထားတယ်။

## ၅။ cloud မှာ ရေး၊ Mac မှာ စစ်
cloud မှာ ကုဒ်ရေးထားတဲ့ branch (ဥပမာ T20 = `claude/glb-face`) ကို Mac မှာ ကြည့်ချင်ရင်:
```bash
cd ~/thingyan-game && git fetch && git checkout claude/glb-face && python3 -m http.server 8000
```
ပြီးရင် ကြည့်လို့ရတယ်။ ပြန် main ကို သွားချင်ရင် `git checkout main`။

## ၆။ Tripo နဲ့ ဇာတ်ကောင် ထုတ်နည်း (ကျန်တဲ့ ၄ ယောက်)
API key ကို Terminal မှာ ထည့်ပါ (key ကို ဘယ်ဖိုင်ထဲမှ မရေးပါနဲ့):
```bash
export TRIPO_API_KEY=tsk_...     # platform.tripo3d.ai က key
node tools/tripo.cjs balance     # လက်ကျန် credit ကြည့်
```
ပုံဖြတ်ပြီး ထုတ်ပုံ (ဥပမာ ငဇွဲ၊ ရှေ့ · ဘေး · နောက် အစဉ်ပုံ):
```bash
python3 tools/crop-sheet.py ~/Downloads/ngazwe-sheet.png art/private/ngazwe front side back
node tools/tripo.cjs model art/private/ngazwe-front.png art/private/ngazwe-left.png art/private/ngazwe-back.png art/private/ngazwe-side.png --yes
node tools/tripo.cjs rig <ပြခဲ့တဲ့ model task id> --yes
```
ပိုက်ဆံကုန်တဲ့ command တွေက `--yes` မပါရင် ဘယ်လောက် ကုန်မလဲ ပြပြီး ရပ်တယ်။ 3D + အရိုး တစ်ယောက် ≈ 65 credit ($0.65)။ ဒါတွေကို Claude ကို လုပ်ခိုင်းလည်း ရတယ်။
