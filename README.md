# Mijn Planning

Een eenvoudige, visuele huiswerkplanning voor kinderen.

- Elke maandag de huiswerkbundel invoeren, stap voor stap
- Dagoverzicht met taken om af te vinken
- Weekoverzicht en toetsen met leerdagen
- Duidelijke waarschuwingen voor taken die nog niet gedaan zijn

De gegevens blijven op de eigen computer (in de browser); er wordt niets naar een server gestuurd.

## Mappen

| Map | Inhoud |
|---|---|
| `docs/` | De planning zelf (`index.html`) en de website (GitHub Pages) |
| `mac/` | Broncode van de Mac-app en de meldingen |
| `windows/` | Installatiebestanden voor Windows |
| `supabase/` | De database (Supabase) voor online opslaan |
| `bouwen.sh` | Bouwt de Mac-app en de zip-bestanden opnieuw (in `dist/`) |

Aanpassingen aan de planning gebeuren in `docs/index.html`. Daarna `./bouwen.sh` uitvoeren.
