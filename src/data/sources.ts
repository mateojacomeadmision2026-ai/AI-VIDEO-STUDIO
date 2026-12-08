import type { HistoricalSource } from '@/domain/model/types';

/**
 * Registro de fuentes. Solo se incluyen obras publicadas, fuentes primarias
 * conocidas y conjuntos de datos con licencia identificada. No se añaden URL
 * salvo las de instituciones y conjuntos de datos cuya dirección es estable.
 * Ver HISTORICAL_SOURCES.md para los criterios.
 */
export const SOURCES: HistoricalSource[] = [
  // — Prehistoria y Próximo Oriente —
  { id: 'schmidt-2006', kind: 'libro', authors: ['Klaus Schmidt'], title: 'Sie bauten die ersten Tempel: Das rätselhafte Heiligtum der Steinzeitjäger', publisher: 'C. H. Beck', year: '2006' },
  { id: 'hodder-2006', kind: 'libro', authors: ['Ian Hodder'], title: "The Leopard's Tale: Revealing the Mysteries of Çatalhöyük", publisher: 'Thames & Hudson', year: '2006' },
  { id: 'christian-2004', kind: 'libro', authors: ['David Christian'], title: 'Maps of Time: An Introduction to Big History', publisher: 'University of California Press', year: '2004' },
  { id: 'vandemieroop-2016', kind: 'libro', authors: ['Marc Van De Mieroop'], title: 'A History of the Ancient Near East, ca. 3000–323 BC', publisher: 'Wiley-Blackwell', year: '2016', notes: '3.ª edición. Discute las distintas cronologías (alta, media, baja) del II milenio a. C.' },
  { id: 'kramer-1963', kind: 'libro', authors: ['Samuel Noah Kramer'], title: 'The Sumerians: Their History, Culture, and Character', publisher: 'University of Chicago Press', year: '1963', notes: 'Obra clásica; algunas interpretaciones han sido revisadas por la investigación posterior.' },
  { id: 'cline-2014', kind: 'libro', authors: ['Eric H. Cline'], title: '1177 B.C.: The Year Civilization Collapsed', publisher: 'Princeton University Press', year: '2014' },
  { id: 'shaw-2000', kind: 'libro', editors: ['Ian Shaw'], title: 'The Oxford History of Ancient Egypt', publisher: 'Oxford University Press', year: '2000', notes: 'Las fechas de reinados anteriores al siglo VII a. C. son aproximadas y varían entre cronologías.' },
  { id: 'briant-2002', kind: 'libro', authors: ['Pierre Briant'], title: 'From Cyrus to Alexander: A History of the Persian Empire', publisher: 'Eisenbrauns', year: '2002' },
  // — Mundo mediterráneo —
  { id: 'herodoto', kind: 'fuente-primaria', authors: ['Heródoto'], title: 'Historias', year: 'siglo V a. C.', notes: 'Fuente primaria griega; incluye tradiciones orales y cifras que la investigación considera exageradas.' },
  { id: 'tucidides', kind: 'fuente-primaria', authors: ['Tucídides'], title: 'Historia de la guerra del Peloponeso', year: 'siglo V a. C.', notes: 'Los discursos fueron reelaborados por el autor; no son transcripciones literales.' },
  { id: 'cartledge-2011', kind: 'libro', authors: ['Paul Cartledge'], title: 'Ancient Greece: A Very Short Introduction', publisher: 'Oxford University Press', year: '2011' },
  { id: 'beard-2015', kind: 'libro', authors: ['Mary Beard'], title: 'SPQR: A History of Ancient Rome', publisher: 'Profile Books', year: '2015' },
  { id: 'heather-2005', kind: 'libro', authors: ['Peter Heather'], title: 'The Fall of the Roman Empire: A New History', publisher: 'Macmillan', year: '2005' },
  { id: 'ward-perkins-2005', kind: 'libro', authors: ['Bryan Ward-Perkins'], title: 'The Fall of Rome and the End of Civilization', publisher: 'Oxford University Press', year: '2005' },
  { id: 'herrin-2007', kind: 'libro', authors: ['Judith Herrin'], title: 'Byzantium: The Surprising Life of a Medieval Empire', publisher: 'Allen Lane', year: '2007' },
  // — Asia —
  { id: 'kenoyer-1998', kind: 'libro', authors: ['Jonathan Mark Kenoyer'], title: 'Ancient Cities of the Indus Valley Civilization', publisher: 'Oxford University Press', year: '1998' },
  { id: 'thapar-2002', kind: 'libro', authors: ['Romila Thapar'], title: 'Early India: From the Origins to AD 1300', publisher: 'Allen Lane', year: '2002' },
  { id: 'ebrey-1996', kind: 'libro', authors: ['Patricia Buckley Ebrey'], title: 'The Cambridge Illustrated History of China', publisher: 'Cambridge University Press', year: '1996' },
  { id: 'keightley-1978', kind: 'libro', authors: ['David N. Keightley'], title: 'Sources of Shang History: The Oracle-Bone Inscriptions of Bronze Age China', publisher: 'University of California Press', year: '1978' },
  { id: 'sima-qian', kind: 'fuente-primaria', authors: ['Sima Qian'], title: 'Shiji (Memorias históricas)', year: 'c. 100 a. C.', notes: 'Historia oficial compuesta bajo la dinastía Han; refleja la perspectiva de la corte.' },
  { id: 'analectas', kind: 'fuente-primaria', title: 'Analectas (Lunyu)', year: 'compiladas entre los siglos V y III a. C.', notes: 'Compilación de dichos atribuidos a Confucio, reunida por sus discípulos y seguidores después de su muerte.' },
  { id: 'dreyer-2007', kind: 'libro', authors: ['Edward L. Dreyer'], title: 'Zheng He: China and the Oceans in the Early Ming Dynasty, 1405–1433', publisher: 'Pearson Longman', year: '2007' },
  { id: 'higham-2001', kind: 'libro', authors: ['Charles Higham'], title: 'The Civilization of Angkor', publisher: 'Weidenfeld & Nicolson', year: '2001' },
  { id: 'may-2012', kind: 'libro', authors: ['Timothy May'], title: 'The Mongol Conquests in World History', publisher: 'Reaktion Books', year: '2012' },
  { id: 'historia-secreta', kind: 'fuente-primaria', title: 'Historia secreta de los mongoles', year: 'siglo XIII', notes: 'Crónica dinástica mongola de autor anónimo; mezcla relato histórico y tradición.' },
  { id: 'jansen-2000', kind: 'libro', authors: ['Marius B. Jansen'], title: 'The Making of Modern Japan', publisher: 'Belknap Press of Harvard University Press', year: '2000' },
  { id: 'spence-1990', kind: 'libro', authors: ['Jonathan D. Spence'], title: 'The Search for Modern China', publisher: 'W. W. Norton', year: '1990' },
  { id: 'khan-2007', kind: 'libro', authors: ['Yasmin Khan'], title: 'The Great Partition: The Making of India and Pakistan', publisher: 'Yale University Press', year: '2007' },
  { id: 'brown-1989', kind: 'libro', authors: ['Judith M. Brown'], title: 'Gandhi: Prisoner of Hope', publisher: 'Yale University Press', year: '1989' },
  // — Mundo islámico, otomano, Bizancio —
  { id: 'kennedy-2004', kind: 'libro', authors: ['Hugh Kennedy'], title: 'The Prophet and the Age of the Caliphates', publisher: 'Pearson Longman', year: '2004', notes: '2.ª edición.' },
  { id: 'finkel-2005', kind: 'libro', authors: ['Caroline Finkel'], title: "Osman's Dream: The Story of the Ottoman Empire, 1300–1923", publisher: 'John Murray', year: '2005' },
  { id: 'dunn-1986', kind: 'libro', authors: ['Ross E. Dunn'], title: 'The Adventures of Ibn Battuta: A Muslim Traveler of the 14th Century', publisher: 'University of California Press', year: '1986' },
  // — África —
  { id: 'munro-hay-1991', kind: 'libro', authors: ['Stuart Munro-Hay'], title: 'Aksum: An African Civilisation of Late Antiquity', publisher: 'Edinburgh University Press', year: '1991' },
  { id: 'levtzion-1973', kind: 'libro', authors: ['Nehemia Levtzion'], title: 'Ancient Ghana and Mali', publisher: 'Methuen', year: '1973' },
  { id: 'levtzion-hopkins-1981', kind: 'libro', editors: ['Nehemia Levtzion', 'J. F. P. Hopkins'], title: 'Corpus of Early Arabic Sources for West African History', publisher: 'Cambridge University Press', year: '1981', notes: 'Incluye traducciones de al-Umari, Ibn Battuta e Ibn Jaldún sobre Malí.' },
  { id: 'pikirayi-2001', kind: 'libro', authors: ['Innocent Pikirayi'], title: 'The Zimbabwe Culture: Origins and Decline of Southern Zambezian States', publisher: 'AltaMira Press', year: '2001' },
  { id: 'mandela-1994', kind: 'fuente-primaria', authors: ['Nelson Mandela'], title: 'Long Walk to Freedom', publisher: 'Little, Brown', year: '1994', notes: 'Autobiografía: fuente primaria con la perspectiva de su autor.' },
  // — Oceanía —
  { id: 'kirch-2000', kind: 'libro', authors: ['Patrick V. Kirch'], title: 'On the Road of the Winds: An Archaeological History of the Pacific Islands before European Contact', publisher: 'University of California Press', year: '2000' },
  { id: 'wilmshurst-2011', kind: 'articulo', authors: ['Janet M. Wilmshurst', 'Terry L. Hunt', 'Carl P. Lipo', 'Atholl J. Anderson'], title: 'High-precision radiocarbon dating shows recent and rapid initial human colonization of East Polynesia', journal: 'Proceedings of the National Academy of Sciences', volume: '108 (5)', pages: '1815–1820', year: '2011', doi: '10.1073/pnas.1015876108' },
  // — Mesoamérica y Andes —
  { id: 'martin-grube-2008', kind: 'libro', authors: ['Simon Martin', 'Nikolai Grube'], title: 'Chronicle of the Maya Kings and Queens', publisher: 'Thames & Hudson', year: '2008', notes: '2.ª edición. Basada en el desciframiento de inscripciones jeroglíficas.' },
  { id: 'smith-2012', kind: 'libro', authors: ['Michael E. Smith'], title: 'The Aztecs', publisher: 'Wiley-Blackwell', year: '2012', notes: '3.ª edición.' },
  { id: 'sahagun', kind: 'fuente-primaria', authors: ['Bernardino de Sahagún', 'colaboradores nahuas'], title: 'Historia general de las cosas de Nueva España (Códice Florentino)', year: 'c. 1575–1577', notes: 'Elaborada con informantes nahuas después de la conquista; recoge testimonios indígenas filtrados por el proyecto misionero.' },
  { id: 'cortes-cartas', kind: 'fuente-primaria', authors: ['Hernán Cortés'], title: 'Cartas de relación', year: '1519–1526', notes: 'Escritas para justificar sus acciones ante la Corona: perspectiva interesada.' },
  { id: 'restall-2003', kind: 'libro', authors: ['Matthew Restall'], title: 'Seven Myths of the Spanish Conquest', publisher: 'Oxford University Press', year: '2003' },
  { id: 'daltroy-2014', kind: 'libro', authors: ['Terence N. D’Altroy'], title: 'The Incas', publisher: 'Wiley-Blackwell', year: '2014', notes: '2.ª edición. Discute la cronología incaica tradicional y las dataciones por radiocarbono.' },
  { id: 'hemming-1970', kind: 'libro', authors: ['John Hemming'], title: 'The Conquest of the Incas', publisher: 'Macmillan', year: '1970' },
  { id: 'cieza', kind: 'fuente-primaria', authors: ['Pedro Cieza de León'], title: 'Crónica del Perú', year: '1553', notes: 'Cronista español; recoge información de informantes andinos.' },
  { id: 'guaman-poma', kind: 'fuente-primaria', authors: ['Felipe Guaman Poma de Ayala'], title: 'Nueva corónica y buen gobierno', year: 'c. 1615', notes: 'Autor andino; crítica del orden colonial con perspectiva propia.' },
  { id: 'bruhns-1994', kind: 'libro', authors: ['Karen Olsen Bruhns'], title: 'Ancient South America', publisher: 'Cambridge University Press', year: '1994' },
  { id: 'fernandez-armesto-1991', kind: 'libro', authors: ['Felipe Fernández-Armesto'], title: 'Columbus', publisher: 'Oxford University Press', year: '1991' },
  { id: 'colon-diario', kind: 'fuente-primaria', authors: ['Cristóbal Colón', 'Bartolomé de las Casas (resumen)'], title: 'Diario del primer viaje', year: '1492–1493', notes: 'Se conserva solo a través del resumen de Bartolomé de las Casas.' },
  // — Ecuador —
  { id: 'meggers-1965', kind: 'libro', authors: ['Betty J. Meggers', 'Clifford Evans', 'Emilio Estrada'], title: 'Early Formative Period of Coastal Ecuador: The Valdivia and Machalilla Phases', publisher: 'Smithsonian Institution (Smithsonian Contributions to Anthropology, vol. 1)', year: '1965', notes: 'Su hipótesis de un origen transpacífico de la cerámica Valdivia ha sido ampliamente rechazada.' },
  { id: 'zarrillo-2018', kind: 'articulo', authors: ['Sonia Zarrillo', 'et al.'], title: 'The use and domestication of Theobroma cacao during the mid-Holocene in the upper Amazon', journal: 'Nature Ecology & Evolution', volume: '2', pages: '1879–1888', year: '2018', doi: '10.1038/s41559-018-0697-x' },
  { id: 'salomon-1986', kind: 'libro', authors: ['Frank Salomon'], title: 'Native Lords of Quito in the Age of the Incas: The Political Economy of North Andean Chiefdoms', publisher: 'Cambridge University Press', year: '1986' },
  { id: 'caillavet-2000', kind: 'libro', authors: ['Chantal Caillavet'], title: 'Etnias del norte: etnohistoria e historia de Ecuador', publisher: 'Casa de Velázquez / IFEA / Abya-Yala', year: '2000' },
  { id: 'ayala-mora-nhe', kind: 'libro', editors: ['Enrique Ayala Mora'], title: 'Nueva Historia del Ecuador (15 volúmenes)', publisher: 'Corporación Editora Nacional / Grijalbo', year: '1983–1995' },
  { id: 'ayala-mora-2008', kind: 'libro', authors: ['Enrique Ayala Mora'], title: 'Resumen de Historia del Ecuador', publisher: 'Corporación Editora Nacional', year: '2008', notes: '3.ª edición actualizada.' },
  { id: 'becker-2008', kind: 'libro', authors: ['Marc Becker'], title: "Indians and Leftists in the Making of Ecuador's Modern Indigenous Movements", publisher: 'Duke University Press', year: '2008' },
  { id: 'murray-2008', kind: 'libro', authors: ['Pamela S. Murray'], title: 'For Glory and Bolívar: The Remarkable Life of Manuela Sáenz', publisher: 'University of Texas Press', year: '2008' },
  { id: 'constitucion-ec-2008', kind: 'fuente-primaria', authors: ['Asamblea Constituyente del Ecuador'], title: 'Constitución de la República del Ecuador', publisher: 'Registro Oficial n.º 449', year: '2008', notes: 'Los derechos de la naturaleza se recogen en los artículos 71 a 74.' },
  // — Edad moderna y contemporánea —
  { id: 'benedictow-2004', kind: 'libro', authors: ['Ole J. Benedictow'], title: 'The Black Death 1346–1353: The Complete History', publisher: 'Boydell Press', year: '2004', notes: 'Sus estimaciones de mortalidad están entre las más altas; otros autores proponen cifras menores.' },
  { id: 'eisenstein-1979', kind: 'libro', authors: ['Elizabeth L. Eisenstein'], title: 'The Printing Press as an Agent of Change', publisher: 'Cambridge University Press', year: '1979' },
  { id: 'lynch-1973', kind: 'libro', authors: ['John Lynch'], title: 'The Spanish American Revolutions, 1808–1826', publisher: 'W. W. Norton', year: '1973' },
  { id: 'lynch-2006', kind: 'libro', authors: ['John Lynch'], title: 'Simón Bolívar: A Life', publisher: 'Yale University Press', year: '2006' },
  { id: 'dubois-2004', kind: 'libro', authors: ['Laurent Dubois'], title: 'Avengers of the New World: The Story of the Haitian Revolution', publisher: 'Belknap Press of Harvard University Press', year: '2004' },
  { id: 'doyle-1989', kind: 'libro', authors: ['William Doyle'], title: 'The Oxford History of the French Revolution', publisher: 'Oxford University Press', year: '1989' },
  { id: 'wood-2002', kind: 'libro', authors: ['Gordon S. Wood'], title: 'The American Revolution: A History', publisher: 'Modern Library', year: '2002' },
  { id: 'allen-2009', kind: 'libro', authors: ['Robert C. Allen'], title: 'The British Industrial Revolution in Global Perspective', publisher: 'Cambridge University Press', year: '2009' },
  { id: 'clark-2012', kind: 'libro', authors: ['Christopher Clark'], title: 'The Sleepwalkers: How Europe Went to War in 1914', publisher: 'Allen Lane', year: '2012' },
  { id: 'fitzpatrick-1982', kind: 'libro', authors: ['Sheila Fitzpatrick'], title: 'The Russian Revolution', publisher: 'Oxford University Press', year: '1982' },
  { id: 'weinberg-1994', kind: 'libro', authors: ['Gerhard L. Weinberg'], title: 'A World at Arms: A Global History of World War II', publisher: 'Cambridge University Press', year: '1994' },
  { id: 'hobsbawm-1994', kind: 'libro', authors: ['Eric Hobsbawm'], title: 'The Age of Extremes: The Short Twentieth Century, 1914–1991', publisher: 'Michael Joseph', year: '1994' },
  { id: 'chaikin-1994', kind: 'libro', authors: ['Andrew Chaikin'], title: 'A Man on the Moon: The Voyages of the Apollo Astronauts', publisher: 'Viking', year: '1994' },
  { id: 'sarotte-2014', kind: 'libro', authors: ['Mary Elise Sarotte'], title: 'The Collapse: The Accidental Opening of the Berlin Wall', publisher: 'Basic Books', year: '2014' },
  // — Instituciones y datos —
  { id: 'unesco-whc', kind: 'institucion', authors: ['UNESCO, Centro del Patrimonio Mundial'], title: 'Lista del Patrimonio Mundial', url: 'https://whc.unesco.org/es/list/', notes: 'Fichas de sitios inscritos con descripción y justificación de valor universal.' },
  { id: 'natural-earth', kind: 'datos', authors: ['Natural Earth'], title: 'Natural Earth — Free vector and raster map data', url: 'https://www.naturalearthdata.com/', notes: 'Dominio público. Representa la geografía política ACTUAL, no fronteras históricas.' },
  { id: 'world-atlas', kind: 'datos', authors: ['Mike Bostock'], title: 'world-atlas: Natural Earth en formato TopoJSON', url: 'https://github.com/topojson/world-atlas', notes: 'Licencia ISC; datos de Natural Earth (dominio público).' },
];
