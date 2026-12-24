# AI Betsli

Hii ni dashibodi na workflow ya kusoma mechi zinazoonekana hadharani kwenye BetPawa, kutumia Gemini kuchagua hadi mechi tano/odds kwa muhtasari, na kujaribu kuunda betslip ya guest yenye booking code au share link. Haiingii kwenye akaunti na haiweki dau.

## Kuendesha uchambuzi

1. Weka `BROWSERLESS_TOKEN` na `GEMINI_API_KEY` kwenye **Settings → Secrets and variables → Actions** za repo.
2. Nenda **Actions → Analyze public BetPawa fixtures with Gemini**.
3. Chagua idadi ya mechi (1–5), kisha bonyeza **Run workflow**.
4. Baada ya workflow kukamilika, pakua artifact. Ina `analysis.json` na screenshot ya betslip au hitilafu.

Gemini huchagua mechi na odds zinazoonekana wazi, na kutoa maelezo mafupi yasiyo na hakikisho la ushindi. Script hukagua kuwa timu na market zipo kwenye ukurasa kabla ya kubofya. Inaweza kushindwa ikiwa muundo wa BetPawa utabadilika; kagua uteuzi kabla ya kuitumia.

Mchakato ni guest-only: hauingii kwenye akaunti, haujazi stake, na hauibonyezi kitufe cha kuweka dau. CAPTCHA, uthibitisho wa binadamu, au access denied husimamisha workflow badala ya kujaribu kuizunguka. Matokeo hayajathibitishwa hadi workflow iendeshwe kwa mafanikio.

## Dashibodi ya wavuti

Kutoka kwenye folda ya mradi, anzisha seva:

```sh
python3 -m http.server 8000
```

Kisha fungua `http://localhost:8000`.

## Tests

```sh
npm ci
npm test
```

## Usalama

Usiweke API keys kwenye msimbo, frontend, au Git. Tumia GitHub Actions Secrets pekee; badilisha token iliyowahi kuwekwa wazi. Uchambuzi wa Gemini ni muhtasari wa taarifa zinazoonekana—si utabiri na hauhakikishi matokeo.
