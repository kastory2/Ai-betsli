# AI Betsli

Mchezo wa kutazama na kutengeneza betslip ya BetPawa kwa hali ya guest-only. Mchakato huo hauingii kwenye akaunti, haufanyi stake, hauingizi dau, na haijaribu kupita CAPTCHA.

## Mahitaji

- Node.js 20 au toleo jipya zaidi kwa ajili ya tests.
- Python 3 au seva yoyote rahisi ya faili tuli kwa kuonyesha ukurasa.

## Kutengeneza betslip halisi

1. Nenda kwenye **Actions → Generate BetPawa betslip**.
2. Bonyeza **Run workflow**.
3. Weka ingizo la JSON, kwa mfano:

```json
[{"home":"Simba SC","away":"Yanga SC","market":"1"}]
```

4. Download artifact ya run. Ina `result.json` na screenshot ya betslip au `betslip-error.png`.

Secret inayohitajika ni `BROWSERLESS_TOKEN` katika:

`Settings → Secrets and variables → Actions`

Script haina login, namba ya siri, stake, au kuweka dau moja kwa moja. Ikiwa tovuti ina CAPTCHA, verification, au access-denied, script itasimama na kuonyesha screenshot ya hitilafu.

## Kuendesha dashibodi ya wavuti

Kutoka kwenye folda ya mradi, anzisha seva ya ndani:

```sh
python3 -m http.server 8000
```

Kisha fungua `http://localhost:8000` kwenye kivinjari.

## Tests

```sh
npm test
```

## Usalama

Usihifadhi passwords au API tokens kwenye msimbo au Git. Token ya Browserless iwekwe kama repository secret.
