# AI Betsli

Hii ni dashibodi na workflow ya kusoma mechi zinazoonekana hadharani kwenye BetPawa, kutumia Gemini kuchagua hadi mechi tano/odds kwa muhtasari, na kujaribu kuunda betslip ya guest yenye booking code au share link. Haiingii kwenye akaunti na haiweki dau.

## Kuendesha uchambuzi

1. Weka `BROWSERLESS_TOKEN` na `GEMINI_API_KEY` kwenye **Settings → Secrets and variables → Actions** za repo.
2. Kwa Telegram, fungua `@BotFather` kwenye Telegram, tuma `/newbot`, kisha hifadhi token iliyopewa kama `TELEGRAM_BOT_TOKEN`. Fungua bot yako mpya, bonyeza **Start** au tuma `/start`, kisha tumia `https://api.telegram.org/bot<TOKEN>/getUpdates` kupata `message.chat.id`; hifadhi kama `TELEGRAM_CHAT_ID`. Badilisha `<TOKEN>` mwenyewe kwenye kivinjari chako—usiitume hapa. Hifadhi zote mbili kwenye GitHub Actions Secrets.
3. Workflow huanza kila siku saa **06:00 EAT**. Unaweza pia kwenda **Actions → Analyze public BetPawa fixtures with Gemini → Run workflow** na kuchagua mechi 1 au 2.
4. App huhifadhi mechi, odds za 1/X/2, uteuzi wa Home (1) au Away (2), booking code na matokeo kwenye `data/history.json`. Pakua artifact kwa screenshot na maelezo ya kina.

Gemini huchagua hadi mechi 2 za siku hiyo, Home (1) au Away (2) pekee, kwa odds za uteuzi **1.25 au zaidi**. Uteuzi unahitaji takwimu maalum za mechi hizo zionekane kwenye maandishi ya AiScore; app huonyesha muhtasari na dondoo la chanzo pamoja na odds zote 1/X/2. Ikiwa takwimu haziwezi kuthibitishwa kutoka ukurasa unaoonekana, mfumo hautabuni wala kuchagua mechi hiyo. Script hukagua kuwa timu na thamani ya odd bado zipo kwenye BetPawa kabla ya kubofya.

Mchakato ni guest-only: hauingii kwenye akaunti, haujazi stake, na hauibonyezi kitufe cha kuweka dau. CAPTCHA, uthibitisho wa binadamu, Cloudflare verification, au access denied husimamisha workflow; mfumo haujaribu kuizunguka. Kila siku hutafuta matokeo ya mechi zilizopita kwenye maandishi yanayoonekana ya AiScore; mechi huwekwa final tu ikiwa timu na score vinafanana. Matokeo yasiyopatikana hubaki “inasubiri”. Arifa za app zinapatikana kwenye ukurasa wa historia; Telegram hutuma chaguo mpya, na matokeo ya mechi yakionekana, mara secrets za Telegram zikiwekwa.

Historia kwenye repo hii ni **public** kwa sababu repo ni ya umma. Usihifadhi taarifa binafsi ndani yake.

## Dashibodi ya wavuti

Kwenye repo, fungua **Settings → Pages → Build and deployment**, chagua **GitHub Actions** kama source, kisha workflow itachapisha app.

Kutoka kwenye folda ya mradi, anzisha seva:

```sh
python3 -m http.server 8000
```

Kisha fungua `http://localhost:8000`. Toleo la GitHub Pages litapatikana hapa baada ya Pages workflow kufanikiwa:
`https://kastory2.github.io/Ai-betsli/`

## Tests

```sh
npm ci
npm test
```

## Usalama

Usiweke API keys kwenye msimbo, frontend, au Git. Tumia GitHub Actions Secrets pekee; badilisha token iliyowahi kuwekwa wazi. Uchambuzi wa Gemini ni muhtasari wa taarifa zinazoonekana—si utabiri na hauhakikishi matokeo.
