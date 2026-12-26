/** Histoires du jour en anglais et en espagnol : titre, puis [titre, texte] des pages suivantes. Mêmes faits, mêmes sources. */
export interface Texte { title: string; pages: [head: string, text: string][] }

export const TRADUITES: Record<string, { en: Texte; es: Texte }> = {
  'stayin-alive': {
    en: { title: 'The drummer on “Stayin’ Alive” never existed', pages: [
      ['No drummer', '1977. The Bee Gees are recording near Paris, at the Château d’Hérouville. Their drummer, Dennis Bryon, has had to go home to his family. They try a drum machine. No one is convinced.'],
      ['The loop', 'The team has an idea: take a short piece of drumming from “Night Fever”, already recorded, and tape it into a loop. It runs through the whole song. When Bryon returns, they keep it.'],
      ['Bernard Lupe', 'As a joke, the band credits one Bernard Lupe, a nod to drummer Bernard Purdie. The story goes that producers tried to hire him. He was in high demand, and very hard to find.'],
      ['103 beats', 'The song runs at around 103 beats per minute. CPR calls for 100 to 120. So the American Heart Association made it the soundtrack of a campaign. The title was already taken care of.'],
      ['Stayin’ Alive', 'In February 1978 it hits number one in the United States, for four weeks. Listen to the drums: it’s the same short piece, from start to finish.'],
    ] },
    es: { title: 'El batería de «Stayin’ Alive» nunca existió', pages: [
      ['Sin batería', '1977. Los Bee Gees graban cerca de París, en el castillo de Hérouville. Su batería, Dennis Bryon, ha tenido que volver con su familia. Prueban una caja de ritmos. No convence a nadie.'],
      ['El bucle', 'El equipo tiene una idea: tomar un trocito de batería de «Night Fever», ya grabada, y pegar la cinta en bucle. Gira durante toda la canción. Cuando Bryon vuelve, se queda.'],
      ['Bernard Lupe', 'En broma, el grupo acredita a un tal Bernard Lupe, un guiño al batería Bernard Purdie. Cuentan que algunos productores quisieron contratarlo. Estaba muy solicitado, y muy ausente.'],
      ['103 latidos', 'La canción va a unos 103 por minuto. Un masaje cardíaco pide entre 100 y 120. Así que la American Heart Association la convirtió en la banda sonora de una campaña. El título ya estaba puesto.'],
      ['Stayin’ Alive', 'En febrero de 1978 llega al número uno en Estados Unidos, durante cuatro semanas. Escucha la batería: es el mismo trocito, de principio a fin.'],
    ] },
  },
  'bohemian-rhapsody': {
    en: { title: 'Too long for radio, it gets played 14 times in two days', pages: [
      ['Three weeks', '1975. Queen spend three weeks on a single song. For the opera section, Freddie Mercury, Brian May and Roger Taylor sing it over and over, up to 180 layered takes. Three people, one whole choir.'],
      ['5 minutes 55', 'People around them worry: far too long, no radio will want it. They’re asked to cut it. Freddie Mercury refuses. It’s the whole song, or nothing.'],
      ['Cross my heart', 'The band gives a tape to DJ Kenny Everett, on condition that he doesn’t play it. He airs bits of it, then the whole song. Fourteen times in two days, they say. Listeners ask for it everywhere.'],
      ['Four hours', 'Queen don’t want to mime a song like this on television. So the band shoots a video, in four hours, for £4,500. It made music video history.'],
      ['Bohemian Rhapsody', 'Nine weeks at number one in the UK. Then five more after Freddie Mercury’s death, in 1991. Not bad for a song that’s too long.'],
    ] },
    es: { title: 'Demasiado larga para la radio, suena 14 veces en dos días', pages: [
      ['Tres semanas', '1975. Queen dedica tres semanas a una sola canción. Para la parte de ópera, Freddie Mercury, Brian May y Roger Taylor cantan una y otra vez, hasta 180 tomas superpuestas. Son tres y suenan como un coro.'],
      ['5 minutos 55', 'A su alrededor se preocupan: larguísima, ninguna radio la querrá. Les piden que la corten. Freddie Mercury se niega. Será la canción entera, o nada.'],
      ['Prometido', 'El grupo le deja una cinta al locutor Kenny Everett, con la condición de que no la ponga. Él emite trozos, y luego la canción entera. Catorce veces en dos días, cuentan. El público la pide en todas partes.'],
      ['Cuatro horas', 'Queen no quiere fingir que canta algo así en televisión. Así que el grupo rueda un videoclip, en cuatro horas, por 4500 libras. Marcó la historia del género.'],
      ['Bohemian Rhapsody', 'Nueve semanas en el número uno en el Reino Unido. Y cinco más tras la muerte de Freddie Mercury, en 1991. No está mal para una canción demasiado larga.'],
    ] },
  },
  'blue-monday': {
    en: { title: 'The best-selling 12-inch in history hides its name', pages: [
      ['The mistake', 'Gillian Gilbert, of New Order, prepares the synth melody. She writes it by hand on sheets taped end to end, the length of the studio. A small mistake slips in, and the melody drifts. The band keeps it.'],
      ['March 1983', 'The record comes out in a sleeve shaped like a giant floppy disk, with real cut-outs. No title, no band name. Designer Peter Saville hid them in a colour code.'],
      ['Too expensive?', 'The story goes that the sleeve cost more than it earned. The band’s drummer doubts it. One thing is certain: no official gold disc. The label wasn’t a member of the body that awards them.'],
      ['Blue Monday', 'It became the best-selling 12-inch single in history. Listen closely to the synth against the drums: the mistake is still there.'],
    ] },
    es: { title: 'El maxi más vendido de la historia esconde su nombre', pages: [
      ['El error', 'Gillian Gilbert, de New Order, prepara la melodía del sintetizador. La escribe a mano en hojas pegadas una tras otra, a lo largo del estudio. Se cuela un pequeño error y la melodía se desplaza. El grupo lo deja.'],
      ['Marzo de 1983', 'El disco sale en una funda con forma de disquete gigante, con troqueles de verdad. Sin título, sin nombre del grupo. El diseñador Peter Saville los escondió en un código de colores.'],
      ['¿Demasiado cara?', 'Cuentan que la funda costaba más de lo que daba. El batería del grupo lo duda. Una cosa es segura: no hay disco de oro oficial. El sello no era miembro del organismo que los entrega.'],
      ['Blue Monday', 'Se convirtió en el maxi más vendido de la historia. Escucha bien el sintetizador contra la batería: el error sigue ahí.'],
    ] },
  },
  'acid-house': {
    en: { title: 'The failed machine that invented acid house', pages: [
      ['1981', 'Roland launches the TB-303, a little box meant to replace a bass player. Its flaw: it doesn’t sound like a bass. Roland drops it in 1984 and it ends up in second-hand shops.'],
      ['Chicago, 1985', 'Spanky buys a used one. With DJ Pierre and Herb J, he tries to get a bass line out of it. None of them can program it. So they let it run and play with the knobs. The machine starts to scream.'],
      ['Four times', 'Ron Hardy plays their track at the Music Box. The floor clears. He plays it again that night. Then again. The fourth time, the room goes wild.'],
      ['Acid Tracks', 'The crowd secretly tapes it and nicknames it “Ron Hardy’s Acid Track”. The group keeps Acid Tracks. The record comes out in 1987. Acid house is born.'],
    ] },
    es: { title: 'La máquina fallida que inventó el acid house', pages: [
      ['1981', 'Roland lanza la TB-303, una cajita pensada para sustituir a un bajista. Su defecto: no suena como un bajo. Roland la retira en 1984 y acaba en las tiendas de segunda mano.'],
      ['Chicago, 1985', 'Spanky compra una usada. Con DJ Pierre y Herb J, intenta sacarle una línea de bajo. Nadie sabe programarla. Así que la dejan sonar y juegan con los botones. La máquina empieza a chillar.'],
      ['Cuatro veces', 'Ron Hardy pone su tema en el Music Box. La pista se vacía. Lo vuelve a poner esa misma noche. Y otra vez. A la cuarta, la sala enloquece.'],
      ['Acid Tracks', 'El público lo graba a escondidas y lo apoda «Ron Hardy’s Acid Track». El grupo se queda con Acid Tracks. El disco sale en 1987. Ha nacido el acid house.'],
    ] },
  },
  'rappers-delight': {
    en: { title: 'Rap’s first big hit starts in a pizzeria', pages: [
      ['1979', 'Englewood, New Jersey. Producer Sylvia Robinson wants to put out a rap record. In a pizzeria, she hears an employee rapping. His name is Big Bank Hank.'],
      ['Audition in a car', 'Master Gee auditions in Sylvia Robinson’s car. With Wonder Mike, that makes three. She turns them into a group: the Sugarhill Gang.'],
      ['Someone else’s rhymes', 'Hank borrows a good part of his lyrics from Grandmaster Caz. He even keeps his stage name, Casanova Fly. Caz isn’t credited on the record.'],
      ['Rapper’s Delight', 'The track is recorded in a single take, over the bass line of “Good Times” by Chic. In January 1980, it becomes the first rap song to enter the US top 40.'],
    ] },
    es: { title: 'El primer gran éxito del rap empieza en una pizzería', pages: [
      ['1979', 'Englewood, Nueva Jersey. La productora Sylvia Robinson quiere sacar un disco de rap. En una pizzería, oye rapear a un empleado. Se llama Big Bank Hank.'],
      ['Audición en coche', 'Master Gee hace su audición en el coche de Sylvia Robinson. Con Wonder Mike, ya son tres. Ella los convierte en grupo: Sugarhill Gang.'],
      ['Las rimas de otro', 'Hank toma prestada buena parte de su letra a Grandmaster Caz. Hasta conserva su nombre artístico, Casanova Fly. Caz no aparece en los créditos del disco.'],
      ['Rapper’s Delight', 'El tema se graba en una sola toma, sobre el bajo de «Good Times», de Chic. En enero de 1980 es el primer rap que entra en el top 40 de Estados Unidos.'],
    ] },
  },
  'sex-machine': {
    en: { title: 'James Brown loses his band and sends his jet to get another', pages: [
      ['1970', 'James Brown’s musicians fall out with him over their pay. They walk out. There’s still a show to play, and no one left to play it.'],
      ['45 minutes', 'A young band from Cincinnati is playing a club. The phone rings: James Brown’s jet will pick them up in 45 minutes. Bassist Bootsy Collins thinks it’s a joke.'],
      ['No rehearsal', 'In the hall, the crowd is getting restless: the show is running late. James Brown calls the songs, and the band plays them without rehearsing. They already knew them.'],
      ['Sex Machine', 'On April 25, 1970, in Nashville, the new band records one of its first tracks with James Brown. Two takes are enough.'],
    ] },
    es: { title: 'James Brown pierde a su grupo y manda su jet a buscar otro', pages: [
      ['1970', 'Los músicos de James Brown discuten con él por su paga. Se van. Queda un concierto por dar, y nadie para tocarlo.'],
      ['45 minutos', 'Un joven grupo de Cincinnati toca en un club. Suena el teléfono: el jet de James Brown pasa a recogerlos en 45 minutos. El bajista, Bootsy Collins, cree que es una broma.'],
      ['Sin ensayar', 'En la sala, el público se impacienta: el concierto lleva retraso. James Brown anuncia las canciones y el grupo las toca sin haber ensayado. Ya se las sabían.'],
      ['Sex Machine', 'El 25 de abril de 1970, en Nashville, el nuevo grupo graba uno de sus primeros temas con James Brown. Bastan dos tomas.'],
    ] },
  },
  'you-really-got-me': {
    en: { title: 'One amp, one razor blade, one number one', pages: [
      ['Too clean', 'Dave Davies, the Kinks’ guitarist, is still a teenager. He plays through a little green Elpico amp, and he’s had enough: every amp has the same, too-clean sound.'],
      ['The blade', 'He opens up the amp, takes a razor blade and slashes the speaker. He doesn’t even think it will work. Then he plays a chord. The sound is dirty, rough, huge.'],
      ['Second try', 'On the first recording, echo drowns the guitar. The record company won’t pay for another: the first two singles flopped. The band’s managers foot the bill.'],
      ['You Really Got Me', 'The record comes out in August 1964. It spends two weeks at the top of the UK charts. The little green amp has launched the Kinks.'],
    ] },
    es: { title: 'Un ampli, una cuchilla, un número uno', pages: [
      ['Demasiado limpio', 'Dave Davies, el guitarrista de los Kinks, aún es adolescente. Toca con un pequeño ampli verde de la marca Elpico, y está harto: todos los amplis tienen el mismo sonido, demasiado limpio.'],
      ['La cuchilla', 'Abre el ampli, coge una cuchilla de afeitar y raja el altavoz. Ni siquiera cree que vaya a funcionar. Luego toca un acorde. El sonido es sucio, áspero, enorme.'],
      ['Segundo intento', 'En la primera grabación, el eco ahoga la guitarra. La discográfica se niega a pagar otra: los dos primeros singles no han funcionado. Los mánagers del grupo pagan la factura.'],
      ['You Really Got Me', 'El disco sale en agosto de 1964. Pasa dos semanas en lo más alto de las listas británicas. El pequeño ampli verde ha lanzado a los Kinks.'],
    ] },
  },
  'koln-concert': {
    en: { title: 'A masterpiece played on the wrong piano', pages: [
      ['Age 18', 'Vera Brandes is already putting on jazz concerts in Cologne. On January 24, 1975, she brings pianist Keith Jarrett to the Opera House. More than 1,400 seats, all sold.'],
      ['The wrong piano', 'Jarrett asked for a Bösendorfer grand. On stage he finds a small rehearsal piano: thin highs, weak bass, broken pedals. Moving another one through the rain would damage it.'],
      ['11:30 p.m.', 'Exhausted, his back aching, Jarrett wants to cancel. Vera Brandes talks him round. He stays in the middle of the keyboard and loops left-hand patterns to make up for the bass.'],
      ['The Köln Concert', 'The concert is recorded. It has become the best-selling solo piano album in jazz history, with around 4 million copies.'],
    ] },
    es: { title: 'Una obra maestra tocada en el piano equivocado', pages: [
      ['18 años', 'Vera Brandes ya organiza conciertos de jazz en Colonia. El 24 de enero de 1975 lleva al pianista Keith Jarrett a la Ópera. Más de 1400 butacas, todas vendidas.'],
      ['El piano equivocado', 'Jarrett pidió un gran Bösendorfer. En el escenario encuentra un pequeño piano de ensayo: agudos pobres, graves débiles, pedales averiados. Transportar otro bajo la lluvia lo dañaría.'],
      ['23:30 h', 'Agotado y con dolor de espalda, Jarrett quiere cancelar. Vera Brandes lo convence. Se queda en el centro del teclado y repite motivos con la mano izquierda para suplir los graves.'],
      ['The Köln Concert', 'El concierto se graba. Se ha convertido en el disco de piano solo más vendido de la historia del jazz, con unos 4 millones de copias.'],
    ] },
  },
  'comme-d-habitude': {
    en: { title: '“My Way” was born beside a French swimming pool', pages: [
      ['1967', 'Jacques Revaux has written a ballad, “For Me”. Several singers turn it down, Claude François included. Then he reworks it at home, by his pool. It tells of a couple drifting apart.'],
      ['5 a.m.', 'Paul Anka hears the song in France and gets the rights. He says he sat down to work in New York around 1 a.m. By about 5, the English lyrics are ready: “My Way”.'],
      ['And Bowie?', 'Before him, a then-unknown singer had written his own English lyrics. Rejected. It was David Bowie. He would remember it for “Life on Mars?”.'],
      ['Comme d’habitude', 'Frank Sinatra records “My Way” on December 30, 1968, in one take. In the UK, it stays in the top 40 for 75 weeks. Here’s the original.'],
    ] },
    es: { title: '«My Way» nació junto a una piscina francesa', pages: [
      ['1967', 'Jacques Revaux ha compuesto una balada, «For Me». Varios cantantes la rechazan, Claude François también. Luego él la retoca en su casa, junto a la piscina. Habla de una pareja que se distancia.'],
      ['5 de la mañana', 'Paul Anka oye la canción en Francia y consigue los derechos. Cuenta que se puso a trabajar en Nueva York hacia la 1 de la madrugada. Sobre las 5, la letra en inglés está lista: «My Way».'],
      ['¿Y Bowie?', 'Antes que él, un cantante aún desconocido había escrito su propia letra en inglés. Rechazada. Era David Bowie. Se acordará de ella para «Life on Mars?».'],
      ['Comme d’habitude', 'Frank Sinatra graba «My Way» el 30 de diciembre de 1968, en una sola toma. En el Reino Unido pasa 75 semanas en el top 40. Aquí está la original.'],
    ] },
  },
  'move-your-body': {
    en: { title: 'He plays too slowly, and it becomes the house music anthem', pages: [
      ['Chicago, 1985', 'Marshall Jefferson works nights at the post office. The rest of the time, he makes music at home. One small problem: by his own admission, he’s not really a musician. He’ll have to cheat a little.'],
      ['40 an hour', 'He records his piano in slow motion, at around 40 beats per minute. A tortoise could keep up. Then he speeds the machine up to 122. Suddenly, it sounds like a pianist on fire.'],
      ['Not house?', 'He says DJ Ron Hardy played the track six times in a row. The label boss wasn’t impressed: this isn’t house. Stung, Jefferson added a subtitle: “The House Music Anthem”.'],
      ['Move Your Body', 'DJs start looking for pianists who can play like him. He could only do it in slow motion himself. Turn it up and wait for the piano to come in.'],
    ] },
    es: { title: 'Toca demasiado lento y se convierte en el himno del house', pages: [
      ['Chicago, 1985', 'Marshall Jefferson trabaja de noche en correos. El resto del tiempo hace música en casa. Un pequeño problema: según él mismo, no es realmente músico. Habrá que ingeniárselas.'],
      ['A 40 por hora', 'Graba su piano a cámara lenta, a unas 40 pulsaciones por minuto. Una tortuga lo seguiría sin problema. Luego acelera la máquina hasta 122. De golpe, parece un pianista en llamas.'],
      ['¿No es house?', 'Cuenta que el DJ Ron Hardy puso el tema seis veces seguidas. El jefe del sello, en cambio, tuerce el gesto: esto no es house. Picado, Jefferson añade un subtítulo: «el himno del house».'],
      ['Move Your Body', 'Los DJ empiezan a buscar pianistas capaces de tocar como él. Él mismo solo podía a cámara lenta. Sube el volumen y espera a que entre el piano.'],
    ] },
  },
  'chime-orbital': {
    en: { title: 'A hit made in a cupboard, just before going to the pub', pages: [
      ['Under the stairs', 'Late 1980s, in Kent, England. At the Hartnoll parents’ house, the cupboard under the stairs has been opened up to make an office. Paul fits his synths and drum machine in there. Studio ready.'],
      ['Quick, the pub', 'One day, before heading to the pub, Paul finishes a track and records it on his dad’s cassette deck. No big studio. One tape, and off he goes.'],
      ['March 1990', 'The track climbs the charts and the two brothers go on TV. They’re made to mime. So they leave the power plugs in plain sight on top of their keyboards. Nothing is plugged in.'],
      ['Chime', 'The cupboard tape launches the career of Orbital, one of the great names in British electronic music. Listen to those little ringing notes: the pub could wait.'],
    ] },
    es: { title: 'Un éxito hecho en un armario, justo antes de ir al pub', pages: [
      ['Bajo la escalera', 'Finales de los 80, en Kent, Inglaterra. En casa de los padres Hartnoll, el armario bajo la escalera se ha ampliado para hacer un despacho. Paul mete allí sus sintes y su caja de ritmos. Estudio listo.'],
      ['Rápido, al pub', 'Un día, antes de irse al pub, Paul termina un tema y lo graba en la pletina de casetes de su padre. Nada de gran estudio. Una cinta, y a la calle.'],
      ['Marzo de 1990', 'El tema sube en las listas y los dos hermanos salen en la tele. Les imponen el playback. Así que dejan los enchufes bien a la vista sobre los teclados. No hay nada conectado.'],
      ['Chime', 'La cinta del armario lanza la carrera de Orbital, uno de los grandes nombres de la electrónica inglesa. Escucha esas notitas que tintinean: el pub podía esperar.'],
    ] },
  },
  'sandstorm-darude': {
    en: { title: 'The hit named after what a synth had on its screen', pages: [
      ['Rude Boy', 'At a party in Finland, Ville Virtanen keeps playing the same track: “Rude Boy” by Leila K. His friends start calling him that. Repeated over and over, the name wears down and becomes Darude.'],
      ['A name, fast', '1999. He has a track, but no title. With his team, he fills a page with ideas. Nothing fits. Then their eyes land on the Roland synth, right there in front of them.'],
      ['Sand storm', 'Switch this machine on, and the first sound it offers is called “Sandstorm”. It’s the very one playing the chords in the track. Title found. Thanks, the power button works.'],
      ['Sandstorm', 'Years later, the internet turns it into a joke: whatever the song, ask for its title and someone replies “Darude, Sandstorm”. For once, it’s true.'],
    ] },
    es: { title: 'El éxito que debe su nombre a la pantalla de un sintetizador', pages: [
      ['Rude Boy', 'En Finlandia, en una fiesta, Ville Virtanen pone el mismo tema una y otra vez: «Rude Boy», de Leila K. Sus amigos lo apodan así. De tanto repetirlo, el nombre se gasta y se vuelve Darude.'],
      ['Un nombre, ya', '1999. Tiene un tema, pero no título. Con su equipo, llena una página de ideas. Nada encaja. Y entonces sus ojos caen en el sinte Roland, justo ahí delante.'],
      ['Sand storm', 'Al encender esa máquina, el primer sonido que aparece se llama «Sandstorm», tormenta de arena. Es justo el que toca los acordes del tema. Título encontrado. Gracias, el botón funciona.'],
      ['Sandstorm', 'Años después, internet lo convierte en broma: sea cual sea la canción, si preguntas el título te responden «Darude, Sandstorm». Por una vez, es verdad.'],
    ] },
  },
  'le-freak-chic': {
    en: { title: 'Turned away from a club, they go home and write a number one', pages: [
      ['December 31, 1977', 'New York. Grace Jones invites Nile Rodgers and Bernard Edwards, from the band Chic, to Studio 54, the hottest club in town. They turn up at the door. They’re not let in.'],
      ['Anger', 'They go home and pick up their instruments. Furious, they keep singing an insult aimed at the doorman. The problem is, the groove is excellent. The real problem is the insult.'],
      ['Two words', 'No way that’s getting on the radio. They swap the swear word for “freak out”. The insult becomes an invitation to dance. The doorman has just inspired a hit, and has no idea.'],
      ['Le Freak', 'Released in 1978, it goes to number one in the US and stays Warner’s best-selling single until Madonna’s “Vogue”. Listen, and think of the doorman.'],
    ] },
    es: { title: 'No los dejan entrar en la disco y vuelven a casa a escribir un número uno', pages: [
      ['31 de diciembre de 1977', 'Nueva York. Grace Jones invita a Nile Rodgers y Bernard Edwards, del grupo Chic, a Studio 54, la discoteca más solicitada de la ciudad. Se presentan en la puerta. No los dejan entrar.'],
      ['La rabia', 'Vuelven a casa y cogen sus instrumentos. Furiosos, cantan sin parar un insulto dedicado al portero. El problema es que el groove es excelente. El verdadero problema es el insulto.'],
      ['Dos palabras', 'Imposible poner eso en la radio. Cambian la palabrota por «freak out». El insulto se convierte en una invitación a bailar. El portero acaba de inspirar un éxito y no lo sabe.'],
      ['Le Freak', 'Publicado en 1978, llega al número uno en Estados Unidos y es el single más vendido de Warner hasta «Vogue», de Madonna. Escúchalo y piensa en el portero.'],
    ] },
  },
  'aint-no-sunshine': {
    en: { title: 'He makes airplane toilets and sings “I know” 26 times', pages: [
      ['At the factory', 'Early 1970s. Bill Withers is in his thirties and has a real job: he makes toilets for Boeing 747s. Music is on the side. He writes a song anyway.'],
      ['The gap', 'In the studio, a verse is missing. Until he writes it, he sings “I know”, over and over. Twenty-six times. It’s filler. He fully intends to come up with something better.'],
      ['Don’t touch it', 'Booker T. Jones, the producer, stops him: leave it like that. Withers isn’t convinced, but he gives in. The draft stays on the record. It’s the part everyone waits for.'],
      ['Ain’t No Sunshine', 'The single goes gold. To celebrate, his record company gives him a golden toilet seat. Listen, and count the “I knows”: there really are 26.'],
    ] },
    es: { title: 'Fabrica váteres de avión y repite 26 veces «I know»', pages: [
      ['En la fábrica', 'Principios de los 70. Bill Withers tiene treinta y pocos y un trabajo de verdad: fabrica váteres para los Boeing 747. La música va aparte. Aun así, escribe una canción.'],
      ['El hueco', 'En el estudio falta una estrofa. Mientras la escribe, canta «I know», una y otra vez. Veintiséis veces. Es relleno. Piensa encontrar algo mejor más tarde.'],
      ['No toques nada', 'Booker T. Jones, el productor, lo frena: déjalo así. Withers no está convencido, pero cede. El borrador se queda en el disco. Es la parte que todo el mundo espera.'],
      ['Ain’t No Sunshine', 'El single es disco de oro. Para celebrarlo, su discográfica le regala un asiento de váter dorado. Escucha y cuenta los «I know»: hay exactamente 26.'],
    ] },
  },
  'umbrella-rihanna': {
    en: { title: 'She sings about an umbrella, and the rain won’t stop', pages: [
      ['Atlanta, 2007', 'In January, producer Tricky Stewart is looping a little drum beat in the studio. The-Dream hears it, steps up to the mic, and one word comes out almost at once: “umbrella”. A demo follows.'],
      ['No thanks', 'They have Britney Spears in mind. Turned down: her album already has what it needs. Mary J. Blige passes too. The umbrella still needs someone to hold it. That will be Rihanna.'],
      ['Ten weeks', 'In the UK, the song stays at number one for ten weeks in a row. At the same time, the country is drenched, with a record-breaking June. The press talks of an umbrella curse.'],
      ['Umbrella', 'The song wins a Grammy and establishes Rihanna for good. The weather had nothing to do with it, of course. Wear a raincoat to listen anyway, just in case.'],
    ] },
    es: { title: 'Canta sobre un paraguas y la lluvia ya no para', pages: [
      ['Atlanta, 2007', 'En enero, el productor Tricky Stewart hace girar un pequeño bucle de batería en el estudio. The-Dream lo oye, se acerca al micro y casi al instante sale una palabra: «umbrella». Luego, la maqueta.'],
      ['No, gracias', 'Piensan en Britney Spears. Rechazada: su álbum ya tiene lo que necesita. Mary J. Blige también pasa. El paraguas sigue buscando a alguien que lo sujete. Será Rihanna.'],
      ['Diez semanas', 'En el Reino Unido, el tema es número uno diez semanas seguidas. Al mismo tiempo, al país le cae un diluvio, con un junio de récord. La prensa habla de la maldición del paraguas.'],
      ['Umbrella', 'La canción gana un Grammy y consagra a Rihanna. El tiempo no tuvo nada que ver, claro. Escúchala igualmente con impermeable, por si acaso.'],
    ] },
  },
  'take-five': {
    en: { title: 'He’d have traded this hit for an electric razor', pages: [
      ['Five beats', '1959. Joe Morello, Dave Brubeck’s drummer, is bored of counting to four. He wants to play in five, with a drum solo. Saxophonist Paul Desmond takes it on and writes the melody.'],
      ['The razor', 'Desmond isn’t too sure about it. He jokes that he’d have given up all his rights for a used electric razor. The label has doubts too: nobody can dance to this.'],
      ['The surprise', 'In 1961, the track really takes off. It becomes the best-selling jazz single in history. When he dies in 1977, Desmond leaves his rights to the American Red Cross. Millions of dollars.'],
      ['Take Five', 'Luckily, nobody had a razor to trade. Listen, and try tapping your foot: one, two, three, four, five. If you get lost, that’s normal.'],
    ] },
    es: { title: 'Habría cambiado este éxito por una maquinilla eléctrica', pages: [
      ['Cinco tiempos', '1959. Joe Morello, batería de Dave Brubeck, se aburre de contar hasta cuatro. Quiere tocar en cinco, con un solo de batería. El saxofonista Paul Desmond se pone a ello y escribe la melodía.'],
      ['La maquinilla', 'Desmond no se lo cree mucho. Bromea: habría cedido todos sus derechos por una maquinilla eléctrica de segunda mano. En el sello también dudan: nadie puede bailar esto.'],
      ['La sorpresa', 'En 1961, el tema despega de verdad. Se convierte en el single de jazz más vendido de la historia. Al morir, en 1977, Desmond deja sus derechos a la Cruz Roja estadounidense. Millones de dólares.'],
      ['Take Five', 'Por suerte, nadie tenía una maquinilla para cambiar. Escucha e intenta seguir con el pie: uno, dos, tres, cuatro, cinco. Si te pierdes, es normal.'],
    ] },
  },
  'superstition': {
    en: { title: 'The riff given to a friend, then taken back by the label', pages: [
      ['The break', 'New York, 1972. Guitarist Jeff Beck is playing on Stevie Wonder’s new album. In return, Stevie owes him a song. During a break, Beck sits down at the drums and has some fun.'],
      ['Keep going!', 'Beck says Stevie walked in, heard the beat and told him not to stop. He rushed to the clavinet, a keyboard that snaps like a guitar, and found the riff. There’s the gift.'],
      ['Too good', 'At Motown, they listen, and refuse to let go of a hit like that. The single comes out in the fall, sung by Stevie, before Beck can release his. The gift left with its wrapping paper.'],
      ['Superstition', '“Superstition” climbs to number one in the US. Beck records his version anyway, but too late. Listen to the riff, and imagine having given it away.'],
    ] },
    es: { title: 'El riff regalado a un amigo y recuperado por la discográfica', pages: [
      ['La pausa', 'Nueva York, 1972. El guitarrista Jeff Beck participa en el nuevo álbum de Stevie Wonder. A cambio, Stevie le debe una canción. En una pausa, Beck se sienta a la batería y se divierte.'],
      ['¡Sigue!', 'Beck cuenta que Stevie entra, oye el ritmo y le dice que ni se le ocurra parar. Corre al clavinet, un teclado que suena seco como una guitarra, y encuentra el riff. Ahí está el regalo.'],
      ['Muy bueno', 'En Motown lo escuchan y se niegan a soltar un éxito así. El single sale en otoño, cantado por Stevie, antes de que Beck pueda publicar el suyo. El regalo se fue con el papel y todo.'],
      ['Superstition', '«Superstition» llega al número uno en Estados Unidos. Beck graba igualmente su versión, pero demasiado tarde. Escucha el riff e imagina haberlo regalado.'],
    ] },
  },
  'la-mer-trenet': {
    en: { title: '“La Mer”, born on a train and turned down by a singer', pages: [
      ['1943, on a train', 'Charles Trenet is riding along the Mediterranean. Through the window, the Thau lagoon glitters. A melody comes, and he scribbles it on paper. His pianist, Léo Chauliac, helps him write it out.'],
      ['No, thanks', 'The song is offered to singer Suzy Solidor. She flatly refuses. Songs about the sea, she reportedly said, people bring her those every day. Trenet puts his away.'],
      ['The return', 'In late 1945, another singer, Roland Gerbeau, is the first to record it. Trenet finally does so in March 1946. Three years after the train, his little melody sets sail. This time, it floats.'],
      ['La Mer', 'In English, it’s a love song, “Beyond the Sea”, a hit for Bobby Darin. Robbie Williams sings it at the end of “Finding Nemo”. Listen to the original, window seat.'],
    ] },
    es: { title: '«La Mer», nacida en un tren y rechazada por una cantante', pages: [
      ['1943, en tren', 'Charles Trenet bordea el Mediterráneo en tren. Por la ventana, la laguna de Thau brilla. Llega una melodía y la garabatea en un papel. Su pianista, Léo Chauliac, le ayuda a pasarla a limpio.'],
      ['No, gracias', 'La canción se ofrece a la cantante Suzy Solidor. Se niega en redondo. Canciones sobre el mar, habría dicho, le traen todos los días. Trenet guarda la suya.'],
      ['La vuelta', 'A finales de 1945, otro cantante, Roland Gerbeau, es el primero en grabarla. Trenet se decide por fin en marzo de 1946. Tres años después del tren, su melodía zarpa. Esta vez, flota.'],
      ['La Mer', 'En inglés es una canción de amor, «Beyond the Sea», éxito de Bobby Darin. Robbie Williams la canta al final de «Buscando a Nemo». Escucha la original, lado ventanilla.'],
    ] },
  },
  'demain-cest-loin': {
    en: { title: 'Nine minutes, no chorus: IAM’s slightly crazy bet', pages: [
      ['A solo song', 'At first, the track isn’t meant for IAM. Shurik’n is keeping it for his own album. But Akhenaton has written a text that fits his perfectly. The two sheets end up on the same table.'],
      ['Too long', 'No chorus. No break. Two voices, nine minutes. Record labels want neatly sized songs? Kheops, the group’s DJ, says they made it long on purpose, just to annoy them.'],
      ['At the end', 'Where do you put a track like that? Right at the end. It closes “L’École du micro d’argent”, released in 1997. After it, nothing. Who would want to come next anyway?'],
      ['Demain c’est loin', 'The website Abcdr du son ranked it number one of its hundred French rap classics. Find nine minutes, put on headphones, and let it run to the end.'],
    ] },
    es: { title: 'Nueve minutos, cero estribillos: la apuesta algo loca de IAM', pages: [
      ['Una canción en solitario', 'Al principio, el tema no es para IAM. Shurik’n lo guarda para su propio álbum. Pero Akhenaton ha escrito un texto que encaja perfectamente con el suyo. Las dos hojas acaban en la misma mesa.'],
      ['Muy largo', 'Sin estribillo. Sin pausa. Dos voces, nueve minutos. ¿Las discográficas quieren temas a medida? Kheops, el DJ del grupo, cuenta que lo hicieron largo a propósito, para fastidiarlas.'],
      ['Al final', '¿Dónde se pone un tema así? Al final del todo. Cierra «L’École du micro d’argent», de 1997. Después, nada más. De todas formas, ¿quién querría sonar justo detrás?'],
      ['Demain c’est loin', 'La web Abcdr du son lo eligió número uno de sus cien clásicos del rap francés. Busca nueve minutos, ponte unos cascos y déjalo llegar al final.'],
    ] },
  },
  'sleng-teng': {
    en: { title: 'A little Casio keyboard tips reggae into the digital age', pages: [
      ['Tokyo, 1980', 'Hiroko Okuda finishes her music degree and joins Casio. First assignment: create the automatic rhythms for a small consumer keyboard. She loves reggae. She programs a “rock” beat.'],
      ['Kingston', 'A few years later, in Jamaica, Noel Davey and singer Wayne Smith explore that keyboard. They stumble on the famous rhythm. A round, stubborn bass line, ready to go. All that’s left is to sing.'],
      ['Slowed down', 'They take it to producer King Jammy. He slows the machine down, adds piano and claps. No bass player, no drummer: the whole band fits in a plastic toy.'],
      ['Under Mi Sleng Teng', 'The rhythm is reused hundreds of times. Okuda only finds out in 1986, reading a magazine. Listen to the bass: that’s her “rock” button.'],
    ] },
    es: { title: 'Un pequeño teclado Casio mete al reggae en la era digital', pages: [
      ['Tokio, 1980', 'Hiroko Okuda termina sus estudios de música y entra en Casio. Primera misión: crear los ritmos automáticos de un pequeño teclado para todos los públicos. Adora el reggae. Programa un ritmo «rock».'],
      ['Kingston', 'Unos años después, en Jamaica, Noel Davey y el cantante Wayne Smith exploran ese teclado. Dan con el famoso ritmo. Un bajo redondo, terco, ya listo. Solo falta cantar.'],
      ['Más lento', 'Se lo llevan al productor King Jammy. Él ralentiza la máquina, añade piano y palmas. Sin bajista, sin batería: el grupo entero cabe en un juguete de plástico.'],
      ['Under Mi Sleng Teng', 'El ritmo se reutiliza cientos de veces. Okuda no se entera hasta 1986, leyendo una revista. Escucha el bajo: es su botón «rock».'],
    ] },
  },
  'boom-boom-hooker': {
    en: { title: 'Always late, he turns it into one of his greatest blues', pages: [
      ['Apex Bar, Detroit', 'John Lee Hooker plays this bar regularly. The band is ready, the drinks are served, just one person is missing. Him. He says he was never on time. Never.'],
      ['The barmaid', 'Behind the bar, a certain Willa sees him turn up night after night. She always teases him the same way: “boom boom”, late again. One day, he hears it differently. It sounds like a song.'],
      ['Chicago, 1961', 'He makes a blues out of it and records it properly. The greeting becomes the hook, as sharp as two knocks on a door. The latecomer has his hit, and the barmaid has the title.'],
      ['Boom Boom', 'The track comes out in 1962, and the Animals cover it two years later. As excuses for being late go, it’s hard to beat. Listen, you’ve got time.'],
    ] },
    es: { title: 'Siempre llega tarde y saca de ello uno de sus mejores blues', pages: [
      ['Apex Bar, Detroit', 'John Lee Hooker toca a menudo en este bar. La banda está lista, las copas servidas, solo falta alguien. Él. Cuenta que nunca llegaba a la hora. Nunca.'],
      ['La camarera', 'Detrás de la barra, una tal Willa lo ve aparecer noche tras noche. Siempre le toma el pelo igual: «boom boom», otra vez tarde. Un día, lo oye de otra manera. Suena a canción.'],
      ['Chicago, 1961', 'Hace con ello un blues y lo graba en serio. El saludo se convierte en estribillo, seco como dos golpes en una puerta. El tardón ya tiene su éxito, y la camarera, el título.'],
      ['Boom Boom', 'El tema sale en 1962 y los Animals lo versionan dos años después. Como excusa para llegar tarde, difícil hacerlo mejor. Escucha, tienes tiempo.'],
    ] },
  },
  'blitzkrieg-bop': {
    en: { title: 'Punk’s battle cry was born with a bag of groceries', pages: [
      ['Jealous', 'Mid-1970s. One hit is everywhere: “Saturday Night” by the Bay City Rollers, a teen band. The title is chanted in chorus. The Ramones, in their black jackets, want exactly the same thing.'],
      ['Groceries', 'Tommy, the drummer, says he was walking home from the grocery store, bag in his arms. On the way, a slogan came to him: “Hey! Ho! Let’s go!” The milk is still cold.'],
      ['Wrong title', 'At first, the song is called “Animal Hop”. Dee Dee, the bass player, prefers “Blitzkrieg Bop”. It’s harsher, and you can still dance to it. It comes out in 1976. Radio looks the other way.'],
      ['Blitzkrieg Bop', 'Not a big hit at the time, and yet whole stadiums shout its chant, even at baseball games. Go on, shout it with them. Put the bag down first.'],
    ] },
    es: { title: 'El grito de guerra del punk nació con una bolsa de la compra', pages: [
      ['Envidia', 'Mediados de los 70. Un éxito suena por todas partes: «Saturday Night», de los Bay City Rollers, un grupo para adolescentes. El título se corea. Los Ramones, con sus chupas negras, quieren exactamente lo mismo.'],
      ['La compra', 'Tommy, el batería, cuenta que volvía a pie de la tienda con una bolsa en los brazos. Por el camino se le ocurre un lema: «Hey! Ho! Let’s go!» La leche aún está fría.'],
      ['Mal título', 'Al principio, la canción se llama «Animal Hop». El bajista, Dee Dee, prefiere «Blitzkrieg Bop». Es más bruto, y todavía se baila. Sale en 1976. Las radios miran para otro lado.'],
      ['Blitzkrieg Bop', 'No fue un gran éxito al salir, y sin embargo estadios enteros corean su grito, hasta en los partidos de béisbol. Venga, grítalo con ellos. Primero deja la bolsa.'],
    ] },
  },
  'iommi-metal': {
    en: { title: 'Two plastic fingertips and a heavier sound', pages: [
      ['Last day', 'Tony Iommi, 17, is leaving the factory to go on tour with his guitar. At lunch, he’s not sure about going back. His mother insists: you finish your day. That afternoon, a machine takes off two of his fingertips.'],
      ['The record', 'He thinks the guitar is over. His foreman brings him a Django Reinhardt record and explains: this guitarist plays with two good fingers. Iommi listens. Right. No excuses.'],
      ['Homemade', 'He melts a dish soap bottle, molds himself fingertips, then covers them with leather. Later, he loosens his strings. It’s easier on the hand. And the sound becomes huge.'],
      ['Children of the Grave', 'In 1971, Black Sabbath records this track with a guitar tuned much lower than usual. Generations of bands will do the same. Turn up the bass.'],
    ] },
    es: { title: 'Dos puntas de dedo de plástico y un sonido más pesado', pages: [
      ['Último día', 'Tony Iommi, de 17 años, deja la fábrica para irse de gira con su guitarra. A mediodía duda si volver. Su madre insiste: la jornada se termina. Por la tarde, una máquina le corta la punta de dos dedos.'],
      ['El disco', 'Cree que la guitarra se acabó. Su encargado le trae un disco de Django Reinhardt y le explica: este guitarrista toca con dos dedos sanos. Iommi escucha. Vale. No hay excusa.'],
      ['Bricolaje', 'Derrite una botella de lavavajillas, se moldea unas puntas de dedo y las cubre de cuero. Más tarde, afloja las cuerdas. Es más suave para la mano. Y el sonido se vuelve enorme.'],
      ['Children of the Grave', 'En 1971, Black Sabbath graba este tema con una guitarra afinada mucho más grave de lo normal. Generaciones de grupos harán lo mismo. Sube los graves.'],
    ] },
  },
  'teen-spirit': {
    en: { title: 'A generation’s anthem is named after a deodorant', pages: [
      ['On the wall', 'Kathleen Hanna, singer of the punk band Bikini Kill, writes a line on her friend Kurt Cobain’s wall: he smells like “Teen Spirit”. He doesn’t know what it means yet.'],
      ['Such poetry', 'Cobain loves it. Teenage spirit, rebellion, it’s all there. He takes it as a compliment and wants to put the line in a song. He asks Hanna’s permission, and she wonders what on earth he’ll do with it.'],
      ['Personal care aisle', 'What he doesn’t know is that Teen Spirit is a brand. Of deodorant. For teenage girls. Hanna and a friend had spotted the name in a store and found it hilarious. That was the joke.'],
      ['Smells Like Teen Spirit', 'The song comes out in 1991 and launches Nirvana worldwide. The deodorant never asked for this. Listen to that riff: it doesn’t exactly smell of roses anymore.'],
    ] },
    es: { title: 'El himno de una generación lleva el nombre de un desodorante', pages: [
      ['En la pared', 'Kathleen Hanna, cantante del grupo punk Bikini Kill, escribe una frase en la pared de su amigo Kurt Cobain: huele a «Teen Spirit». Él todavía no sabe qué significa.'],
      ['Qué poesía', 'A Cobain le encanta. El espíritu adolescente, la rebeldía, está todo. Lo ve como un cumplido y quiere meter la frase en una canción. Pide permiso a Hanna, que se pregunta qué demonios hará con eso.'],
      ['Pasillo de higiene', 'Lo que no sabe es que Teen Spirit es una marca. De desodorante. Para chicas adolescentes. Hanna y una amiga habían visto el nombre en una tienda y les pareció graciosísimo. Esa era la broma.'],
      ['Smells Like Teen Spirit', 'El tema sale en 1991 y lanza a Nirvana en todo el mundo. El desodorante no pedía tanto. Escucha ese riff: ya no huele precisamente a rosas.'],
    ] },
  },
  'take-on-me': {
    en: { title: 'A flop saved by 3,000 pencil drawings', pages: [
      ['1984, the flop', 'Three Norwegians, a-ha, release a song they’re sure about. At home, it does well. Elsewhere, the single sinks. Many would put their synths away. They start again and re-record it.'],
      ['An idea', 'At Warner, some still believe in it. They order a new video, half filmed, half drawn. Two animators, Michael Patterson and Candace Reckinger, sharpen their pencils. A lot of pencils.'],
      ['Frame by frame', 'They redraw the actors by hand, one frame after another. Around three thousand drawings, weeks of work, for a few minutes of video. A pencil hand reaches out of the page, and everyone watches.'],
      ['Take On Me', 'In October 1985, the song hits number one in the US. The video has since passed a billion views. Listen, and try the high note. Alone at home, preferably.'],
    ] },
    es: { title: 'Un fracaso salvado por 3.000 dibujos a lápiz', pages: [
      ['1984, el fiasco', 'Tres noruegos, a-ha, sacan una canción en la que creen. En su país funciona. Fuera, el single se hunde. Muchos guardarían el sinte. Ellos vuelven a empezar y la regraban.'],
      ['Una idea', 'En Warner aún creen en ella. Encargan un nuevo videoclip, mitad filmado, mitad dibujado. Dos animadores, Michael Patterson y Candace Reckinger, afilan sus lápices. Muchos lápices.'],
      ['Imagen a imagen', 'Redibujan a los actores a mano, una imagen tras otra. Unos tres mil dibujos, semanas de trabajo, para unos minutos de vídeo. Una mano a lápiz sale de la página, y todo el mundo mira.'],
      ['Take On Me', 'En octubre de 1985, la canción llega al número uno en Estados Unidos. El vídeo ya supera los mil millones de visitas. Escucha e intenta la nota aguda. A solas en casa, mejor.'],
    ] },
  },
  'bolero-ravel': {
    en: { title: 'The masterpiece whose composer said: there’s no music in it', pages: [
      ['Paris, 1928', 'Dancer Ida Rubinstein commissions a ballet from Maurice Ravel. He tries an experiment: two sibling melodies, one rhythm, and repeat. No development. Just turn up the sound for a quarter of an hour.'],
      ['169 times', 'On the snare drum, the same little rhythm comes back 169 times. The player starts almost silently and must neither speed up nor falter. At the back of the orchestra, someone is counting very hard.'],
      ['Madman!', 'Legend has it that at the premiere, a lady shouted that Ravel was mad. He supposedly replied that she, at least, had understood. To composer Honegger, he said he’d written only one masterpiece, sadly with no music in it.'],
      ['Boléro', 'This music without music has become one of the most famous pieces in the repertoire. Start with the volume fairly low. Trust me: it’ll go up all by itself.'],
    ] },
    es: { title: 'La obra maestra de la que su autor decía: no tiene música', pages: [
      ['París, 1928', 'La bailarina Ida Rubinstein encarga un ballet a Maurice Ravel. Él prueba un experimento: dos melodías primas, un ritmo, y a repetir. Sin desarrollar. Solo se sube el volumen durante un cuarto de hora.'],
      ['169 veces', 'En la caja, el mismo pequeño ritmo vuelve 169 veces. El músico empieza casi en silencio y no puede acelerar ni flaquear. Al fondo de la orquesta, alguien cuenta muy fuerte en su cabeza.'],
      ['¡Está loco!', 'Cuenta la leyenda que, en el estreno, una señora gritó que Ravel estaba loco. Él habría respondido que ella, al menos, lo había entendido. Al compositor Honegger le dijo que solo había escrito una obra maestra, por desgracia sin música.'],
      ['Bolero', 'Esta música sin música es hoy una de las más famosas del repertorio. Empieza con el volumen bajito. Confía en mí: subirá solo.'],
    ] },
  },
  'chega-de-saudade': {
    en: { title: 'Bossa nova was invented in a bathroom', pages: [
      ['Diamantina', 'Mid-1950s, in Brazil. João Gilberto moves in with his sister in Diamantina, far from Rio. He has his guitar and plenty of time. And he quickly spots the best room in the house.'],
      ['Door closed', 'It’s the bathroom. The tiles send every sound back. He shuts himself in to play and sing very softly, almost whispering. He’s looking for a rhythm. If you want a shower, come back later.'],
      ['Rio, 1958', 'He finally records what he’s found. In São Paulo, says writer Ruy Castro, a sales manager finds this wisp of a voice so odd that he breaks the record. A singer with a cold, they say.'],
      ['Chega de Saudade', 'That murmur launches bossa nova, and the whole planet turns it down a notch. Listen to the voice, so close, so effortless. You can almost hear the tiles.'],
    ] },
    es: { title: 'La bossa nova se inventó en un cuarto de baño', pages: [
      ['Diamantina', 'Mediados de los 50, en Brasil. João Gilberto se instala en casa de su hermana, en Diamantina, lejos de Río. Tiene su guitarra y tiempo. Y pronto descubre la mejor habitación de la casa.'],
      ['Puerta cerrada', 'Es el cuarto de baño. Los azulejos devuelven cada sonido. Se encierra allí a tocar y cantar bajito, casi en un susurro. Busca un ritmo. Para ducharse, vuelva más tarde.'],
      ['Río, 1958', 'Por fin graba su hallazgo. En São Paulo, cuenta el escritor Ruy Castro, a un jefe de ventas ese hilo de voz le parece tan raro que rompe el disco. Un cantante resfriado, dicen.'],
      ['Chega de Saudade', 'Ese murmullo lanza la bossa nova, y el planeta entero baja el tono. Escucha la voz, tan cerca, sin esfuerzo. Casi se oyen los azulejos.'],
    ] },
  },
  'voodoo-ray': {
    en: { title: 'The sampler is full, so the title loses a piece', pages: [
      ['Manchester, 1988', 'Gerald Simpson, alias A Guy Called Gerald, is putting a track together. He needs a voice. He finds it in the least expected place: a comedy record by Peter Cook and Dudley Moore.'],
      ['No more room', 'He wants two words from the sketch: “voodoo rage”. But his sampler has a tiny memory. The machine records, keeps recording, then cuts off. The end of the word is left outside.'],
      ['A piece missing', 'What comes out of the speakers is “voodoo ray”. It no longer means much, but it’s far more beautiful. He keeps it all: the accident, the voice, even the title. Goodbye rage.'],
      ['Voodoo Ray', 'It has become a classic of British acid house. A few more seconds of memory, and it would have had another name. Listen to the voice: that’s the clipped word.'],
    ] },
    es: { title: 'El sampler está lleno, y el título pierde un trozo', pages: [
      ['Mánchester, 1988', 'Gerald Simpson, alias A Guy Called Gerald, monta un tema. Necesita una voz. La busca donde menos se espera: en un disco de sketches de los cómicos Peter Cook y Dudley Moore.'],
      ['Sin espacio', 'Quiere dos palabras del sketch: «voodoo rage», la rabia vudú. Pero su sampler tiene una memoria minúscula. La máquina graba, graba, y corta. El final de la palabra se queda fuera.'],
      ['Un trozo menos', 'En los altavoces queda «voodoo ray». Ya no significa gran cosa, pero es mucho más bonito. Se lo queda todo: el accidente, la voz y hasta el título. Adiós a la rabia.'],
      ['Voodoo Ray', 'Hoy es un clásico del acid house inglés. Unos segundos más de memoria y se habría llamado de otra forma. Escucha la voz: la palabra cortada está ahí.'],
    ] },
  },
  'walk-this-way': {
    en: { title: 'They hate the song, and it makes their career explode', pages: [
      ['At the movies', '1975. The rockers of Aerosmith need lyrics. Movie break: they go see Mel Brooks’s “Young Frankenstein”. One of the hunchback’s lines cracks them up. They’ve got their title.'],
      ['A few seconds', 'Ten years later, in New York, DJs love the start of the record: just the drums. Run-DMC have been rapping over it for ages, without hearing the rest. Wait, there’s a singer?'],
      ['Gibberish', 'Producer Rick Rubin wants them to cover the whole song. They listen to the lyrics and find them ridiculous: hillbilly gibberish, says Run. They fear for their careers. They give in.'],
      ['Walk This Way', 'In 1986, the cover climbs to number four in the US, revives Aerosmith and takes rap to the mainstream. Listen to the start: that was their favorite bit.'],
    ] },
    es: { title: 'Odian la canción, y dispara su carrera', pages: [
      ['En el cine', '1975. Los rockeros de Aerosmith buscan una letra. Pausa de cine: van a ver «El jovencito Frankenstein», de Mel Brooks. Una frase del jorobado les hace mucha gracia. Ya tienen título.'],
      ['Unos segundos', 'Diez años después, en Nueva York, a los DJ les encanta el principio del disco: solo la batería. Run-DMC rapea encima desde hace tiempo, sin haber oído el resto. ¿Así que hay un cantante?'],
      ['Un galimatías', 'El productor Rick Rubin quiere que versionen la canción entera. Escuchan la letra y les parece ridícula: un galimatías de paletos, dice Run. Temen por su carrera. Al final ceden.'],
      ['Walk This Way', 'En 1986, la versión llega al número cuatro en Estados Unidos, relanza a Aerosmith y lleva el rap al gran público. Escucha el principio: ese era su trozo favorito.'],
    ] },
  },
  'smoke-on-the-water': {
    en: { title: 'A casino burns, and a riff goes down in history', pages: [
      ['December 4, 1971', 'Montreux, Switzerland. Deep Purple are about to record their album in the casino. Just before that, Frank Zappa plays a concert there. In the crowd, someone fires a flare at the ceiling.'],
      ['The lake', 'The audience gets out, the casino burns to the ground. Deep Purple watch the smoke spread over Lake Geneva. A few days later, bassist Roger Glover wakes up with a phrase in his head. It’s the title.'],
      ['In the corridor', 'The band records the famous riff in a nearby theater. Too loud: the police stop them. They finish the album at the end of a corridor in a big empty hotel. The riff? Just one of many, they think.'],
      ['Smoke on the Water', 'It ends up on the album “Machine Head” in 1972, and every beginner guitarist has butchered that riff since. Listen to the original: the lyrics tell the story of the fire.'],
    ] },
    es: { title: 'Un casino arde y un riff entra en la historia', pages: [
      ['4 de diciembre de 1971', 'Montreux, Suiza. Deep Purple va a grabar su álbum en el casino. Justo antes, Frank Zappa da allí un concierto. En la sala, alguien dispara una bengala hacia el techo.'],
      ['El lago', 'El público sale, el casino arde por completo. Deep Purple ve cómo el humo se extiende sobre el lago Lemán. Días después, el bajista Roger Glover se despierta con una frase en la cabeza. Es el título.'],
      ['En el pasillo', 'El grupo graba el famoso riff en un teatro cercano. Demasiado ruido: la policía los para. Terminan el álbum al fondo de un pasillo, en un gran hotel vacío. ¿El riff? Uno más, piensan.'],
      ['Smoke on the Water', 'Acaba en el álbum «Machine Head», en 1972, y todos los principiantes de guitarra destrozan ese riff desde entonces. Escucha el original: la letra cuenta el incendio.'],
    ] },
  },
  'pedro-navaja': {
    en: { title: 'Too long for radio, it becomes a salsa giant', pages: [
      ['An old crook', 'Rubén Blades says that at 12, he was fascinated by “Mack the Knife”, the sung story of a gangster. Years later, he invents his own, and sets him up in a Latino neighborhood of New York.'],
      ['Seven minutes', '1978. With Willie Colón, he records more than seven minutes of storytelling, with a real twist. Blades says people around him winced: far too long. The public just wants to know how it ends.'],
      ['Surprise', 'At the end, Pedro Navaja dies. Or so we thought. In 1985, Blades releases a sequel, “Sorpresas”: the crook is alive, we weren’t looking closely. No TV show would have dared.'],
      ['Pedro Navaja', 'The album “Siembra” becomes one of the best-selling in salsa history. Even without speaking Spanish, you’ll follow: he tells it like a movie.'],
    ] },
    es: { title: 'Demasiado larga para la radio, se convierte en un gigante de la salsa', pages: [
      ['Un viejo bandido', 'Rubén Blades cuenta que a los 12 años le fascina «Mack the Knife», la historia cantada de un maleante. Años después inventa el suyo y lo instala en un barrio latino de Nueva York.'],
      ['Siete minutos', '1978. Con Willie Colón graba más de siete minutos de relato, con un auténtico giro. Blades cuenta que a su alrededor ponen mala cara: demasiado larga. El público, en cambio, quiere saber el final.'],
      ['Sorpresa', 'Al final, Pedro Navaja muere. Bueno, eso creíamos. En 1985, Blades saca una continuación, «Sorpresas»: el bandido está vivo, habíamos mirado mal. Ninguna serie se habría atrevido.'],
      ['Pedro Navaja', 'El álbum «Siembra» se convierte en uno de los más vendidos de la historia de la salsa. Cierra los ojos y sigue la historia: la cuenta como una película.'],
    ] },
  },
  'jaws-deux-notes': {
    en: { title: 'Two notes on the piano, and Spielberg thinks it’s a joke', pages: [
      ['The shark sulks', 'Steven Spielberg is shooting “Jaws” with a mechanical shark. Salt water keeps wrecking it. The film’s monster spends its time broken down. He’ll have to scare people without it.'],
      ['Two fingers', 'John Williams sits at the piano to present his theme. Two low notes. The same ones. Again. Spielberg bursts out laughing: he was expecting a real melody, and thinks it’s a prank.'],
      ['Once more', 'It’s not a prank. Spielberg asks to hear it again, and suddenly it works. Two notes coming closer, getting faster: no need to see the shark. You can hear it coming.'],
      ['Jaws Main Title', 'The score earns John Williams an Oscar in 1976. Two notes, one statuette: not a bad return. Listen to it, but maybe not right before the beach.'],
    ] },
    es: { title: 'Dos notas al piano, y Spielberg cree que es una broma', pages: [
      ['El tiburón no coopera', 'Steven Spielberg rueda «Tiburón» con un tiburón mecánico. El agua salada lo estropea sin parar. El monstruo de la película se pasa el tiempo averiado. Habrá que dar miedo sin él.'],
      ['Dos dedos', 'John Williams se sienta al piano para presentar su tema. Dos notas graves. Las mismas. Otra vez. Spielberg se echa a reír: esperaba una melodía de verdad y cree que es una broma.'],
      ['Otra vez', 'No es una broma. Spielberg pide oírlo de nuevo y, de repente, funciona. Dos notas que se acercan, que se aceleran: ya no hace falta ver al tiburón. Se le oye llegar.'],
      ['Jaws Main Title', 'La música le vale un Óscar a John Williams en 1976. Dos notas, una estatuilla: buen rendimiento. Escúchala, pero quizá no justo antes de ir a la playa.'],
    ] },
  },
  'tetris-type-a': {
    en: { title: 'The Tetris music is about a street peddler from 1861', pages: [
      ['Russia, 1861', 'The poet Nikolai Nekrasov publishes the story of a peddler and a young girl. The poem becomes a folk song, “Korobeiniki”. No blocks have fallen so far.'],
      ['Japan, 1989', 'Nintendo is preparing Tetris for its Game Boy. Hirokazu Tanaka arranges the old Russian tune for the console’s tiny sound chip. Over a century later, the peddler travels from pocket to pocket.'],
      ['Doctor Spin', '1992, in the UK. A dance version climbs to number six, signed by a mysterious Doctor Spin. Behind the name, among others, is Andrew Lloyd Webber, the king of musicals. Yes, really.'],
      ['Tetris (Type A)', 'The peddler’s tune now belongs to every player in a hurry. Listen without playing, for once. You’ll see, your hands still look for the buttons.'],
    ] },
    es: { title: 'La música de Tetris habla de un vendedor ambulante de 1861', pages: [
      ['Rusia, 1861', 'El poeta Nikolái Nekrásov publica la historia de un vendedor ambulante y una joven. El poema se convierte en canción popular, «Korobéiniki». De momento no ha caído ningún bloque.'],
      ['Japón, 1989', 'Nintendo prepara Tetris para su Game Boy. Hirokazu Tanaka adapta la vieja melodía rusa al pequeño chip de sonido de la consola. Más de un siglo después, el vendedor viaja de bolsillo en bolsillo.'],
      ['Doctor Spin', '1992, en el Reino Unido. Una versión dance llega al sexto puesto, firmada por un misterioso Doctor Spin. Tras ese nombre está, entre otros, Andrew Lloyd Webber, el rey de los musicales. Sí, de verdad.'],
      ['Tetris (Type A)', 'La melodía del vendedor es ya la de todos los jugadores con prisa. Escúchala sin jugar, por una vez. Verás que tus manos siguen buscando los botones.'],
    ] },
  },
};
