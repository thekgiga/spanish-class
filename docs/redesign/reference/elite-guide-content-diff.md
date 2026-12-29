# Elite Guide: content diff against the final copy

Source of truth: `docs/redesign/reference/copy-sr.txt` (section "ELITE GUIDE", lines 120–410), extracted from `Elite_Education_Final_Srpska_Verzija.pdf`.
Date: 2026-12-29.

## 1. Mapping and status

| Slug | Title in the copy | Status | Notes |
|---|---|---|---|
| upis-fakulteta | Kako upisati fakultet u Španiji? | updated | Body rewritten. The old dated facts were dropped because the copy no longer has them (UNEDasiss 4 Feb – 1 Dec, 7 Jul / 31 Jul deadlines, PCE sessions). The 7 steps were reworded. The closing CTA paragraph comes from the copy. |
| unedasiss | Šta je UNEDasiss i kome je potreban? | updated | Body rewritten. Adds a "Ukratko" section and the CTA "Pravi koraci počinju pravim informacijama". |
| pce-priprema | Šta je PCE i kako se pripremiti? | updated | Body rewritten. The 4 phases now have descriptive paragraphs. The line about PCE sessions in May/June and September was removed. Adds the CTA "Priprema počinje dobrim planom". |
| dele-ili-siele | DELE ili SIELE — koji ispit izabrati? | updated | Body rewritten. Two new sections: "Koje su ključne razlike?" and "Kako doneti pravu odluku?". Adds the CTA "Šta je važno pre prijave za ispit?". |
| nivo-spanskog | Kako da odredite svoj nivo španskog? | updated | Body rewritten. Each level from A1 to C2 is now an H3 with a description. Adds the CTA "Nivo je polazna tačka, a ne ograničenje". |
| troskovi-studija | Koliko koštaju studije i život studenta u Španiji? | updated | Body rewritten. The national €15.37/ECTS figure and the UPV and Esade examples were removed. Madrid is now **900–1.700 €** (was 900–1.300 €). Valencia food is **350 €** (was 250 €). Adds a budget checklist and the CTA "Studije u Španiji počinju dobrim planom". |
| koji-grad | Madrid, Barselona, Valensija ili Malaga — koji grad je za **V**as? | updated | Body rewritten. The title changes from "vas" to "Vas". Madrid is now 900–1.700 €. Adds the CTA "Grad koji odgovara Vašim planovima". |
| smestaj | Kako pronaći smeštaj u Španiji? | updated | Body rewritten. Adds "Gde tražiti smeštaj?" and a 6-item checklist with bold labels. Adds the closing section "Smeštaj je deo studentskog iskustva". |
| prvi-jezicki-kamp | Šta treba da znate pre prvog odlaska na jezički kamp? | updated | Body rewritten. 7 numbered checks, up from 6 (adds "Dokumentacija i osiguranje"). Adds the closing section "Priprema koja donosi sigurnost". |
| pet-stvari-spanija | Pet stvari koje ćete primetiti tek kada provedete više vremena u Španiji | updated | Body rewritten and expanded. The copy has **no separate teaser** (no excerpt and no reading time). |
| prvi-boravak-madrid | **Šta me je Madrid naučio o životu u inostranstvu** | updated (title changed) | Was "Moj prvi boravak u Madridu — šta bih danas uradila drugačije?". The body is rewritten and adds the ages 19 and 23. The copy has a teaser excerpt but **no reading time**. The slug is unchanged. |
| zasto-elite-education | (none; see note) | **not in copy** | The copy has no article body. The hub has only the block "Sve počinje idejom." + "Iz ličnog iskustva, ljubavi prema Španiji…" + button **Zašto Elite Education?** (plan §4.4 sends this to `/elite-guide/zasto-elite-education`). The existing body is unchanged, except that the duplicate H1 was removed and the "Pogledajte i" label was updated to the new Madrid title. **Ask the client** whether to keep this body, replace it, or point the button to O nama instead. |

Every article in the copy has a .md file, and every .md file except `zasto-elite-education` appears in the copy.

## 2. Formatting conventions applied (all 12 files)

- **The H1 title was removed from every body.** `EliteGuideArticlePage` already renders `t(titleKey)` as the page `<h1>` and the excerpt as the deck. Keeping `# Title` in the .md showed the title twice (as a second h2).
- Section headings use `##` and sub-items use `###`. Examples of sub-items: PCE phases, the camp checklist, CEFR levels, DELE/SIELE. The copy's `###` section headings were normalised to `##`.
- Each closing CTA follows the existing convention: `---` rule, then `## <CTA heading>`, then a paragraph. upis-fakulteta has no CTA heading in the copy, so it gets `---` + paragraph only.
- Quotes use „…“, ranges use en dashes, and copy-style "X – Y" headings use em dashes. The author's formal "Vi/Vas/Vaš" is kept exactly as written, including the places where the copy uses lowercase.
- Bullets with "•" became `- ` lists, keeping the copy's semicolons. In the smeštaj and koji-grad checklists, the "Label:" or question lead is now bold.
- The old "*Pogledajte i: …*" cross-link lines are not in the copy and were removed. The page already renders a "Related" block from `index.ts → related`. The one exception is zasto-elite-education (see above).

### Renderer limitation (not my file, flag for the ArticleLayout owner)
`MarkdownRenderer` in `src/pages/public/EliteGuideArticlePage.tsx` has **no ordered-list support**. Consecutive `1. …` lines would merge into one paragraph. Numbered items in upis-fakulteta are therefore written as blank-line-separated `1. …` blocks. Standard markdown still reads these as an ordered list, and the current renderer shows one paragraph per item. The new `ArticleLayout` (plan §3) should render `ol` properly.

## 3. Reading time

Reading time was **not stored** before. The page computes it from word count (`estimateReadingTime`, words / 200), and those estimates differ from the copy. For example, koji-grad is about 3 by word count but 2 in the copy.

I added an optional `readingMinutes?: number` to `GuideArticleMeta` in `src/content/elite-guide/index.ts` and set it for the 9 articles whose copy gives a value. Pages should use `article.readingMinutes ?? estimateReadingTime(content)`. **Neither hub cards nor the article page use it yet**, so that wiring is for the page/ArticleCard owner.

| Slug | Minutes |
|---|---|
| upis-fakulteta | 2 |
| unedasiss | 1 |
| pce-priprema | 1 |
| troskovi-studija | 2 |
| dele-ili-siele | 2 |
| nivo-spanskog | 1 |
| koji-grad | 2 |
| smestaj | 2 |
| prvi-jezicki-kamp | 2 |
| pet-stvari-spanija | not given (estimate) |
| prvi-boravak-madrid | not given (estimate) |
| zasto-elite-education | not given (estimate) |

## 4. Changes needed in `public/locales/{sr,en,es}/elite-guide.json` → `articles.<slug>`

I did not edit any locale files. The en/es values below are **drafts for review**.

### upis-fakulteta (excerpt)
- sr: `Proces upisa uključuje izbor studijskog programa, proveru uslova za prijem, pripremu dokumentacije i praćenje rokova. U nastavku donosimo pregled najvažnijih koraka koji će vam pomoći da se upoznate sa procedurom.`
- en: `The admission process involves choosing a study programme, checking entry requirements, preparing documentation and keeping track of deadlines. Below is an overview of the key steps to help you get to know the procedure.`
- es: `El proceso de admisión incluye la elección del programa de estudios, la comprobación de los requisitos de acceso, la preparación de la documentación y el seguimiento de los plazos. A continuación, presentamos los pasos más importantes para ayudarle a conocer el procedimiento.`

### unedasiss (excerpt)
- sr: `UNEDasiss ima važnu ulogu u procesu upisa međunarodnih kandidata na španske univerzitete. Ipak, nije svakom kandidatu potrebna ista vrsta akreditacije ili usluga. Njihova primena zavisi od prethodnog obrazovanja i uslova koje postavlja izabrani univerzitet.`
- en: `UNEDasiss plays an important role in how international applicants are admitted to Spanish universities. Yet not every applicant needs the same accreditation or services. Which ones apply depends on your previous education and the requirements of the chosen university.`
- es: `UNEDasiss desempeña un papel importante en el proceso de admisión de candidatos internacionales en las universidades españolas. Sin embargo, no todos los candidatos necesitan el mismo tipo de acreditación o servicios. Su aplicación depende de la formación previa y de los requisitos de la universidad elegida.`

### pce-priprema (excerpt)
- sr: `PCE ispiti predstavljaju važan deo procesa upisa na određene španske univerzitete. Međutim, pre nego što započnete pripremu, potrebno je utvrditi koje predmete treba da polažete i na koji način se njihovi rezultati vrednuju prilikom upisa.`
- en: `PCE exams are an important part of admission to certain Spanish universities. Before you start preparing, however, you need to determine which subjects to take and how their results are weighted for admission.`
- es: `Las PCE son una parte importante del proceso de admisión en determinadas universidades españolas. Sin embargo, antes de empezar a prepararse, es necesario determinar qué materias debe examinar y cómo se valoran sus resultados en la admisión.`

### dele-ili-siele (excerpt)
- sr: `DELE i SIELE su međunarodno priznati ispiti za procenu znanja španskog jezika, ali se razlikuju po formatu, načinu polaganja i roku važenja. Pravi izbor zavisi od vaših ciljeva i institucije kojoj sertifikat nameravate da predate.`
- en: `DELE and SIELE are internationally recognised Spanish language exams, but they differ in format, how they are taken and how long they remain valid. The right choice depends on your goals and the institution you plan to submit the certificate to.`
- es: `El DELE y el SIELE son exámenes de español reconocidos internacionalmente, pero se diferencian en el formato, la forma de realización y la validez. La elección adecuada depende de sus objetivos y de la institución a la que vaya a presentar el certificado.`

### nivo-spanskog (excerpt)
- sr: `Poznavanje nivoa jezika predstavlja polaznu tačku za dalji napredak. Pouzdana procena ne zasniva se samo na tome koliko razumete španski, već obuhvata čitanje, slušanje, gramatiku, pisanje i govor.`
- en: `Knowing your language level is the starting point for further progress. A reliable assessment is not based only on how much Spanish you understand. It covers reading, listening, grammar, writing and speaking.`
- es: `Conocer su nivel de idioma es el punto de partida para seguir avanzando. Una evaluación fiable no se basa solo en cuánto español entiende, sino que abarca la lectura, la comprensión auditiva, la gramática, la escritura y la expresión oral.`

### troskovi-studija (excerpt)
- sr: `Školarina na univerzitetu i troškovi svakodnevnog života čine najveći deo studentskog budžeta. Ipak, konačan iznos zavisi od izabranog studijskog programa, grada i načina stanovanja.`
- en: `University tuition and everyday living costs make up most of a student's budget. The final amount, however, depends on the chosen programme, the city and the type of accommodation.`
- es: `La matrícula universitaria y los gastos de la vida diaria constituyen la mayor parte del presupuesto de un estudiante. Sin embargo, el importe final depende del programa elegido, la ciudad y el tipo de alojamiento.`

### koji-grad (title + excerpt)
- sr title: `Madrid, Barselona, Valensija ili Malaga — koji grad je za Vas?`
- sr excerpt: `Ne postoji jedan idealan grad za svakog studenta. Pravi izbor zavisi od studijskog programa, budžeta, načina života i okruženja u kojem želite da provedete studentske dane.`
- en title: keep `Madrid, Barcelona, Valencia or Málaga — which city is right for you?`
- en excerpt: `There is no single ideal city for every student. The right choice depends on your study programme, budget, lifestyle and the environment in which you want to spend your student years.`
- es title: keep. es excerpt: `No existe una ciudad ideal para todos los estudiantes. La elección adecuada depende del programa de estudios, el presupuesto, el estilo de vida y el entorno en el que desee pasar sus años de estudiante.`

### smestaj (excerpt)
- sr: `Cena nije jedini kriterijum pri izboru studentskog smeštaja. Lokacija, uslovi stanovanja i udaljenost od fakulteta jednako su važni za kvalitet svakodnevnog života.`
- en: `Price is not the only criterion when choosing student accommodation. Location, living conditions and distance from the university matter just as much for your everyday quality of life.`
- es: `El precio no es el único criterio al elegir alojamiento para estudiantes. La ubicación, las condiciones de la vivienda y la distancia a la universidad son igual de importantes para la calidad de la vida diaria.`

### prvi-jezicki-kamp (excerpt)
- sr: `Prvi odlazak na jezički kamp u inostranstvu donosi nova iskustva, ali i određenu odgovornost u organizaciji. Pre izbora programa, važno je proveriti nekoliko stvari koje će boravak učiniti kvalitetnim i sigurnim za dete.`
- en: `A first language camp abroad brings new experiences, and also some responsibility in planning it. Before choosing a programme, it is important to check a few things that will make the stay rewarding and safe for your child.`
- es: `El primer campamento de idiomas en el extranjero trae nuevas experiencias, pero también cierta responsabilidad en su organización. Antes de elegir un programa, es importante comprobar varios aspectos que harán que la estancia sea de calidad y segura para su hijo.`

### pet-stvari-spanija (excerpt; the copy has no teaser, so this is a proposal)
The title is unchanged. Proposed sr excerpt, taken from the article's closing line so that it does not repeat the opening paragraph shown under the deck:
- sr: `Duži boravak donosi priliku da razumete svakodnevicu, ljude i različitosti koje Španiju čine toliko zanimljivom. Jer uvek postoji nova verzija Španije koju još niste upoznali.`
- en: `A longer stay gives you the chance to understand everyday life, the people and the differences that make Spain so fascinating. Because there is always a version of Spain you have not yet discovered.`
- es: `Una estancia más larga brinda la oportunidad de comprender la vida cotidiana, a la gente y la diversidad que hacen de España un país tan interesante. Porque siempre hay una versión de España que aún no conoce.`

### prvi-boravak-madrid (title + excerpt)
- sr title: `Šta me je Madrid naučio o životu u inostranstvu`
- sr excerpt: `Najviše sam naučila onda kada sam morala sama da se snađem. To iskustvo mi je vremenom postalo važno i u radu sa učenicima i studentima koji razmišljaju o odlasku u inostranstvo.`
- en title: `What Madrid taught me about living abroad`
- en excerpt: `I learned the most when I had to manage on my own. Over time, that experience became important in my work with pupils and students who are thinking about going abroad.`
- es title: `Lo que Madrid me enseñó sobre vivir en el extranjero`
- es excerpt: `Lo que más aprendí fue cuando tuve que arreglármelas sola. Con el tiempo, esa experiencia se volvió importante también en mi trabajo con alumnos y estudiantes que piensan en irse al extranjero.`

### zasto-elite-education
No change to the article keys until the client confirms (see §1). The hub block strings ("Sve počinje idejom.", the intro paragraph, the button "Zašto Elite Education?") belong to the hub/`start_here` keys, which the locale owner handles.

### Unchanged titles
These sr titles already match the copy: upis-fakulteta, unedasiss, pce-priprema, dele-ili-siele, nivo-spanskog, troskovi-studija, smestaj, prvi-jezicki-kamp, pet-stvari-spanija.

## 5. en/es article bodies

There are no `src/content/elite-guide/en/` or `es/` folders. Every article has `availableLocales: ['sr']`, and en/es visitors see the Serbian body with the `article.fallback_lang_note` banner. Nothing is stale. If en/es bodies are produced later, all 11 updated articles must be translated from the new sr bodies.
