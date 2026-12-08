# Fuentes históricas y política editorial

TimeAtlas prioriza la **precisión histórica** por encima de cualquier otra consideración. Este documento resume las reglas editoriales y lista todas las fuentes citadas por la base de datos.

## Reglas editoriales

1. **Toda afirmación tiene fuente.** Cada registro (`HistoricalEvent`, `Civilization`, `HistoricalPerson`, `HistoricalPlace`, `HistoricalBoundary`, `HistoricalRoute`, `QuizQuestion`) incluye al menos un identificador de `src/data/sources.ts`. Las pruebas de integridad fallan si falta o si el identificador no existe.
2. **No se inventa nada:** ni autores, ni títulos, ni DOI, ni enlaces, ni fechas, ni citas textuales de personajes, ni cifras de combatientes o víctimas. Solo hay URL para instituciones y conjuntos de datos cuya dirección es estable (UNESCO, Natural Earth, world-atlas) y DOI únicamente para artículos verificados.
3. **Certeza explícita** en cada registro:
   - **Confirmado** — respaldado por fuentes fiables y concordantes.
   - **Aproximado** — reconstrucción con evidencia incompleta (radiocarbono, cronologías relativas).
   - **Debatido** — hay interpretaciones historiográficas distintas; se documentan en `debates`.
   - **Desconocido** — no hay datos suficientes.
4. **Fechas aproximadas** se marcan con `approx` y se muestran con «c.». Las cronologías antiguas (Egipto, Mesopotamia, Shang, Formativo andino) siguen las convenciones de las obras citadas y pueden variar entre autores.
5. **Ubicaciones** con precisión `exacta`, `aproximada` o `debatida`, con nota cuando no es exacta.
6. **Territorio:** no se dibujan fronteras sin un conjunto de datos citado. Las extensiones son áreas aproximadas etiquetadas como «no es una frontera»; las rutas son reconstrucciones por puntos documentados.
7. **Nombres y anacronismos:** los países actuales se usan como referencia geográfica, no como equivalentes de unidades políticas del pasado. Las categorías coloniales se señalan como tales.
8. **Fuentes primarias con sesgo** (crónicas de conquista, fuentes oficiales) llevan una nota en `notes` sobre su contexto de producción.
9. **Comparaciones:** el modo comparar calcula coexistencias a partir de rangos registrados y advierte que coexistir no implica contacto.

## Cómo proponer correcciones

Abre una incidencia indicando el registro (`id`), el dato a corregir y una fuente publicada que lo respalde (autor, título, año, editorial o revista). Las correcciones se aplican en `src/data/` y deben pasar `npm run validate:data`.

## Bibliografía (77 obras)

Generada a partir de `src/data/sources.ts`. En la aplicación, la página **/fuentes** muestra además cuántos registros citan cada obra.

- `analectas` — (compiladas entre los siglos V y III a. C.) *Analectas (Lunyu)*.
- `chaikin-1994` — Andrew Chaikin (1994) *A Man on the Moon: The Voyages of the Apollo Astronauts*. Viking.
- `constitucion-ec-2008` — Asamblea Constituyente del Ecuador (2008) *Constitución de la República del Ecuador*. Registro Oficial n.º 449.
- `sahagun` — Bernardino de Sahagún, colaboradores nahuas (c. 1575–1577) *Historia general de las cosas de Nueva España (Códice Florentino)*.
- `meggers-1965` — Betty J. Meggers, Clifford Evans, Emilio Estrada (1965) *Early Formative Period of Coastal Ecuador: The Valdivia and Machalilla Phases*. Smithsonian Institution (Smithsonian Contributions to Anthropology, vol. 1).
- `ward-perkins-2005` — Bryan Ward-Perkins (2005) *The Fall of Rome and the End of Civilization*. Oxford University Press.
- `finkel-2005` — Caroline Finkel (2005) *Osman's Dream: The Story of the Ottoman Empire, 1300–1923*. John Murray.
- `caillavet-2000` — Chantal Caillavet (2000) *Etnias del norte: etnohistoria e historia de Ecuador*. Casa de Velázquez / IFEA / Abya-Yala.
- `higham-2001` — Charles Higham (2001) *The Civilization of Angkor*. Weidenfeld & Nicolson.
- `clark-2012` — Christopher Clark (2012) *The Sleepwalkers: How Europe Went to War in 1914*. Allen Lane.
- `levtzion-hopkins-1981` — Nehemia Levtzion, J. F. P. Hopkins (ed.) (1981) *Corpus of Early Arabic Sources for West African History*. Cambridge University Press.
- `colon-diario` — Cristóbal Colón, Bartolomé de las Casas (resumen) (1492–1493) *Diario del primer viaje*.
- `christian-2004` — David Christian (2004) *Maps of Time: An Introduction to Big History*. University of California Press.
- `keightley-1978` — David N. Keightley (1978) *Sources of Shang History: The Oracle-Bone Inscriptions of Bronze Age China*. University of California Press.
- `dreyer-2007` — Edward L. Dreyer (2007) *Zheng He: China and the Oceans in the Early Ming Dynasty, 1405–1433*. Pearson Longman.
- `eisenstein-1979` — Elizabeth L. Eisenstein (1979) *The Printing Press as an Agent of Change*. Cambridge University Press.
- `ayala-mora-2008` — Enrique Ayala Mora (2008) *Resumen de Historia del Ecuador*. Corporación Editora Nacional.
- `cline-2014` — Eric H. Cline (2014) *1177 B.C.: The Year Civilization Collapsed*. Princeton University Press.
- `hobsbawm-1994` — Eric Hobsbawm (1994) *The Age of Extremes: The Short Twentieth Century, 1914–1991*. Michael Joseph.
- `fernandez-armesto-1991` — Felipe Fernández-Armesto (1991) *Columbus*. Oxford University Press.
- `guaman-poma` — Felipe Guaman Poma de Ayala (c. 1615) *Nueva corónica y buen gobierno*.
- `salomon-1986` — Frank Salomon (1986) *Native Lords of Quito in the Age of the Incas: The Political Economy of North Andean Chiefdoms*. Cambridge University Press.
- `weinberg-1994` — Gerhard L. Weinberg (1994) *A World at Arms: A Global History of World War II*. Cambridge University Press.
- `wood-2002` — Gordon S. Wood (2002) *The American Revolution: A History*. Modern Library.
- `cortes-cartas` — Hernán Cortés (1519–1526) *Cartas de relación*.
- `herodoto` — Heródoto (siglo V a. C.) *Historias*.
- `historia-secreta` — (siglo XIII) *Historia secreta de los mongoles*.
- `kennedy-2004` — Hugh Kennedy (2004) *The Prophet and the Age of the Caliphates*. Pearson Longman.
- `hodder-2006` — Ian Hodder (2006) *The Leopard's Tale: Revealing the Mysteries of Çatalhöyük*. Thames & Hudson.
- `pikirayi-2001` — Innocent Pikirayi (2001) *The Zimbabwe Culture: Origins and Decline of Southern Zambezian States*. AltaMira Press.
- `wilmshurst-2011` — Janet M. Wilmshurst, Terry L. Hunt, Carl P. Lipo, Atholl J. Anderson (2011) *High-precision radiocarbon dating shows recent and rapid initial human colonization of East Polynesia*. Proceedings of the National Academy of Sciences, 108 (5), 1815–1820. DOI: 10.1073/pnas.1015876108
- `hemming-1970` — John Hemming (1970) *The Conquest of the Incas*. Macmillan.
- `lynch-1973` — John Lynch (1973) *The Spanish American Revolutions, 1808–1826*. W. W. Norton.
- `lynch-2006` — John Lynch (2006) *Simón Bolívar: A Life*. Yale University Press.
- `spence-1990` — Jonathan D. Spence (1990) *The Search for Modern China*. W. W. Norton.
- `kenoyer-1998` — Jonathan Mark Kenoyer (1998) *Ancient Cities of the Indus Valley Civilization*. Oxford University Press.
- `herrin-2007` — Judith Herrin (2007) *Byzantium: The Surprising Life of a Medieval Empire*. Allen Lane.
- `brown-1989` — Judith M. Brown (1989) *Gandhi: Prisoner of Hope*. Yale University Press.
- `bruhns-1994` — Karen Olsen Bruhns (1994) *Ancient South America*. Cambridge University Press.
- `schmidt-2006` — Klaus Schmidt (2006) *Sie bauten die ersten Tempel: Das rätselhafte Heiligtum der Steinzeitjäger*. C. H. Beck.
- `dubois-2004` — Laurent Dubois (2004) *Avengers of the New World: The Story of the Haitian Revolution*. Belknap Press of Harvard University Press.
- `becker-2008` — Marc Becker (2008) *Indians and Leftists in the Making of Ecuador's Modern Indigenous Movements*. Duke University Press.
- `vandemieroop-2016` — Marc Van De Mieroop (2016) *A History of the Ancient Near East, ca. 3000–323 BC*. Wiley-Blackwell.
- `jansen-2000` — Marius B. Jansen (2000) *The Making of Modern Japan*. Belknap Press of Harvard University Press.
- `beard-2015` — Mary Beard (2015) *SPQR: A History of Ancient Rome*. Profile Books.
- `sarotte-2014` — Mary Elise Sarotte (2014) *The Collapse: The Accidental Opening of the Berlin Wall*. Basic Books.
- `restall-2003` — Matthew Restall (2003) *Seven Myths of the Spanish Conquest*. Oxford University Press.
- `smith-2012` — Michael E. Smith (2012) *The Aztecs*. Wiley-Blackwell.
- `world-atlas` — Mike Bostock *world-atlas: Natural Earth en formato TopoJSON*. <https://github.com/topojson/world-atlas>
- `natural-earth` — Natural Earth *Natural Earth — Free vector and raster map data*. <https://www.naturalearthdata.com/>
- `levtzion-1973` — Nehemia Levtzion (1973) *Ancient Ghana and Mali*. Methuen.
- `mandela-1994` — Nelson Mandela (1994) *Long Walk to Freedom*. Little, Brown.
- `ayala-mora-nhe` — Enrique Ayala Mora (ed.) (1983–1995) *Nueva Historia del Ecuador (15 volúmenes)*. Corporación Editora Nacional / Grijalbo.
- `benedictow-2004` — Ole J. Benedictow (2004) *The Black Death 1346–1353: The Complete History*. Boydell Press.
- `murray-2008` — Pamela S. Murray (2008) *For Glory and Bolívar: The Remarkable Life of Manuela Sáenz*. University of Texas Press.
- `ebrey-1996` — Patricia Buckley Ebrey (1996) *The Cambridge Illustrated History of China*. Cambridge University Press.
- `kirch-2000` — Patrick V. Kirch (2000) *On the Road of the Winds: An Archaeological History of the Pacific Islands before European Contact*. University of California Press.
- `cartledge-2011` — Paul Cartledge (2011) *Ancient Greece: A Very Short Introduction*. Oxford University Press.
- `cieza` — Pedro Cieza de León (1553) *Crónica del Perú*.
- `heather-2005` — Peter Heather (2005) *The Fall of the Roman Empire: A New History*. Macmillan.
- `briant-2002` — Pierre Briant (2002) *From Cyrus to Alexander: A History of the Persian Empire*. Eisenbrauns.
- `allen-2009` — Robert C. Allen (2009) *The British Industrial Revolution in Global Perspective*. Cambridge University Press.
- `thapar-2002` — Romila Thapar (2002) *Early India: From the Origins to AD 1300*. Allen Lane.
- `dunn-1986` — Ross E. Dunn (1986) *The Adventures of Ibn Battuta: A Muslim Traveler of the 14th Century*. University of California Press.
- `kramer-1963` — Samuel Noah Kramer (1963) *The Sumerians: Their History, Culture, and Character*. University of Chicago Press.
- `fitzpatrick-1982` — Sheila Fitzpatrick (1982) *The Russian Revolution*. Oxford University Press.
- `sima-qian` — Sima Qian (c. 100 a. C.) *Shiji (Memorias históricas)*.
- `martin-grube-2008` — Simon Martin, Nikolai Grube (2008) *Chronicle of the Maya Kings and Queens*. Thames & Hudson.
- `zarrillo-2018` — Sonia Zarrillo, et al. (2018) *The use and domestication of Theobroma cacao during the mid-Holocene in the upper Amazon*. Nature Ecology & Evolution, 2, 1879–1888. DOI: 10.1038/s41559-018-0697-x
- `munro-hay-1991` — Stuart Munro-Hay (1991) *Aksum: An African Civilisation of Late Antiquity*. Edinburgh University Press.
- `daltroy-2014` — Terence N. D’Altroy (2014) *The Incas*. Wiley-Blackwell.
- `shaw-2000` — Ian Shaw (ed.) (2000) *The Oxford History of Ancient Egypt*. Oxford University Press.
- `may-2012` — Timothy May (2012) *The Mongol Conquests in World History*. Reaktion Books.
- `tucidides` — Tucídides (siglo V a. C.) *Historia de la guerra del Peloponeso*.
- `unesco-whc` — UNESCO, Centro del Patrimonio Mundial *Lista del Patrimonio Mundial*. <https://whc.unesco.org/es/list/>
- `doyle-1989` — William Doyle (1989) *The Oxford History of the French Revolution*. Oxford University Press.
- `khan-2007` — Yasmin Khan (2007) *The Great Partition: The Making of India and Pakistan*. Yale University Press.
