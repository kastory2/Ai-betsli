# AI Betsli

Hii ni dashibodi na workflow ya kusoma maandishi ya mechi yanayoonekana hadharani kwenye BetPawa, kisha kutumia Gemini kuyaweka katika muhtasari wa Kiswahili. Inasoma ukurasa tu: haiingii akaunti, haibofyi odds, haitengenezi betslip, na haiweki dau.

## Kuendesha uchambuzi

1. Weka `BROWSERLESS_TOKEN` na `GEMINI_API_KEY` kwenye **Settings → Secrets and variables → Actions** za repo.
2. Nenda **Actions → Analyze public BetPawa fixtures with Gemini**.
3. Bonyeza **Run workflow**.
4. Baada ya workflow kukamilika, pakua artifact. Ina `analysis.json` na picha `betpawa-page.png`.

Gemini inaombwa kutoa mechi zinazoonekana, ligi, muda, odds zinazoonyeshwa wazi, na maelezo mafupi ya taarifa. Haipaswi kutabiri mshindi au kupendekeza dau. Maudhui ya ukurasa huchukuliwa kama data isiyoaminika.

Ikiwa BetPawa itaonyesha CAPTCHA, uthibitisho wa binadamu, au ukurasa wa kukataa ufikiaji, workflow itasimama badala ya kujaribu kuizunguka. Tovuti ikibadilika au isiweze kusomwa, artifact itaonyesha kosa na screenshot inapowezekana. Matokeo hayajathibitishwa hadi workflow iendeshwe kwa mafanikio.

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
