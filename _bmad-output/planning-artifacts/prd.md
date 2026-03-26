---
stepsCompleted:
  - step-01-init
  - step-02-discovery
  - step-02b-vision
  - step-02c-executive-summary
  - step-03-success
  - step-04-journeys
  - step-05-domain
  - step-06-innovation
  - step-07-project-type
  - step-08-scoping
  - step-09-functional
  - step-10-nonfunctional
  - step-11-polish
  - step-12-complete
inputDocuments:
  - /home/under/projects/ai/mcp-assana/asana-codex-local-mcp-implementation-plan.md
documentCounts:
  briefCount: 0
  researchCount: 0
  brainstormingCount: 0
  projectDocsCount: 0
classification:
  projectType: developer_tool
  domain: general
  complexity: medium
  projectContext: greenfield
workflowType: 'prd'
---

# Product Requirements Document - mcp-assana

**Author:** Under
**Date:** 2026-03-26

## Executive Summary

mcp-assana to greenfieldowy developer tool, który udostępnia Codexowi lokalny serwer MCP do kontrolowanej pracy z Asaną. Produkt rozwiązuje praktyczny problem przepływu pracy: Codex może skuteczniej pomagać przy zadaniach, gdy potrafi odczytywać i wykonywać wąski zestaw wysokowartościowych operacji Asany bez ręcznego przełączania kontekstu, doraźnych skryptów i bez publicznej powierzchni integracyjnej.

Pierwsza wersja ma być celowo wąska. Zamiast wystawiać pełne Asana API, V1 udostępnia siedem wyspecjalizowanych narzędzi obejmujących odkrywanie workspace'ów, odkrywanie projektów, pobieranie zadania, wyszukiwanie zadań, tworzenie zadania, aktualizację zadania i dodawanie komentarza. Taki zakres wystarcza do najczęstszych przepływów task managementu, a jednocześnie ogranicza niejednoznaczność, ryzyko operacyjne i możliwość niewłaściwego użycia przez model.

Produkt jest projektowany jako integracja wyłącznie lokalna, uruchamiana przez `stdio`, z autoryzacją przez zmienne środowiskowe i bez publicznego endpointu HTTP. Kluczowym wymaganiem produktu nie jest szerokie pokrycie API, lecz niezawodne, przewidywalne i bezpieczne wykonywanie najcenniejszych akcji Asany wewnątrz workflow Codexa. Sukces zależy od tego, czy te akcje będą dla modelu łatwe do wywołania, bezpieczne operacyjnie i zrozumiałe w przypadku błędów.

### What Makes This Special

Wyróżnikiem jest celowe ograniczenie zakresu. Zamiast budować generyczny proxy do Asana API, mcp-assana definiuje mały, jawny kontrakt zoptymalizowany pod użycie przez model: wąskie narzędzia, uproszczone odpowiedzi, czytelna walidacja, bezpieczne zachowanie przy operacjach zapisu i operacyjne guardraile. To poprawia zarówno niezawodność, jak i bezpieczeństwo.

Kluczowy insight brzmi: integracje LLM działają lepiej, gdy dostają precyzyjne narzędzia o ograniczonej odpowiedzialności zamiast nieograniczonego dostępu do API. Dopasowanie wejść, wyjść i zasad potwierdzania operacji zapisu do rzeczywistego zachowania modelu redukuje szum, ogranicza ryzyko niebezpiecznych działań i zwiększa prawdopodobieństwo skutecznej automatyzacji pracy na taskach.

Produkt ma być lepszy niż ręczna praca w Asanie albo ogólna integracja API w sytuacji, gdy użytkownik chce, aby Codex pomógł domknąć realną pracę w kontekście: znaleźć właściwe zadanie, sprawdzić jego stan, utworzyć lub zaktualizować task oraz dodać sensowny komentarz, wszystko z lokalnego workflow bez publicznej ekspozycji.

## Project Classification

- Project Type: Developer tool
- Domain: General software / productivity integration
- Complexity: Medium
- Project Context: Greenfield

## Success Criteria

### User Success

Użytkownik potrafi skonfigurować serwer MCP lokalnie i podłączyć go do Codexa bez wystawiania publicznego endpointu HTTP. Konfiguracja musi być zrozumiała dla pojedynczego technicznego użytkownika i opierać się na małej, jawnej powierzchni ustawień.

Użytkownik potrafi zrealizować podstawowe workflow Asany przez Codex w przewidywalny sposób: odkryć workspace, zidentyfikować projekt, znaleźć task, sprawdzić szczegóły taska, utworzyć task, zaktualizować task i dodać komentarz. Produkt jest użyteczny tylko wtedy, gdy te przepływy działają na tyle niezawodnie, że użytkownik wybiera je zamiast ręcznego przełączania się do interfejsu Asany dla objętych scenariuszy.

Użytkownik otrzymuje czytelny feedback operacyjny, gdy coś się nie powiedzie. Problemy autoryzacji, brakujące zasoby, rate limiting, niepoprawne wejścia i błędy uprawnień muszą być zwracane jako zrozumiałe komunikaty działania, a nie surowe błędy API.

### Business Success

Produkt potwierdza, że wąska, lokalna integracja MCP potrafi odblokować realne workflow task managementu wewnątrz Codexa bez budowania generycznego wrappera całego Asana API. W pierwszej fazie sukces oznacza walidację użyteczności i bezpieczeństwa, a nie szeroką adopcję.

W pierwszym cyklu wydania produkt powinien wykazać, że siedem narzędzi V1 pokrywa większość zamierzonych codziennych interakcji z Asaną dla użytkownika docelowego. Jeśli typowe workflow nadal wymagają częstego powrotu do ręcznej pracy w UI, MVP nie spełnia celu.

Produkt powinien ustanowić wzorzec dla kolejnych lokalnych integracji MCP: ograniczone kontrakty narzędzi, bezpieczne operacje zapisu, uproszczone odpowiedzi i operacyjne guardraile. Udane MVP daje więc jednocześnie wartość użytkową i trwały szablon integracyjny.

### Technical Success

Codex potrafi uruchomić lokalny serwer MCP przez `stdio`, wykryć wszystkie narzędzia i wywoływać je w sposób spójny. Wszystkie siedem narzędzi V1 musi działać z walidacją wejść, uproszczonymi odpowiedziami i czytelną obsługą błędów.

Autoryzacja jest obsługiwana wyłącznie przez zmienne środowiskowe, bez wycieku tokena w logach i odpowiedziach. Serwer nie wystawia publicznego interfejsu HTTP i nie udostępnia generycznego narzędzia do arbitralnych requestów.

Implementacja obsługuje rzeczywiste ograniczenia operacyjne Asany, w tym rate limiting, ograniczony retry, respektowanie `Retry-After` dla `429` oraz brak natychmiastowej silnej spójności wyszukiwania po operacjach zapisu. Przepływy zapisu potwierdzają sukces bezpośrednią odpowiedzią endpointu lub odczytem `get_task` po `gid`, a nie natychmiastowym poleganiem na wyszukiwaniu.

### Measurable Outcomes

- Konfiguracja lokalna od checkoutu kodu do działającej integracji z Codexem zajmuje docelowemu użytkownikowi mniej niż 30 minut.
- Codex poprawnie wykrywa i wywołuje wszystkie 7 narzędzi V1 w środowisku lokalnym.
- Co najmniej 4 główne scenariusze użycia działają end-to-end: wyszukiwanie tasków, odczyt szczegółów taska, utworzenie taska, aktualizacja taska, dodanie komentarza.
- 100% oczekiwanych przypadków `401`, `403`, `404` i `429` zwraca komunikaty czytelne dla użytkownika.
- Żaden wspierany workflow nie wymaga publicznego endpointu HTTP.
- Wartość tokena nie pojawia się w domyślnych logach.
- Weryfikacja po zapisie opiera się na odpowiedzi write endpointu lub `get_task(gid)`, a nie na natychmiastowym search.

## Product Scope

### MVP - Minimum Viable Product

MVP obejmuje lokalny serwer MCP działający przez `stdio`, autoryzację do Asany przez PAT w zmiennych środowiskowych oraz dokładnie siedem narzędzi: `asana_list_workspaces`, `asana_list_projects`, `asana_get_task`, `asana_search_tasks`, `asana_create_task`, `asana_update_task` i `asana_add_comment`.

MVP obejmuje także walidację wejść, uproszczone DTO odpowiedzi, ograniczony retry/backoff, czytelne mapowanie błędów, instrukcję lokalnej konfiguracji Codexa oraz testy wystarczające do bezpiecznej walidacji głównych workflow read i write.

### Growth Features (Post-MVP)

Zakres po MVP obejmuje allowlisty dla workspace i projektów, bardziej restrykcyjne ograniczenia zapisu, feature flagi dla narzędzi zapisujących, szersze testy integracyjne, bogatsze logowanie operacyjne z bezpieczną redakcją danych oraz lepsze opisy narzędzi zoptymalizowane pod zachowanie modelu.

Ta faza może też objąć dodatkowe wysokowartościowe operacje Asany, ale tylko wtedy, gdy zachowują filozofię wąskiego kontraktu i materialnie poprawiają najczęstsze workflow.

### Vision (Future)

Długoterminową wizją jest solidny wzorzec lokalnych integracji produktywności, w których Codex bezpiecznie operuje na systemach zewnętrznych przez ściśle zaprojektowane narzędzia MCP zamiast szerokich powierzchni API. W tym stanie mcp-assana staje się jednocześnie użyteczną integracją i referencyjną architekturą dla ograniczonego, przyjaznego modelom dostępu do narzędzi roboczych.

Przyszły rozwój może objąć głębsze operacje na taskach, silniejsze policy controls, szersze opcje konfiguracji i uogólniony standard projektowy dla podobnych lokalnych konektorów MCP, ale bez przekształcania produktu w nieograniczony proxy API.

## User Journeys

### Journey 1: Primary User - Fast Task Discovery and Inspection

Użytkownik pracuje w Codexie i musi szybko zrozumieć aktualny stan pracy w Asanie bez przełączania się między narzędziami. Wie, że task prawdopodobnie istnieje, ale nie zna dokładnego `gid`, projektu ani aktualnego stanu przypisania. Jego problemem jest fragmentacja: potrzebny kontekst jest w Asanie, ale właściwa praca dzieje się już w Codexie.

Użytkownik prosi Codexa o znalezienie taska powiązanego z funkcją, błędem lub zleceniem. Codex najpierw odkrywa właściwy workspace, jeśli nie jest znany, następnie odkrywa projekty, jeśli kontekst projektu jest niejasny, a potem wyszukuje taski po wspieranych filtrach. Gdy znajdzie prawdopodobny rekord, pobiera szczegóły taska i zwraca tylko pola potrzebne do dalszej pracy: status, assignee, termin, notatki, memberships, kluczowe custom fields oraz permalink.

Moment wartości pojawia się wtedy, gdy użytkownik dostaje właściwy kontekst szybko i z wysoką pewnością, bez ręcznego otwierania Asany i bez przeglądania surowych odpowiedzi API. Jeśli wyniki wyszukiwania są niejednoznaczne, ścieżka odzyskiwania polega na pokazaniu najbardziej prawdopodobnych dopasowań i potwierdzeniu właściwego taska przed dalszą akcją.

### Journey 2: Primary User - Controlled Task Creation and Update

Użytkownik implementuje zmianę albo diagnozuje problem i stwierdza, że trzeba utworzyć nowy task lub zaktualizować istniejący. Nie chodzi wyłącznie o dostęp zapisu, ale o zapis, który jest bezpieczny, przewidywalny i dobrze potwierdzony.

Użytkownik prosi Codexa o utworzenie nowego taska lub aktualizację istniejącego. Codex waliduje wymagane dane wejściowe, osadza akcję we właściwym workspace i projekcie, wykonuje operację zapisu i potwierdza wynik przez bezpośrednią odpowiedź write endpointu albo dodatkowy odczyt `get_task(gid)`. Nie polega przy tym na natychmiastowej spójności search po zapisie.

Moment wartości polega na zaufaniu operacyjnym. Użytkownik widzi, że task został faktycznie utworzony albo zaktualizowany, dostaje `gid` i permalink, i może od razu kontynuować pracę. Jeżeli żądanie jest nieprawidłowe, nieautoryzowane albo niedostatecznie określone, system zwraca czytelny błąd albo wymusza doprecyzowanie zamiast zgadywać.

### Journey 3: Support / Troubleshooting User - Diagnose Integration Failure

Użytkownik techniczny próbuje użyć lokalnej integracji MCP i napotyka błąd: token nie działa, workspace nie jest dostępny, task nie może zostać znaleziony albo Asana zwraca rate limit. Problemem nie jest wyłącznie sama awaria, ale strata czasu, gdy komunikaty są nieczytelne.

Użytkownik uruchamia zwykły workflow przez Codex i otrzymuje uporządkowaną, zrozumiałą odpowiedź błędu, np. o nieprawidłowym tokenie, niedostępnym zasobie albo ograniczeniu przez rate limit. System nie ujawnia wartości wrażliwych i tłumaczy niskopoziomowe błędy HTTP na komunikaty operacyjne zorientowane na działanie.

Moment wartości polega na diagnozowalności. Zamiast analizować surowe odpowiedzi API, użytkownik rozumie, co poszło źle i jaki powinien być następny krok: poprawa konfiguracji tokena, sprawdzenie dostępu do workspace albo projektu, ponowienie próby później lub zawężenie kryteriów wyszukiwania.

### Journey 4: Admin / Configuration User - Safe Local Setup

Użytkownik techniczny chce uruchomić integrację na lokalnej maszynie przy możliwie małym koszcie konfiguracji i ekspozycji. Oczekuje, że narzędzie będzie lokalne, łatwe w instalacji i nie wymusi uruchamiania publicznej usługi ani ryzykownego obchodzenia się z sekretami.

Użytkownik instaluje zależności, buduje serwer, konfiguruje Codexa ze ścieżką absolutną do lokalnego entrypointu i przekazuje `ASANA_ACCESS_TOKEN` oraz opcjonalne zmienne ograniczające zakres działania. Codex uruchamia serwer przez `stdio` i wykrywa zestaw dostępnych narzędzi.

Moment wartości pojawia się wtedy, gdy droga od checkoutu do użyteczności jest krótka i kontrolowana. Użytkownik widzi, że nie powstaje publiczny endpoint, token nie trafia do commita, a produkt nie posiada generycznego mechanizmu, który rozszerzałby ryzyko poza ustalony kontrakt.

### Journey Requirements Summary

Te ścieżki ujawniają potrzebę:
- odkrywania workspace i projektu przed operacjami na taskach, gdy kontekst jest niepełny,
- bezpiecznego wyszukiwania tasków i potwierdzania właściwego rekordu przed operacjami zapisu,
- pobierania szczegółów taska jako źródła prawdy dla odczytu i weryfikacji po zapisie,
- wspierania operacji create, update i comment jako pełnego zamkniętego workflow roboczego,
- silnej walidacji wejść i czytelnej obsługi błędów operacyjnych,
- lokalnej konfiguracji przez `stdio` z autoryzacją środowiskową,
- guardraili ograniczających zbyt szeroką powierzchnię API,
- przewidywalnego potwierdzania efektów write bez polegania na natychmiastowym search.

## Domain-Specific Requirements

### Compliance & Regulatory

V1 nie podlega znanym branżowym wymaganiom regulacyjnym typu HIPAA, PCI-DSS czy certyfikacji sektorowej. Produkt musi jednak stosować standardowe praktyki bezpiecznego obchodzenia się z sekretami, ograniczania ekspozycji i ostrożnego logowania.

### Technical Constraints

Produkt musi działać lokalnie przez `stdio` i nie może wystawiać publicznego interfejsu HTTP. Autoryzacja musi być przekazywana przez zmienne środowiskowe, bez ujawniania tokena w logach, odpowiedziach narzędzi ani committowanej konfiguracji.

Ponieważ produkt jest projektowany pod użycie przez LLM, kontrakty narzędzi muszą pozostać wąskie, jawne i przewidywalne. Wejścia muszą być walidowane restrykcyjnie, wyjścia muszą być uproszczone pod konsumpcję przez model, a operacje zapisu nie mogą dopuszczać niebezpiecznej niejednoznaczności.

Implementacja musi uwzględniać realne ograniczenia Asana API, w tym błędy autoryzacji, brakujące zasoby, rate limiting, bounded retry oraz brak natychmiastowej silnej spójności wyszukiwania po write.

### Integration Requirements

Produkt musi integrować trzy powierzchnie operacyjne:
- Asana API jako system rekordowy,
- konfigurację MCP Codexa jako host uruchomieniowy,
- lokalne zmienne środowiskowe jako warstwę sekretów i konfiguracji.

Integracja musi wspierać uruchamianie serwera lokalnego po ścieżce absolutnej, standardowe wykrywanie narzędzi MCP oraz wzorce konfiguracji, które pojedynczy developer potrafi uruchomić i diagnozować bez dodatkowej infrastruktury.

### Risk Mitigations

Główne ryzyka produktu to zbyt szeroka powierzchnia API, niebezpieczne write flows, ukryty wyciek tokena i nieczytelna obsługa błędów. Ryzyka te są ograniczane przez stały zestaw narzędzi V1, brak raw-request passthrough, czytelne mapowanie błędów, potwierdzanie write przez bezpośrednią odpowiedź lub `get_task(gid)` oraz opcjonalne allowlisty i feature flagi dla operacji zapisujących.

Wtórnym ryzykiem jest błędny wybór taska przez model przy niejednoznacznym wyszukiwaniu. Ryzyko to ogranicza wzorzec search-and-confirm przed update lub comment, gdy dokładny `task_gid` nie jest znany.

## Developer Tool Specific Requirements

### Project-Type Overview

mcp-assana jest narzędziem developerskim uruchamianym lokalnie, którego głównym celem jest udostępnienie Codexowi bezpiecznego i przewidywalnego dostępu do ograniczonego zestawu operacji Asany przez MCP. Produkt nie jest biblioteką ogólnego przeznaczenia ani SDK dla wielu klientów. Jest wyspecjalizowanym lokalnym konektorem narzędziowym zaprojektowanym pod workflow jednego użytkownika technicznego pracującego w Codexie.

Podstawowym językiem implementacji jest TypeScript. Decyzja wynika z dopasowania do ekosystemu MCP, ergonomii walidacji wejść, wygody pracy z narzędziami lokalnymi oraz spójności z typowym środowiskiem developerskim, w którym taki serwer będzie rozwijany i uruchamiany.

### Technical Architecture Considerations

Architektura narzędzia musi wspierać lokalne uruchamianie jako proces potomny Codexa przez `stdio`. Oznacza to brak publicznego serwera HTTP, brak wymogu zewnętrznego hostingu oraz pełne uzależnienie od lokalnej konfiguracji środowiska i pliku `config.toml`.

Narzędzie musi być zorganizowane jako mały serwer MCP z wyraźnym podziałem odpowiedzialności na warstwę serwera rejestrującą narzędzia i transport, klienta Asany obsługującego autoryzację, requesty, retry i standaryzację błędów, niezależne moduły narzędzi odpowiedzialne za walidację wejścia i formatowanie odpowiedzi oraz wspólne mapowanie danych i politykę logowania.

Projekt powinien być budowany do katalogu `dist/` i uruchamiany z użyciem ścieżki absolutnej z konfiguracji Codexa. Narzędzie ma działać jako lokalny artefakt developerski bez dodatkowej infrastruktury.

### Language Matrix

V1 wspiera pojedynczy język implementacyjny: TypeScript. Nie planuje się równoległego wsparcia dla Python, Rust ani innych runtime'ów w pierwszej wersji.

Językiem interfejsu programistycznego między Codexem a serwerem jest MCP przez `stdio`. Językiem systemu zewnętrznego pozostaje HTTP/JSON Asana API, ale ta warstwa jest ukryta za kontraktem narzędzi MCP.

### Installation Methods

Podstawową metodą instalacji i uruchomienia jest standardowy workflow Node.js: checkout repozytorium, instalacja zależności, build TypeScript do `dist/`, wskazanie `dist/server.js` w konfiguracji Codexa oraz przekazanie `ASANA_ACCESS_TOKEN` i opcjonalnych zmiennych ograniczających zakres.

Wymagana jest czytelna dokumentacja lokalnej konfiguracji, w tym przykład wpisu do `config.toml`, opis użycia ścieżek absolutnych i jasne rozróżnienie między wartościami przykładowymi a rzeczywistymi sekretami.

### API Surface

Powierzchnia produktu musi pozostać mała, stabilna i jednoznaczna. V1 obejmuje dokładnie siedem narzędzi MCP: `asana_list_workspaces`, `asana_list_projects`, `asana_get_task`, `asana_search_tasks`, `asana_create_task`, `asana_update_task` i `asana_add_comment`.

Każde narzędzie ma mieć wąski kontrakt wejścia i uproszczone DTO wyjścia. Produkt nie może udostępniać ogólnego mechanizmu arbitralnych requestów do Asany, ponieważ osłabiałoby to bezpieczeństwo i przewidywalność działania modelu.

### Code Examples

Dokumentacja musi zawierać przykłady konfiguracji serwera MCP w Codexie oraz przykłady scenariuszy użycia narzędzi. Szczególnie istotne są przykłady pokazujące, jak odkrywać workspace i projekt przed pracą na taskach, jak wyszukać i potwierdzić właściwy task przed aktualizacją, jak potwierdzać create/update bez natychmiastowego polegania na search oraz jak interpretować typowe błędy operacyjne.

Przykłady powinny być krótkie, realistyczne i zorientowane na workflow, a nie na pełne surowe payloady API.

### Migration Guide

V1 nie wymaga formalnej ścieżki migracji ze starszego produktu, ponieważ projekt jest greenfieldowy. Zamiast migration guide należy opisać ścieżkę adopcji: od ręcznych działań w Asanie lub lokalnych ad hoc skryptów do użycia kontrolowanych narzędzi MCP w Codexie.

W przyszłych wersjach, jeśli zakres narzędzi lub kontrakty wejścia i wyjścia będą rozszerzane, należy utrzymywać zgodność wsteczną albo publikować jawne noty migracyjne.

### Implementation Considerations

Narzędzie musi być projektowane bardziej jak bezpieczny produkt operacyjny niż zwykły wrapper API. Oznacza to priorytet dla walidacji, czytelnych błędów, ograniczonego retry, ochrony sekretów, przewidywalnych odpowiedzi i jawnych guardraili dla operacji zapisu.

Wymaganiem produktowym jest także dokumentacja, która redukuje ryzyko błędnej konfiguracji przez użytkownika technicznego. W narzędziu developerskim jakość uruchomienia, czytelność kontraktu i prostota debugowania są częścią produktu.

## Project Scoping & Phased Development

### MVP Strategy & Philosophy

**MVP Approach:** problem-solving MVP skoncentrowane na jednym jasno zdefiniowanym problemie: umożliwieniu Codexowi bezpiecznego wykonywania najczęstszych operacji Asany z lokalnego workflow bez publicznego HTTP i bez szerokiego wrappera API.

**Resource Requirements:** minimalnie jeden implementer techniczny zdolny dostarczyć TypeScript MCP server, integrację z Asana API, walidację wejść, obsługę błędów, dokumentację konfiguracji i podstawowy zestaw testów. Realistycznie MVP wymaga kompetencji w Node.js/TypeScript, integracjach API, MCP wiring i jakości operacyjnej.

### MVP Feature Set (Phase 1)

**Core User Journeys Supported:**
- odkrycie workspace i projektu,
- wyszukanie właściwego taska,
- pobranie szczegółów taska,
- utworzenie nowego taska,
- aktualizacja istniejącego taska,
- dodanie komentarza do taska,
- potwierdzenie stanu po write bez polegania na natychmiastowym search.

**Must-Have Capabilities:**
- lokalny MCP server uruchamiany przez `stdio`,
- dokładnie 7 narzędzi V1,
- PAT auth przez env,
- walidacja wejść,
- uproszczone DTO wyjściowe,
- czytelne błędy użytkowe,
- bounded retry i obsługa `429`,
- brak publicznego HTTP,
- brak generic request tool,
- README i przykład konfiguracji `config.toml`,
- podstawowe testy unit i integration dla głównych przepływów.

### Post-MVP Features

**Phase 2 (Post-MVP):**
- allowlisty dla workspace i projektów,
- feature flagi dla write tools,
- bardziej restrykcyjne domyślne zasady zapisu,
- rozszerzone testy integracyjne,
- lepsze bezpieczne logowanie i redakcja danych,
- dopracowanie opisów narzędzi pod zachowanie modelu.

**Phase 3 (Expansion):**
- dodatkowe wysokowartościowe operacje Asany,
- silniejsze policy controls,
- bardziej elastyczna konfiguracja środowisk,
- wzorzec wielokrotnego użycia dla podobnych lokalnych konektorów MCP.

### Risk Mitigation Strategy

**Technical Risks:** największym ryzykiem jest niestabilność write flows, błędna obsługa rate limits oraz zbyt szeroki kontrakt narzędzi. Mitigacja: mały zakres V1, bezpośrednie potwierdzanie write responses, bounded retry, silna walidacja i brak raw-request passthrough.

**Market Risks:** największym ryzykiem jest to, że użytkownik nadal będzie wolał ręcznie używać Asany, jeśli integracja nie będzie wystarczająco pewna lub szybka. Mitigacja: koncentracja na najwyższej wartości scenariuszach i mierzenie, czy rzeczywiście zastępują manual context switching.

**Resource Risks:** przy ograniczonych zasobach najłatwiej przeciążyć MVP dodatkowymi operacjami i politykami. Mitigacja: twarde trzymanie się 7 narzędzi, a rozszerzenia typu allowlisty lub feature flagi przesunąć do post-MVP, jeśli nie są krytyczne dla pierwszej walidacji.

## Functional Requirements

### Local MCP Operation

- FR1: Użytkownik techniczny może uruchomić produkt jako lokalny serwer MCP zintegrowany z Codexem.
- FR2: Użytkownik techniczny może skonfigurować produkt przez lokalny wpis w konfiguracji Codexa z użyciem ścieżki absolutnej do serwera.
- FR3: Produkt może działać wyłącznie przez transport `stdio`.
- FR4: Produkt nie wystawia publicznego endpointu HTTP jako warunku działania.
- FR5: Produkt może zostać uruchomiony i używany w środowisku jednoużytkownikowym bez dodatkowej infrastruktury sieciowej.

### Configuration & Access Control

- FR6: Użytkownik techniczny może przekazać token dostępu do Asany przez zmienną środowiskową.
- FR7: Produkt może odczytywać opcjonalny domyślny identyfikator workspace z konfiguracji środowiskowej.
- FR8: Produkt może odczytywać opcjonalne ograniczenia zakresu projektów z konfiguracji środowiskowej.
- FR9: Produkt odmawia wykonania operacji wymagających autoryzacji, gdy token jest nieobecny lub nieważny.
- FR10: Produkt nie udostępnia użytkownikowi ani modelowi generycznego mechanizmu wykonywania dowolnych requestów do Asany.

### Workspace & Project Discovery

- FR11: Użytkownik może pobrać listę dostępnych workspace'ów Asany.
- FR12: Użytkownik może pobrać listę projektów dla wskazanego workspace'u.
- FR13: Użytkownik może ograniczyć listowanie projektów do określonego stanu archiwizacji, jeśli filtr jest dostępny.
- FR14: Produkt zwraca dla workspace'ów i projektów wyłącznie pola potrzebne do dalszych decyzji operacyjnych.
- FR15: Produkt informuje użytkownika, gdy wskazany workspace nie istnieje lub nie jest dostępny.

### Task Discovery & Inspection

- FR16: Użytkownik może wyszukiwać taski w Asanie z użyciem wspieranego zestawu filtrów.
- FR17: Użytkownik może wyszukiwać taski w określonym workspace.
- FR18: Użytkownik może opcjonalnie zawężać wyszukiwanie do projektu.
- FR19: Użytkownik może wyszukiwać taski po tekście, statusie ukończenia, assignee i przedziałach dat.
- FR20: Produkt może ograniczać rozmiar wyniku wyszukiwania do kontrolowanego limitu.
- FR21: Użytkownik może pobrać szczegóły konkretnego taska po `gid`.
- FR22: Produkt zwraca dla taska wyłącznie kluczowe pola potrzebne do pracy operacyjnej.
- FR23: Produkt informuje użytkownika, gdy task nie istnieje lub nie jest dostępny.
- FR24: Produkt umożliwia użycie pobrania taska jako źródła prawdy dla finalnego stanu taska.

### Task Creation & Update

- FR25: Użytkownik może utworzyć nowy task w określonym workspace.
- FR26: Użytkownik może opcjonalnie przypisać nowy task do projektu podczas tworzenia.
- FR27: Użytkownik może opcjonalnie ustawić nazwę, notatki, assignee i termin podczas tworzenia taska.
- FR28: Produkt zwraca wynik utworzenia taska z identyfikatorem i podstawowym stanem obiektu.
- FR29: Użytkownik może zaktualizować istniejący task po `gid`.
- FR30: Użytkownik może aktualizować nazwę, notatki, status ukończenia, assignee i termin taska.
- FR31: Produkt zwraca wynik aktualizacji taska z podstawowym stanem po zapisie.
- FR32: Produkt może potwierdzać rezultat operacji zapisu bez użycia natychmiastowego wyszukiwania jako jedynego mechanizmu weryfikacji.

### Commenting & Collaboration

- FR33: Użytkownik może dodać komentarz do istniejącego taska po `gid`.
- FR34: Produkt potwierdza rezultat dodania komentarza w sposób czytelny dla użytkownika.
- FR35: Produkt może zwrócić link do taska po operacji komentarza, jeśli jest dostępny.
- FR36: Produkt wspiera workflow, w którym komentarz jest dodawany po wcześniejszym wyszukaniu i potwierdzeniu właściwego taska.

### Validation, Error Handling & Safety

- FR37: Produkt waliduje wymagane pola wejściowe dla każdego narzędzia przed wykonaniem operacji.
- FR38: Produkt waliduje format dat wejściowych tam, gdzie daty są wspierane.
- FR39: Produkt odrzuca wejścia niespełniające kontraktu narzędzia czytelnym komunikatem błędu.
- FR40: Produkt zwraca błędy operacyjne Asany jako uporządkowane komunikaty zrozumiałe dla użytkownika.
- FR41: Produkt informuje użytkownika o przypadkach unauthorized, forbidden, not found i rate limited.
- FR42: Produkt może ponawiać wybrane operacje w przypadku chwilowych błędów i rate limitingu.
- FR43: Produkt respektuje ograniczenia Asany dotyczące opóźnionej spójności wyszukiwania po operacjach zapisu.
- FR44: Produkt ogranicza odpowiedzi narzędzi do danych niezbędnych dla modelu i użytkownika.
- FR45: Produkt nie ujawnia tokena dostępowego w standardowych odpowiedziach operacyjnych.

### Documentation & Developer Enablement

- FR46: Użytkownik techniczny ma dostęp do dokumentacji instalacji i uruchomienia lokalnego serwera.
- FR47: Użytkownik techniczny ma dostęp do przykładu konfiguracji `config.toml` dla Codexa.
- FR48: Użytkownik techniczny ma dostęp do dokumentacji opisującej dostępne narzędzia, ich wejścia i wyjścia.
- FR49: Użytkownik techniczny ma dostęp do przykładów pokazujących zalecany workflow użycia narzędzi przez Codex.
- FR50: Produkt wspiera ścieżkę adopcji z ręcznego workflow Asany lub ad hoc skryptów do kontrolowanych narzędzi MCP.

## Non-Functional Requirements

### Security

- NFR1: Produkt musi pobierać sekret dostępu do Asany wyłącznie z lokalnych zmiennych środowiskowych.
- NFR2: Produkt nie może ujawniać wartości `ASANA_ACCESS_TOKEN` w logach, odpowiedziach narzędzi ani komunikatach błędów.
- NFR3: Produkt nie może wymagać publicznego endpointu HTTP do działania.
- NFR4: Produkt musi domyślnie ograniczać powierzchnię operacyjną do jawnie zdefiniowanych narzędzi V1.
- NFR5: Produkt musi umożliwiać dodatkowe ograniczenie zakresu dostępu przez opcjonalne zmienne środowiskowe dla workspace lub projektów.
- NFR6: Domyślne logowanie nie może zawierać pełnych treści wrażliwych komentarzy ani notatek tasków, jeśli nie jest to niezbędne do diagnostyki.

### Reliability

- NFR7: Produkt musi obsługiwać błędy `401`, `403`, `404` i `429` w sposób przewidywalny i czytelny dla użytkownika.
- NFR8: Produkt musi respektować nagłówek `Retry-After` przy odpowiedziach rate limitingu Asany.
- NFR9: Produkt może stosować wyłącznie ograniczony retry dla błędów chwilowych i nie może wykonywać nieskończonych prób.
- NFR10: Operacje zapisu muszą być potwierdzane przez bezpośrednią odpowiedź endpointu lub odczyt `get_task(gid)`, a nie wyłącznie przez natychmiastowy search.
- NFR11: Produkt musi zachowywać spójność kontraktu odpowiedzi także w przypadkach błędów operacyjnych.

### Performance

- NFR12: Typowe operacje odczytu powinny odpowiadać wystarczająco szybko, aby nie rozbijać interaktywnego workflow użytkownika w Codexie.
- NFR13: Walidacja wejścia i formatowanie odpowiedzi nie mogą wprowadzać zauważalnego narzutu względem czasu odpowiedzi samej Asany.
- NFR14: Produkt powinien zwracać tylko niezbędne pola, aby minimalizować szum i opóźnienia po stronie modelu.

### Integration

- NFR15: Produkt musi być zgodny z uruchamianiem jako lokalny serwer MCP przez `stdio` w Codexie.
- NFR16: Produkt musi dać się skonfigurować przez lokalny lub użytkownikowy `config.toml` Codexa z użyciem ścieżki absolutnej.
- NFR17: Produkt musi utrzymywać stabilny kontrakt wejść i wyjść dla wszystkich siedmiu narzędzi V1.
- NFR18: Produkt musi zachować kompatybilność z Asana API w zakresie endpointów i pól niezbędnych dla V1.

### Operability & Maintainability

- NFR19: Produkt musi mieć czytelną strukturę kodu rozdzielającą warstwę MCP, klienta Asany, walidację, mapowanie danych i obsługę błędów.
- NFR20: Produkt musi posiadać dokumentację instalacji, konfiguracji i podstawowego troubleshootingu.
- NFR21: Produkt musi posiadać testy pokrywające walidację wejść, mapowanie odpowiedzi i podstawowe przypadki błędów API.
- NFR22: Produkt musi umożliwiać bezpieczne rozszerzanie o kolejne narzędzia bez naruszania istniejącego kontraktu V1.
