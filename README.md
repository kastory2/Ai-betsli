# AI Betsli

Dashibodi ya mfano ya kuangalia ratiba za mechi na odds za 1X2. Taarifa zote zilizo ndani ya toleo hili ni data ya majaribio, si odds za moja kwa moja wala utabiri.

## Mahitaji

- Node.js 20 au toleo jipya zaidi kwa ajili ya tests.
- Python 3 au seva yoyote rahisi ya faili tuli kwa kuonyesha ukurasa.

## Kuendesha app

Kutoka kwenye folda ya mradi, anzisha seva ya ndani:

```sh
python3 -m http.server 8000
```

Kisha fungua `http://localhost:8000` kwenye kivinjari.

## Tests

```sh
npm test
```

## Data

Mechi za mfano zimefafanuliwa katika `app.js`. Ili kuonyesha data halisi katika toleo la baadaye, tumia API ambayo matumizi yake yameidhinishwa na mtoa huduma; usikwaruze tovuti za kampuni za kubeti.

App hii haingii kwenye akaunti, haichagui odds, haitengenezi betslip au booking code, na haiweki dau. Usihifadhi passwords au API tokens kwenye msimbo au Git.
