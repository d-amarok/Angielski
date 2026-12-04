# English Coach AI (PWA)

Statyczna aplikacja webowa PWA (mobile-first, ciemny motyw) do nauki mówienia i rozumienia ze słuchu po angielsku z korektą błędów AI (Gemini API) — gotowa do bezpośredniej publikacji na **GitHub Pages** (zero budowania).

## Funkcje

- **3 oddzielne profile**: **Daniel**, **Monika**, **Basia** — każdy z własnym zapisem w `localStorage` (poziom `A2`/`B1`/`B2`, historia, statystyki, Bank Błędów, ustawienia głosu) oraz **Eksportem / Importem JSON** (scalanie lub nadpisanie).
- **Wspólny klucz Gemini API**: jeden klucz (`AQ...`, projekt *Gemini Project Daniel*) zapisywany lokalnie w `localStorage`, domyślny model `gemini-3.5-flash-lite` (z przełącznikiem na `gemini-3.8-flash`). Wszystkie żądania używają wyłącznie nagłówka `x-goog-api-key` (tak jak w oficjalnym SDK `@google/genai`, nigdy `?key=` w URL).
- **Bezpłatne Web Speech API**: rozpoznawanie mowy (`en-US` / `en-GB`), wybór głosu lektora i tempa (`0.8x`, `1.0x`, `1.2x`), duży przycisk mikrofonu „Mów” oraz opcjonalne pole tekstowe.
- **Trening ucha (Najpierw słuchaj)**: domyślne rozmazanie (blur) odpowiedzi AI — odsłuchujesz (normalnie lub `0.8x`) i odkrywasz tekst dotknięciem dopiero wtedy, gdy potrzebujesz.
- **4 tryby nauki**:
  1. **Luźna rozmowa** (10 gotowych tematów + dowolny własny temat przed nauką),
  2. **Scenki sytuacyjne** (14 gotowych scenariuszy + własna scenka),
  3. **Powtórka moich błędów** (dialog wymuszający poprawne użycie zapisanych konstrukcji z Banku Błędów),
  4. **Słuchanie ze zrozumieniem** (krótkie nagranie z ukrytym tekstem + 3 pytania sprawdzające ze słuchu).

## Publikacja na GitHub Pages

1. Utwórz repozytorium na GitHubie i wrzuć zawartość tego folderu na gałąź `main`.
2. W repozytorium wejdź w **Settings → Pages**:
   - **Opcja A (najprostsza)**: *Source* → **Deploy from a branch** → `main` / `/ (root)` → **Save**.
   - **Opcja B (GitHub Actions)**: *Source* → **GitHub Actions** (gotowy plik `.github/workflows/deploy-pages.yml` jest już w projekcie).
3. Otwórz adres `https://<twoj-login>.github.io/<nazwa-repo>/` na smartfonie i dodaj aplikację do ekranu głównego (*Dodaj do ekranu początkowego*).
4. Wejdź w **Opcje**, wklej klucz API (`AQ...`) i kliknij **Testuj połączenie**.
