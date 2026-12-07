/* VIVERE — Stories: cafés with a past, living traditions and hidden gems.
   Every story is based on published sources (listed with each one).
   Opening times and details change, so we always suggest checking before you go. */
(function () {
  const V = window.VIVERE;
  const P = V.PHOTOS;

  V.STORY_TYPES = {
    cafe: { label: 'Cafés with a story', short: 'Café story', theme: 'cafe' },
    tradition: { label: 'Living traditions', short: 'Tradition', theme: 'forest' },
    gem: { label: 'Hidden gems', short: 'Hidden gem', theme: 'mountain' },
  };

  V.GEM_KINDS = { water: 'Water & falls', village: 'Villages', history: 'History', coast: 'Coast', nature: 'Wild places' };

  V.STORIES = [
    /* ===================== CAFÉS WITH A STORY ===================== */
    { id: 'tria-fanaria', type: 'cafe', title: 'Three Lanterns in the old city', place: 'Tria Fanaria, Nicosia', where: 'Nicosia', ll: [35.1735, 33.3605],
      img: P.faneromeni, alt: 'Panagia Faneromeni church in old Nicosia',
      teaser: 'A small café near Faneromeni that became a pastry shop in 1952 and has stayed with one family ever since.',
      body: [
        'Walk through the lanes near Faneromeni church, inside Nicosia’s Venetian walls, and you reach Tria Fanaria, “the Three Lanterns”. Published accounts describe it as one of the oldest working café-pastry shops in the city.',
        'Its story, as told in a Greek travel feature, begins in 1952, when a small café gradually turned into a busy pastry shop. The same feature tells the history through Savvas Lemonaris, a member of the family that has run it ever since.',
        'The old city changed around it: colonial rule, independence, the division of the capital, and the slow return of life to the streets near the Green Line. A French cultural feature on European cafés says the shop witnessed major events in recent Cypriot history, and reports that it was once used to hide weapons during the anticolonial struggle.',
        'Today people come for the trays of Cypriot pastries and biscuits and for coffee at small tables, as people have done for more than seventy years.',
      ],
      tips: ['Combine it with a walk around Faneromeni square and Ledra Street.', 'Order a Cypriot coffee metrios (medium sweet) with a pastry from the counter.'],
      sources: [
        { label: 'Europe and its Cafés, Consulat général de France', url: 'https://hongkong.consulfrance.org/CULTURE-Europe-and-its-Cafes' },
        { label: 'travel.gr, a food walk through historic Nicosia (in Greek)', url: 'https://www.travel.gr/food_and_drink/food-culture/mia-geystiki-periplanisi-sta-istorik/' },
      ], related: [32, 42, 9] },

    { id: 'vouni-plateia', type: 'cafe', title: 'The last of twenty cafés', place: 'I Plateia, Vouni', where: 'Limassol', ll: [34.81, 32.87],
      img: P.vouni, alt: 'Vouni village on a hillside under a blue sky',
      teaser: 'Vouni once had as many as twenty coffee shops. One is left, and for the first time a woman runs it.',
      body: [
        'In the middle of the 20th century, Vouni was one of the richest wine villages in the Limassol hills, and its cobbled streets were lined with as many as twenty coffee shops. Then people moved to the towns, the vineyards shrank, and one by one the cafés closed.',
        'One survived: I Plateia, “the Square”, at the heart of the village. Like nearly every village kafeneio, it was for a long time a place for men only, where news, politics and cards were shared over coffee.',
        'According to All About Limassol, it is now run by a woman for the first time, and women are now regular customers. The building has been carefully renovated and the café stays open into the evening, but it has kept its old character. Coffee is still brewed slowly in the hovoli, a tray of hot sand, and spoon sweets come with it.',
      ],
      tips: ['Weekends are liveliest on the square.', 'Ask for coffee “ston hovoli” to see it brewed in hot sand.'],
      sources: [
        { label: 'All About Limassol, the traditional coffee shops of Limassol (archived copy)', url: 'https://web.archive.org/web/20230602055123/https://allaboutlimassol.com/en/the-traditional-coffee-shops-bring-a-taste-of-the-past-to-the-limassol-of-today' },
        { label: 'Welcome Magazine, Vouni: life done differently', url: 'https://www.welcomemagazinecy.com/welcome-magazine/2024/08/14/vouni-life-done-differently' },
      ], related: [33, 47, 6] },

    { id: 'green-line-cafes', type: 'cafe', title: 'Coffee on the edge of the Green Line', place: 'Old Nicosia', where: 'Nicosia', ll: [35.176, 33.365],
      img: P.walls, alt: 'The Venetian walls of Nicosia',
      teaser: 'Along the buffer zone that divides the capital, old coffee houses have come back to life.',
      body: [
        'For decades the streets beside the Green Line, the UN buffer zone that crosses Nicosia, were among the quietest in the city. Visit Nicosia now describes a string of cafés that have opened, or reopened, right beside it.',
        'Among them is Haratsi, a renovated kafenio that first opened in the mid-1930s, which makes it older than most cafés in the old city. Others have moved into restored workshops and family houses.',
        'Sitting with a coffee a few metres from sandbags and barrels is a strange and moving experience. It is a reminder of how the city lives alongside its history, and of how cafés are often the first places to bring a street back to life.',
      ],
      tips: ['Respect the signs: photography of military positions is not allowed.', 'The Ledra Street crossing is nearby if you want to visit the north (bring ID).'],
      sources: [
        { label: 'Visit Nicosia, The Green Line cafés', url: 'https://visitnicosia.com.cy/the-green-line-cafes/' },
        { label: 'Welcome Magazine, Nicosia: the cycle of nostalgia', url: 'https://www.welcomemagazinecy.com/welcome-magazine/2021/12/15/nicosia-the-cycle-of-nostalgia' },
      ], related: [32, 42] },

    { id: 'kafeneio', type: 'cafe', title: 'The kafeneio: the island’s living room', place: 'Every Cypriot village', where: 'Troodos', ll: [34.94, 33.07],
      img: P.coffee, alt: 'A small cup of Cypriot coffee',
      teaser: 'How the village coffee house became the place where news, politics and friendships happen.',
      body: [
        'Almost every Cypriot village has at least one kafeneio, a coffee house on or near the square. The tradition goes back to Ottoman times, when coffee became central to social life across the eastern Mediterranean.',
        'For generations the kafeneio was the men’s club of the village, where news, gossip and political opinions moved faster than any newspaper. Rival villages sometimes had rival cafés, one for each political side.',
        'The rituals stay the same: coffee boiled in a small briki and served sketos (no sugar), metrios (medium) or glykys (sweet); a glass of water alongside; the clack of tavli pieces; a long argument that nobody expects to win. More and more kafeneia are now run by women and welcome everyone.',
        'In the Pitsilia village of Askas, for example, a stone-built kafeneio serves zivania and house wine with wide mountain views, the kind of place where an afternoon disappears.',
      ],
      tips: ['Say “Kalimera” (good morning) when you walk in.', 'Never wash down the coffee grounds: stop drinking when you reach the thick layer at the bottom.'],
      sources: [
        { label: 'Cyprus Traveller Guide, The traditional Cyprus coffee shop', url: 'https://cyprustravellerguide.com/the-traditional-cyprus-coffee-shop/' },
        { label: 'My Cyprus Travel, Four traditional village cafés', url: 'https://mycyprustravel.com/a-relaxing-afternoon-at-these-4-traditional-village-cafes/' },
      ], related: [42, 33, 36] },

    /* ===================== LIVING TRADITIONS ===================== */
    { id: 'lefkara-lace', type: 'tradition', title: 'Lefkara lace and the da Vinci legend', place: 'Pano Lefkara', where: 'Larnaca', ll: [34.867, 33.306],
      img: P.lace, alt: 'Fine white Lefkara lace with geometric patterns',
      teaser: 'Lace-makers in Lefkara have worked their geometric patterns for centuries, and a famous legend tells of a visit from Leonardo.',
      body: [
        'Lefkaritiko lace is made by hand with needle and thread on linen, in geometric patterns with names passed down through families. The craft in Lefkara goes back at least to the 14th century, and in 2009 it was inscribed on UNESCO’s list of intangible cultural heritage.',
        'The village’s favourite story says that Leonardo da Vinci visited Lefkara in 1481 and took a lace altar cloth back to Milan Cathedral. No document proves it, but every lace-maker in the village will tell it to you, and it is a lovely story.',
        'In the past, women worked on their doorsteps in the afternoons while the men travelled across Europe selling lace. The village is also known for its silversmiths. Walk the stone lanes and you will still see both crafts in the windows.',
      ],
      tips: ['Real Lefkara lace is handmade and expensive. Very cheap pieces are usually machine-made imports.', 'Visit the Museum of Traditional Embroidery and Silversmith Work in the village.'],
      sources: [
        { label: 'Cyprus Discovery, Omodos & Lefkara', url: 'https://cyprusdiscovery.com/omodos-lefkara/' },
        { label: 'Wikipedia, Lefkara', url: 'https://en.wikipedia.org/wiki/Lefkara' },
      ], related: [2, 28, 52] },

    { id: 'fyti-weaving', type: 'tradition', title: 'The looms of Fyti', place: 'Fyti', where: 'Paphos', ll: [34.935, 32.535],
      img: P.fyti2, alt: 'Stone houses in the village of Fyti',
      teaser: 'A Paphos hill village whose bright woven textiles are now officially endangered heritage.',
      body: [
        'Fyti is a small village in the hills north-east of Paphos, and the main weaving centre of its region. Its textiles, known as fythkiotika, are woven in strong reds, yellows and blues with geometric patterns, and were part of every bride’s dowry.',
        'Fythkiotika are on Cyprus’s national inventory of intangible cultural heritage. The curator of the village’s Weaving and Folk Art Museum has described the craft as at risk, even critically endangered, because so few young people learn it.',
        'The museum has run hands-on weaving workshops, and village women still demonstrate the looms. Watching a pattern grow, row by row, explains why a single piece could take weeks.',
      ],
      tips: ['Check the museum’s opening hours before driving up, as they change by season.', 'Combine with the hill villages of Kathikas and Drymou.'],
      sources: [
        { label: 'Cyprus Mail, Ancient art of Cypriot weaving thrives in Paphos village', url: 'https://cyprus-mail.com/2024/08/10/ancient-art-of-cypriot-weaving-thrives-in-paphos-village' },
        { label: 'Cyprus Mail, A model of rustic Cyprus charm', url: 'https://cyprus-mail.com/2022/09/08/a-model-of-rustic-cyprus-charm' },
        { label: 'Visit Cyprus, Traditional handicrafts', url: 'https://www.visitcyprus.com/?p=470931' },
      ], related: [23] },

    { id: 'anogyra-carob', type: 'tradition', title: 'Black gold and golden pasteli', place: 'Anogyra', where: 'Limassol', ll: [34.733, 32.733],
      img: P.anogyra, alt: 'An old stone fountain in Anogyra',
      teaser: 'The village that still makes carob syrup the old way, and celebrates it every September.',
      body: [
        'Carob trees grow all over the dry hills of Cyprus, and for centuries their pods were one of the island’s most valuable exports. That is why carob was called the “black gold of Cyprus”.',
        'Anogyra, in the Limassol hills, says it is the only village still producing carob syrup in the traditional way. The syrup is boiled down for hours and then worked into pasteli, a chewy sweet sometimes made with sesame or almonds.',
        'Every September the village holds its Pasteli Festival, where the long, tiring process is demonstrated from start to finish and everyone tastes the result. Before 1974, the Kazafani area in the north was considered the island’s main pasteli-making region. Anogyra now carries the tradition.',
      ],
      tips: ['The festival is usually in September. Check the programme on Visit Cyprus.', 'Carob syrup (charoupomelo) is a lovely gift and keeps for months.'],
      sources: [
        { label: 'Cyprus Mail, Anogyra festival celebrates the black gold of Cyprus', url: 'https://cyprus-mail.com/2023/08/31/traditional-anogyra-festival-celebrates-the-black-gold-of-cyprus' },
        { label: 'Visit Cyprus, Pasteli Festival programme (PDF)', url: 'https://www.visitcyprus.com/wp-content/uploads/2025/09/programme-pasteli2025.pdf' },
      ], related: [25] },

    { id: 'agros-roses', type: 'tradition', title: 'Roses from Damascus', place: 'Agros', where: 'Troodos', ll: [34.917, 33.017],
      img: P.agros2, alt: 'Agros village spread across a mountain valley',
      teaser: 'In May the Pitsilia valleys smell of damask roses, distilled into rose water in Agros.',
      body: [
        'The roses of Agros are Rosa damascena, the damask rose, named after Damascus. They grew especially well around Agros and neighbouring Milikouri, and making rose water from the whole flower is an old tradition in these Troodos villages.',
        'Rose water had a real place in island life: sprinkled on guests at weddings, used in church and added to sweets such as mahallepi. Families distilled their own in small copper stills.',
        'Every May, the Agros Community Council holds a Rose Festival over two weekends, with distillation demonstrations, local products and the valley in full bloom.',
      ],
      season: 'Rose season is roughly late April to early June; the festival is in May.',
      tips: ['Go early in the morning, when petals are picked and the scent is strongest.', 'Look for rose liqueur and rose loukoumi in the village shops.'],
      sources: [
        { label: 'Politis, Rose Festival returns to Agros across two weekends', url: 'https://en.politis.com.cy/culture/1002721/rose-festival-returns-to-agros-across-two-weekends' },
        { label: 'Republic of Cyprus, Gastronomy in Cyprus', url: 'https://publications.gov.cy/assets/user/publications/2025/2025_91/HTML/31/' },
      ], related: [26] },

    { id: 'geroskipou-loukoumi', type: 'tradition', title: 'The sweet that came home', place: 'Geroskipou', where: 'Paphos', ll: [34.757, 32.453],
      img: P.geroskipou, alt: 'The domed church of Agia Paraskevi in Geroskipou',
      teaser: 'A man returned from abroad in 1895 and opened a loukoumi shop. In 2007 it became Cyprus’s first protected product.',
      body: [
        'Loukoumi is the island’s version of the soft, dusted sweet found across the eastern Mediterranean. In Geroskipou, just outside Paphos, it has its own story.',
        'In 1895, Sophocles Athanasiou came home after many years abroad, set up a small factory and opened a loukoumi shop near the town square. His family still makes it.',
        'In 2007, Loukoumi Geroskipou became the first Cypriot product to be officially recognised as a Protected Geographical Indication by the European Union. It may only be made within the municipality, following a set method, and unlike many versions it contains neither glucose nor gelatine.',
      ],
      tips: ['Try rose, bergamot and mastic flavours.', 'The 9th-century church of Agia Paraskevi, with its five domes, is a short walk away.'],
      sources: [
        { label: 'European Commission, Loukoumi Geroskipou PGI', url: 'https://agriculture.ec.europa.eu/farming/geographical-indications-and-quality-schemes/geographical-indications-food-and-drink/loukoumi-geroskipou-pgi_ga' },
        { label: 'WIPO, The sweet taste of tradition', url: 'https://www.wipo.int/ipadvantage/en/articles/article_0201.html' },
      ], related: [27] },

    { id: 'kolossi-commandaria', type: 'tradition', title: 'The knights’ sweet wine', place: 'Kolossi', where: 'Limassol', ll: [34.665, 32.934],
      img: P.kolossi, alt: 'Kolossi Castle’s square stone keep',
      teaser: 'A medieval order of knights, a square castle and a sweet wine that took their name.',
      body: [
        'In the 13th century the Knights Hospitaller set up their Grand Commandery at Kolossi, west of Limassol. The castle you see today, a tall square keep, was rebuilt in the 15th century.',
        'The knights controlled the vineyards and sugar cane fields of the area. The rich sweet wine made from sun-dried grapes in the nearby hill villages became known as Commandaria, after the Commandery. It is often described as one of the oldest named wines still made today.',
        'Commandaria is still made from the local Xynisteri and Mavro grapes, dried in the sun before pressing, in a protected group of villages in the Limassol hills.',
      ],
      tips: ['Look for the sugar mill next to the castle, where cane was processed.', 'Commandaria is wonderful with dried figs, walnuts and hard cheese.'],
      sources: [
        { label: 'Wikipedia, Kolossi Castle', url: 'https://en.wikipedia.org/wiki/Kolossi_Castle' },
        { label: 'Wikipedia, Commandaria', url: 'https://en.wikipedia.org/wiki/Commandaria' },
      ], related: [34, 13] },

    /* ===================== HIDDEN GEMS ===================== */
    { id: 'avakas', type: 'gem', kind: 'nature', title: 'Avakas Gorge', place: 'Akamas, near Peyia', where: 'Paphos', ll: [34.93, 32.33],
      img: P.avakas2, alt: 'Tall limestone walls inside Avakas Gorge',
      teaser: 'A stream-cut canyon where limestone walls rise up to 30 metres and almost touch.',
      body: [
        'On the western edge of the Akamas peninsula, a stream has carved a deep, narrow gorge through the limestone. In places the walls rise around 30 metres and lean so close together that the sky becomes a thin blue line.',
        'The walk into the gorge follows the stream bed and takes about half an hour each way in the dry months; longer loops climb out over the hills. Look for rare plants clinging to the rock and for fallen boulders wedged between the walls.',
      ],
      tips: ['Only go in the dry season. Flash floods make it dangerous after rain.', 'Wear shoes with grip. The rocks can be slippery even in summer.', 'Start from the Toxeftra beach side.'],
      sources: [
        { label: 'Wikipedia, Akamas (the peninsula and its gorges)', url: 'https://en.wikipedia.org/wiki/Akamas' },
              ], related: [45, 15] },

    { id: 'fikardou', type: 'gem', kind: 'village', title: 'Fikardou', place: 'Nicosia hills', where: 'Nicosia', ll: [35.0, 33.33],
      img: P.fikardou, alt: 'The tiled roofs of Fikardou below a mountain',
      teaser: 'A tiny mountain village protected as a whole, with stone houses that look as they did two centuries ago.',
      body: [
        'Fikardou sits in the wooded hills south of Nicosia, near the Machairas forest. Almost everyone left in the 20th century, and that is what saved it: the stone houses, wooden balconies and cobbled lanes were never modernised.',
        'Today the whole village is protected as an ancient monument, and some houses have been restored as small museums of rural life. Some travel guides call it a UNESCO site, but that isn’t right. It is a protected village and well worth the drive.',
      ],
      tips: ['There are very few facilities, so bring water.', 'Combine with Machairas monastery nearby.'],
      sources: [
        { label: 'Cyprus Mail, Cyprus beyond the beaches', url: 'https://cyprus-mail.com/2024/12/10/cyprus-beyond-the-beaches' },
        { label: 'Wikipedia, Fikardou', url: 'https://en.wikipedia.org/wiki/Fikardou' },
      ], related: [53] },

    { id: 'venetian-bridges', type: 'gem', kind: 'water', title: 'The Venetian bridges', place: 'Paphos forest', where: 'Paphos', ll: [34.85, 32.72],
      img: P.roudias, alt: 'Roudias bridge arching over a forest stream',
      teaser: 'Stone arches deep in the forest, left behind by mule trains that crossed the mountains.',
      body: [
        'Hidden in the forests between the Troodos and Paphos are a handful of old single-arch stone bridges, usually called the Venetian bridges. The best known are Kelefos (Tzelefos), Elia and Roudias.',
        'They were built on old routes where mule trains crossed the rivers, and are linked to the island’s Venetian period. Today they stand in shady valleys of plane and alder trees, with the river below.',
      ],
      tips: ['Kelefos is the easiest to reach by car. Roudias needs a longer drive on dirt roads.', 'In spring the rivers run and the bridges are at their prettiest.'],
      sources: [
        { label: 'Cyprus Island, Hidden gems for tourists in Cyprus', url: 'https://www.cyprusisland.net/articles/hidden-gems-tourists-cyprus-2025' },
      ], related: [46] },

    { id: 'chantara-waterfall', type: 'gem', kind: 'water', title: 'Chantara waterfall', place: 'Foini, Troodos', where: 'Troodos', ll: [34.885, 32.795],
      img: P.forestRoad, alt: 'A forest road through the Troodos pines',
      teaser: 'A short walk from a pottery village to a quiet waterfall in the pines.',
      body: [
        'Just outside Foini, a village once known for its potters, a short scenic path leads into the forest to the Chantara waterfall. It is smaller and quieter than Caledonia, and often much emptier.',
        'Foini itself is worth a slow wander: it is one of the two Cypriot villages remembered for pottery, along with Kornos, and still has workshops and a small folk museum.',
      ],
      tips: ['The waterfall is best in late winter and spring, when the stream is full.', 'Pair it with Caledonia or Millomeris for a waterfall day.'],
      sources: [
        { label: 'Visit Europe, Discovering nature’s island secrets', url: 'https://visiteurope.com/?p=191206' },
        { label: 'Visit Cyprus, Traditional handicrafts', url: 'https://www.visitcyprus.com/?p=470931' },
      ], related: [24, 48] },

    { id: 'millomeris', type: 'gem', kind: 'water', title: 'Millomeris waterfall', place: 'Pano Platres', where: 'Troodos', ll: [34.885, 32.87],
      img: P.millomeris, alt: 'A footbridge on the path to Millomeris waterfall',
      teaser: 'A shaded path below Platres to one of the tallest waterfalls on the island.',
      body: [
        'Below the old hill resort of Platres, a stream drops over a rock face to form Millomeris, one of the tallest waterfalls in Cyprus. The path down is short and shaded, with little bridges and the sound of water all the way.',
        'Platres itself was the island’s summer escape in the British colonial era, with grand old hotels that still stand among the pines.',
      ],
      tips: ['The path is steep in places, so wear proper shoes.', 'Coffee and glyko tou koutaliou (spoon sweets) in Platres afterwards.'],
      sources: [
        { label: 'Wikipedia, Platres', url: 'https://en.wikipedia.org/wiki/Platres' },
      ], related: [48, 10] },

    { id: 'painted-churches', type: 'gem', kind: 'history', title: 'Barn-roofed treasure houses', place: 'Lagoudera & Asinou', where: 'Troodos', ll: [34.966, 33.0],
      img: P.arakaFresco, alt: 'Byzantine frescoes inside Panagia tou Araka',
      teaser: 'From outside they look like mountain barns. Inside, every surface is painted.',
      body: [
        'The steep wooden roofs were built over the little churches to protect them from snow. Inside are some of the finest Byzantine wall paintings anywhere. Ten of these churches are listed together by UNESCO as the Painted Churches in the Troodos Region.',
        'At Panagia tou Araka in Lagoudera, an inscription dates the paintings to 1192. At Panagia Asinou near Nikitari, the oldest paintings go back to the early 12th century. Ask for the key holder and take your time: the faces seem to change as your eyes adjust to the dim light.',
      ],
      tips: ['Churches are often locked. The key holder usually lives nearby and is happy to open up.', 'Photography inside is usually not allowed.', 'Cover shoulders and knees.'],
      sources: [
        { label: 'Wikipedia, Painted Churches in the Troodos Region', url: 'https://en.wikipedia.org/wiki/Painted_Churches_in_the_Troodos_Region' },
        { label: 'Wikipedia, Troodos Mountains (villages of the Marathasa valley)', url: 'https://en.wikipedia.org/wiki/Troodos_Mountains' },
      ], related: [51, 30, 18] },

    { id: 'kalopanagiotis', type: 'gem', kind: 'village', title: 'Kalopanagiotis', place: 'Marathassa valley', where: 'Troodos', ll: [34.99, 32.83],
      img: P.lampadistis, alt: 'The monastery of Agios Ioannis Lambadistis in Kalopanagiotis',
      teaser: 'A green valley village with sulphur springs, a river and a UNESCO-listed monastery.',
      body: [
        'In the quiet Marathassa valley, Kalopanagiotis climbs the slopes on both sides of the Setrachos river. Its sulphur springs drew visitors for generations, and old stone bridges and mills line the water.',
        'Across the river stands the monastery of Agios Ioannis Lambadistis, a cluster of churches under one roof. It is one of the painted churches on the UNESCO list.',
      ],
      tips: ['Walk the river path between the village and the monastery.', 'Spring and autumn are perfect. Summer is cooler here than on the coast.'],
      sources: [
        { label: 'Wikipedia, Troodos Mountains (villages of the Marathasa valley)', url: 'https://en.wikipedia.org/wiki/Troodos_Mountains' },
        { label: 'Wikipedia, Kalopanagiotis', url: 'https://en.wikipedia.org/wiki/Kalopanagiotis' },
      ], related: [56, 18] },

    { id: 'salt-lake', type: 'gem', kind: 'nature', title: 'The flamingo lake', place: 'Larnaca Salt Lake', where: 'Larnaca', ll: [34.89, 33.62],
      img: P.flamingo2, alt: 'Flamingos on the Larnaca Salt Lake',
      teaser: 'Right beside the airport road, a lake that fills with flamingos every winter.',
      body: [
        'The Larnaca Salt Lake is dry and white in summer. When winter rain fills it, thousands of greater flamingos arrive, along with ducks and waders, and it becomes one of the most important wetlands on the island.',
        'On its shore stands Hala Sultan Tekke, a mosque among palm trees and one of the most important Muslim sites in Cyprus. A flat nature trail follows the water.',
      ],
      season: 'Flamingos are usually there from about November to March.',
      tips: ['Bring binoculars and keep to the paths.', 'Late afternoon light turns the lake pink and gold.'],
      sources: [
        { label: 'Wikipedia, Larnaca Salt Lake', url: 'https://en.wikipedia.org/wiki/Larnaca_Salt_Lake' },
      ], related: [38, 54] },

    { id: 'kamares', type: 'gem', kind: 'history', title: 'The Kamares arches', place: 'Larnaca', where: 'Larnaca', ll: [34.90, 33.61],
      img: P.kamares, alt: 'The long line of stone arches of the Kamares aqueduct',
      teaser: 'An 18th-century aqueduct that carried water to Larnaca, now lit up at night.',
      body: [
        'On the edge of Larnaca, a long line of stone arches marches across open ground. The aqueduct was built in the 1740s by the Ottoman governor Bekir Pasha, who paid for it himself to bring fresh water to the town from a river several kilometres away.',
        'It supplied Larnaca for almost two centuries. Today the arches are floodlit at night and make a lovely detour on the way to or from the airport.',
      ],
      tips: ['Come at dusk, when the lights come on.'],
      sources: [
        { label: 'Wikipedia, Kamares Aqueduct', url: 'https://en.wikipedia.org/wiki/Kamares_Aqueduct' },
      ], related: [54] },

    { id: 'zenobia', type: 'gem', kind: 'coast', title: 'A ferry on the sea floor', place: 'Off Larnaca', where: 'Larnaca', ll: [34.90, 33.66],
      img: P.zenobia, alt: 'A diver beside the hull of the Zenobia',
      teaser: 'The Zenobia sank on her maiden voyage in 1980. Now she is one of the world’s favourite wreck dives.',
      body: [
        'In June 1980 the new roll-on roll-off ferry Zenobia developed a problem with her ballast and began to list off Larnaca. She sank just outside the harbour on her maiden voyage, taking more than a hundred lorries down with her. Nobody died.',
        'She lies on her side in clear, warm water, with her deck at a depth recreational divers can reach. Fish have made her home, and divers come from all over the world to explore her.',
      ],
      tips: ['You need dive certification. Several dives are needed to see the whole wreck.'],
      sources: [
        { label: 'Wikipedia, MS Zenobia', url: 'https://en.wikipedia.org/wiki/MS_Zenobia' },
      ], related: [40] },

    { id: 'lara', type: 'gem', kind: 'coast', title: 'Lara Bay', place: 'Akamas', where: 'Paphos', ll: [34.95, 32.31],
      img: P.lara, alt: 'The curve of Lara Bay from the hills above',
      teaser: 'A wild, protected beach where sea turtles have nested for generations.',
      body: [
        'At the end of a long dirt road on the Akamas coast, Lara Bay is one of the most important nesting beaches in the Mediterranean for green and loggerhead turtles. A turtle conservation project has protected it since the late 1970s.',
        'There are no sunbeds and no bars, just sand, sea and the Akamas hills. Nests are marked and protected in summer, so tread carefully and follow the rules.',
      ],
      tips: ['No umbrellas or night visits in nesting season, to protect the nests.', 'A 4x4 makes the dirt road easier.'],
      sources: [
        { label: 'Wikipedia, Akamas (Lara and the turtle beaches)', url: 'https://en.wikipedia.org/wiki/Akamas' },
      ], related: [44, 15] },

    { id: 'governors-beach', type: 'gem', kind: 'coast', title: 'Governor’s Beach', place: 'East of Limassol', where: 'Limassol', ll: [34.70, 33.25],
      img: P.governors, alt: 'White chalk rocks above deep blue sea',
      teaser: 'Dazzling white chalk rocks against dark sand and deep blue water.',
      body: [
        'Between Limassol and Larnaca, a road winds down to a series of small coves where white chalk cliffs meet dark sand. The contrast, white rock, grey sand, deep blue sea, is unlike anywhere else on the island.',
        'Swim off the smooth rocks, find a shaded tavern above the water and stay for the light in the evening.',
      ],
      tips: ['Water shoes help on the rocks.', 'Weekdays are much quieter.'],
      sources: [
        { label: 'Wanderlog, Cyprus hidden gems', url: 'https://wanderlog.com/view/mfxwpyatnl/11-gorgeous-cyprus-hidden-gems' },
      ], related: [50] },

    { id: 'kremiotis', type: 'gem', kind: 'water', title: 'The waterfall below Kritou Terra', place: 'Kritou Terra, Paphos', where: 'Paphos', ll: [34.9641, 32.4355],
      img: (V.NATURE_PHOTOS || {}).kremiotis, alt: 'The small Kremiotis waterfall and its green pool',
      teaser: 'A quiet village in the Paphos hills, and a short walk to a waterfall that keeps flowing all year.',
      body: [
        'Kritou Terra is a stone village in the hills of the Paphos district, a few kilometres inland from the Akamas. Below it, a nature walk of about 900 metres leads from a small picnic area down into the valley to the Kremiotis waterfall, which, according to Cyprus Alive, flows all year round.',
        'On the way down there is a smaller fall with its own clear pool. At the main cascade the path takes you right up to the water, close enough to stand under the spray, so most people come back wetter than they planned.',
        'Longer loops continue through the valley and back up to the village, where the old stone church of Agia Ekaterini is worth a look before coffee in the square.',
      ],
      tips: ['Bring a towel or a change of clothes.', 'Wear shoes with grip: wet rock is slippery.', 'Opening times and details change, so check before you set off.'],
      sources: [
        { label: 'Cyprus Island, Kremmioti waterfall', url: 'https://cyprusisland.net/cyprus-waterfalls/kremmioti-waterfall-kritou-terra' },
        { label: 'Cyprus Alive, Waterfalls in Cyprus', url: 'https://www.cyprusalive.com/location/waterfalls' },
        { label: 'Wikipedia, Kritou Terra', url: 'https://en.wikipedia.org/wiki/Kritou_Terra' },
      ], related: [57, 45] },

    { id: 'adonis-baths', type: 'gem', kind: 'water', title: 'Adonis Baths', place: 'Koili, above Paphos', where: 'Paphos', ll: [34.8717, 32.4362],
      img: '', alt: '',
      teaser: 'Little falls and green pools above Paphos, named after a myth but run as a private attraction.',
      body: [
        'North-west of the village of Koili, in the hills above Paphos, the Mavrokolympos stream drops through a small wooded gorge in a chain of little waterfalls and pools. It is the waterfall most visitors to Paphos hear about first, and on a hot day the cool water is the whole point.',
        'The name sounds ancient, but according to Wikipedia it is modern. It was given by the landowner and is separate from the historic “Baths of Aphrodite” on the Akamas coast. The story of Adonis, the mortal Aphrodite loved, simply suits the setting.',
        'The stream itself counts as public land, but the site is reached through private land and the company that runs it charges an entry fee. If you would rather have a waterfall almost to yourself, Kremiotis near Kritou Terra is a quieter walk in the same district.',
      ],
      tips: ['Check the current entry fee and opening hours before you go.', 'Bring water shoes: the rocks around the pools are slippery.', 'The falls are usually fullest in spring, after the winter rain.'],
      sources: [
        { label: 'Wikipedia, Adonis Baths', url: 'https://en.wikipedia.org/wiki/Adonis_Baths' },
        { label: 'Cyprus Alive, Waterfalls in Cyprus', url: 'https://www.cyprusalive.com/location/waterfalls' },
      ], related: [57] },
  ];

  V.storyById = id => V.STORIES.find(s => s.id === id);
})();
