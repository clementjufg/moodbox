/** Histoires du jour en anglais et en espagnol : titre, puis [titre, texte] des pages 2 à 5. Mêmes faits, mêmes sources. */
interface Texte { title: string; pages: [head: string, text: string][] }

export const TRADUITES: Record<string, { en: Texte; es: Texte }> = {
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
};
