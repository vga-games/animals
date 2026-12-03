# نص التعليق الصوتي — وادي الحيوانات

سجّل كل سطر في ملف mp3 لوحده، واحفظه باسم الملف المكتوب جنبه بالظبط، في الفولدر ده:

`voices/<الصوت>/<اللغة>/<اسم الملف>.mp3`

- الصوت: `boy` (ولد) · `girl` (بنت) · `man` (راجل) · `woman` (ست)
- اللغة: `ar` · `en`
- مثال: `voices/girl/ar/animal.lion.mp3`

نصايح: سيب نص ثانية سكوت قبل وبعد كل جملة بالكتير، وخلّي الصوت فرحان وواضح. أي ملف مش موجود اللعبة هتقوله بصوت الجهاز لحد ما تضيفه. بعد ما تضيف الملفات شغّل `node tools/build.mjs` وارفع.

## 1. جمل اللعبة

| اسم الملف | عربي | English |
|---|---|---|
| `welcome` | أهلاً بيك في وادي الحيوانات! | Welcome to Animal Valley! |
| `choose` | اختار حقائق أو ألعاب | Choose Facts or Games |
| `factsIntro` | اضغط على الحيوان اللي عايز تعرف عنه | Click the animal you want to learn about |
| `gamesIntro` | اختار اللعبة اللي تحبها | Choose the game you like |
| `namesPrompt` | اضغط على صورة | Click on the |
| `soundsPrompt` | اسمع الصوت، واضغط على صاحبه | Listen, and click the animal that makes this sound |
| `memStudy` | احفظ أماكن الصور، ولما تكون جاهز اضغط جاهز | Remember where the pictures are, then press Ready |
| `memPrompt` | فين كانت صورة | Where was the |
| `right1` | برافو! | Well done! |
| `right2` | أحسنت! | Great! |
| `right3` | ممتاز! | Excellent! |
| `right4` | شاطر! | Super! |
| `wrong` | حاول تاني | Try again |
| `done` | شاطر! خلّصت اللعبة | Great job! You finished the game |
| `xoTurnX` | الدور على إكس | It's X's turn |
| `xoTurnO` | الدور على أو | It's O's turn |
| `xoWinX` | إكس كسب! | X wins! |
| `xoWinO` | أو كسب! | O wins! |
| `xoDraw` | تعادل! | It's a draw! |
| `xoLost` | غلط! الدور راح لصاحبك | Wrong! Now it is your friend’s turn |
| `xoPickCell` | اختار الخانة اللي عايز تحط فيها علامتك | Pick the square where you want your mark |
| `xoWhatName` | إيه اسم الحيوان ده؟ | What is this animal called? |
| `xoWhichSound` | أنهي صوت هو صوت الحيوان ده؟ | Which sound does this animal make? |
| `xoWhoWasHere` | مين الحيوان اللي كان في الخانة دي؟ | Which animal was in this square? |
| `newPlayer` | اكتب اسمك واختار صورتك | Type your name and pick your picture |
| `voiceTest` | أنا هكون معاك في الرحلة | I will be with you on this trip |

## 2. أسماء الحيوانات

في جملة «اضغط على صورة …» الاسم بيتقال لوحده بعد الجملة، فسجّله كلمة لوحدها.

| اسم الملف | عربي | English |
|---|---|---|
| `animal.lion` | الأسد | Lion |
| `animal.elephant` | الفيل | Elephant |
| `animal.wolf` | الذئب | Wolf |
| `animal.horse` | الحصان | Horse |
| `animal.cow` | البقرة | Cow |
| `animal.sheep` | الخروف | Sheep |
| `animal.goat` | الماعز | Goat |
| `animal.donkey` | الحمار | Donkey |
| `animal.pig` | الخنزير | Pig |
| `animal.rooster` | الديك | Rooster |
| `animal.duck` | البطة | Duck |
| `animal.goose` | الإوزة | Goose |
| `animal.turkey` | الديك الرومي | Turkey |
| `animal.dog` | الكلب | Dog |
| `animal.cat` | القطة | Cat |
| `animal.owl` | البومة | Owl |
| `animal.raven` | الغراب | Raven |
| `animal.cuckoo` | الوقواق | Cuckoo |
| `animal.peacock` | الطاووس | Peacock |
| `animal.parrot` | الببغاء | Parrot |
| `animal.pigeon` | الحمامة | Pigeon |
| `animal.canary` | الكناري | Canary |
| `animal.nightingale` | العندليب | Nightingale |
| `animal.loon` | الغوّاص | Loon |
| `animal.kookaburra` | الكوكابورا | Kookaburra |
| `animal.eagle` | العُقاب | Eagle |
| `animal.frog` | الضفدع | Frog |
| `animal.cricket` | صرّار الليل | Cricket |
| `animal.bee` | النحلة | Bee |
| `animal.mosquito` | الناموسة | Mosquito |
| `animal.cicada` | الزيز | Cicada |
| `animal.dolphin` | الدولفين | Dolphin |
| `animal.whale` | الحوت الأحدب | Humpback whale |
| `animal.elephantseal` | فيل البحر | Elephant seal |
| `animal.chimp` | الشمبانزي | Chimpanzee |
| `animal.howler` | القرد العوّاء | Howler monkey |
| `animal.gibbon` | الجيبون | Gibbon |
| `animal.hyena` | الضبع | Hyena |
| `animal.tiger` | النمر | Tiger |
| `animal.hippo` | فرس النهر | Hippopotamus |
| `animal.rattlesnake` | الأفعى الجرسية | Rattlesnake |
| `animal.swan` | البجعة | Swan |
| `animal.crane` | الكُركي | Crane |
| `animal.penguin` | البطريق | Penguin |
| `animal.gull` | النورس | Seagull |
| `animal.elk` | الإلكة | Elk |
| `animal.stork` | اللقلق | Stork |
| `animal.fox` | الثعلب | Fox |
| `animal.cheetah` | الفهد | Cheetah |
| `animal.giraffe` | الزرافة | Giraffe |
| `animal.zebra` | الحمار الوحشي | Zebra |
| `animal.rhino` | وحيد القرن | Rhinoceros |
| `animal.camel` | الجمل | Camel |
| `animal.fennec` | ثعلب الفنك | Fennec fox |
| `animal.ostrich` | النعامة | Ostrich |
| `animal.kangaroo` | الكنغر | Kangaroo |
| `animal.koala` | الكوالا | Koala |
| `animal.panda` | الباندا | Giant panda |
| `animal.gorilla` | الغوريلا | Gorilla |
| `animal.bear` | الدب البني | Brown bear |
| `animal.polarbear` | الدب القطبي | Polar bear |
| `animal.walrus` | الفظ | Walrus |
| `animal.turtle` | السلحفاة البحرية | Sea turtle |
| `animal.crocodile` | التمساح | Crocodile |
| `animal.hedgehog` | القنفذ | Hedgehog |
| `animal.squirrel` | السنجاب | Squirrel |
| `animal.llama` | اللاما | Llama |
| `animal.seal` | كلب البحر | Seal |
| `animal.buffalo` | الجاموس | Water buffalo |
| `animal.bat` | الخفاش | Bat |

## 3. المعلومات (اختياري، بتتقال لما اللاعب يدوس «اسمع المعلومة»)

| اسم الملف | عربي | English |
|---|---|---|
| `fact.lion` | الأسد بيعيش في مجموعات اسمها الزُّمَر، وزئيره ممكن يتسمع من على بُعد 8 كيلومتر. | Lions live in groups called prides, and a lion's roar can be heard up to 8 km away. |
| `fact.elephant` | الفيل بيستخدم خرطومه في الشرب والأكل والسلام على أصحابه، وبيطلع صوت عالي اسمه النَّفير. | An elephant uses its trunk to drink, eat and greet friends, and it trumpets loudly when excited. |
| `fact.wolf` | الذئاب بتعوي عشان تنادي على بعض وتعرّف الذئاب التانية إن المكان ده بتاعها. | Wolves howl to call their pack together and to tell other wolves to keep away. |
| `fact.horse` | عينين الحصان على جنب راسه، فبيشوف حواليه تقريبًا من كل ناحية، وبيقدر ينام وهو واقف. | A horse's eyes are on the sides of its head, so it sees almost all around. It can even sleep standing up. |
| `fact.cow` | البقرة بتبلع الأكل وبعدين ترجّعه وتمضغه تاني، وده اسمه الاجترار. ومنها بناخد اللبن. | A cow swallows its food, then brings it back up to chew again. This is called chewing the cud. |
| `fact.sheep` | صوف الخروف بيدفّيه في البرد، والناس بتجزّه كل سنة عشان تعمل منه هدوم. | A sheep's wool keeps it warm, and people shear it every year to make clothes. |
| `fact.goat` | الماعز شاطرة جدًا في التسلّق، وممكن تطلع على صخور وجبال عالية. | Goats are excellent climbers and can walk up steep rocks and mountains. |
| `fact.donkey` | الحمار صبور وقوي ويقدر يشيل حمول تقيلة، ونهيقه ممكن يتسمع من بعيد قوي. | Donkeys are strong and patient, and their loud bray can be heard from far away. |
| `fact.pig` | الخنزير بيتمرّغ في الطين عشان يبرّد جسمه ويحمي جلده من الشمس. | Pigs roll in mud to cool down and protect their skin from the sun. |
| `fact.rooster` | الديك بيصيح الصبح بدري، وبيصيح كمان في أوقات تانية من اليوم. | A rooster crows early in the morning, and at other times of the day too. |
| `fact.duck` | ريش البط عليه زيت بيمنع المية توصل لجسمه، فبيفضل ناشف وهو بيعوم. | A duck's feathers are coated with oil that keeps water out, so it stays dry while swimming. |
| `fact.goose` | الإوز بيطير في أسراب على شكل حرف V عشان يوفّر مجهوده في الرحلات الطويلة. | Geese fly in a V shape to save energy on long journeys. |
| `fact.turkey` | الديك الرومي بينفش ريش ديله زي المروحة وبيطلع صوت «جوبل جوبل». | A male turkey fans out its tail feathers and makes a loud 'gobble gobble' call. |
| `fact.dog` | مناخير الكلب أقوى من مناخير الإنسان آلاف المرات، وبيستخدمها عشان يتعرّف على كل حاجة. | A dog's nose is thousands of times stronger than ours, and it uses it to explore everything. |
| `fact.cat` | شنبات القطة بتساعدها تحس بالحاجات اللي حواليها حتى في الضلمة. | A cat's whiskers help it feel things around it, even in the dark. |
| `fact.owl` | البومة بتصطاد بالليل، وتقدر تلفّ راسها لورا تقريبًا من غير ما تحرّك جسمها. | Owls hunt at night and can turn their heads almost all the way round. |
| `fact.raven` | الغراب من أذكى الطيور، وبيقدر يحلّ ألغاز ويفتكر وشوش الناس. | Ravens are among the cleverest birds. They can solve puzzles and remember faces. |
| `fact.cuckoo` | صوت الوقواق «كوكو» هو اللي اتعملت على شكله ساعات الوقواق المشهورة. | The cuckoo's 'cuck-oo' call is the sound that cuckoo clocks copy. |
| `fact.peacock` | ذكر الطاووس بيفرد ريش ديله الملوّن زي المروحة، وصوته عالي وغريب. | A male peacock spreads its colourful tail like a fan, and its call is loud and strange. |
| `fact.parrot` | الببغاء الرمادي يقدر يقلّد الأصوات وكلام الناس، ويعيش عمر طويل ممكن يوصل 60 سنة. | The grey parrot can copy sounds and human words, and it can live for 60 years. |
| `fact.pigeon` | الحمام يقدر يرجع لبيته من أماكن بعيدة جدًا، وزمان كانوا بيستخدموه في توصيل الرسايل. | Pigeons can find their way home from very far away, so people once used them to carry letters. |
| `fact.canary` | الكناري طائر صغير صوته حلو، والذكر هو اللي بيغنّي أكتر. | The canary is a small bird with a sweet song. The males sing the most. |
| `fact.nightingale` | العندليب مشهور بغناه الجميل، وبيغني بالليل كمان مش بالنهار بس. | The nightingale is famous for its beautiful song, which it sings at night as well as by day. |
| `fact.loon` | الغوّاص طائر بيغطس في المية عشان يصطاد السمك، وصوته بيشبه الضحكة. | The loon dives underwater to catch fish, and its call sounds like laughter. |
| `fact.kookaburra` | الكوكابورا طائر من أستراليا صوته شبه الضحك العالي، عشان كده اسمه «الطائر الضاحك». | The kookaburra from Australia has a call like loud laughter, so it is called the laughing bird. |
| `fact.eagle` | نظر العُقاب قوي جدًا، يقدر يشوف سمكة في المية وهو طاير عالي في السما. | An eagle's eyesight is so sharp it can spot a fish in the water from high in the sky. |
| `fact.frog` | الضفدع بينفخ كيس تحت بقه عشان يعلّي صوت نقيقه. | A frog puffs up a pouch under its mouth to make its croak louder. |
| `fact.cricket` | صرّار الليل بيطلع صوته بإنه يحكّ جناحاته في بعض، مش من بقه. | A cricket chirps by rubbing its wings together, not with its mouth. |
| `fact.bee` | النحلة بتنقل حبوب اللقاح من زهرة لزهرة، وبتعمل العسل في الخلية. | Bees carry pollen from flower to flower and make honey in their hive. |
| `fact.mosquito` | الطنين اللي بنسمعه من الناموسة هو صوت جناحاتها اللي بتضرب مئات المرات في الثانية. | The whine of a mosquito is the sound of its wings beating hundreds of times a second. |
| `fact.cicada` | الزيز من أعلى الحشرات صوتًا، وبيغني في الأيام الحر في الصيف. | The cicada is one of the loudest insects, and it sings on hot summer days. |
| `fact.dolphin` | الدولفين بيتنفس هوا زينا، فلازم يطلع على سطح المية عشان ياخد نفَس. | Dolphins breathe air like us, so they swim up to the surface to take a breath. |
| `fact.whale` | ذكور الحوت الأحدب بتغني أغاني طويلة تحت المية ممكن تفضل ساعات. | Male humpback whales sing long songs underwater that can go on for hours. |
| `fact.elephantseal` | ذكر فيل البحر عنده مناخير كبيرة زي الخرطوم بيستخدمها عشان يعلّي صوته. | A male elephant seal has a big trunk-like nose that makes its call much louder. |
| `fact.chimp` | الشمبانزي ذكي جدًا وبيستخدم العيدان كأدوات عشان يطلّع النمل من بيوته. | Chimpanzees are very clever and use sticks as tools to fish ants out of nests. |
| `fact.howler` | القرد العوّاء من أعلى الحيوانات صوتًا على الأرض، وصوته بيتسمع من كيلومترات. | Howler monkeys are among the loudest land animals; their calls carry for kilometres. |
| `fact.gibbon` | الجيبون بيتنطّط بين الشجر بدراعاته الطويلة، والعيلة بتغني مع بعض كل صبح. | Gibbons swing through trees on long arms, and families sing together every morning. |
| `fact.hyena` | الضبع المرقّط بيطلع صوت شبه الضحك لما يكون متوتر أو متحمس. | The spotted hyena makes a giggling sound when it is nervous or excited. |
| `fact.tiger` | كل نمر خطوطه مختلفة عن أي نمر تاني، زي بصمة الإيد عندنا. | Every tiger has its own stripe pattern, just like our fingerprints. |
| `fact.hippo` | فرس النهر بيقضي معظم النهار في المية عشان جلده ما يتحرقش من الشمس. | A hippo spends most of the day in water to keep its skin safe from the sun. |
| `fact.rattlesnake` | الأفعى الجرسية بتهزّ جرس في آخر ديلها عشان تحذّر اللي يقرّب منها. | A rattlesnake shakes the rattle at the end of its tail to warn others away. |
| `fact.swan` | البجعة بتختار شريك واحد وبيفضلوا مع بعض سنين طويلة. | Swans choose one partner and often stay together for many years. |
| `fact.crane` | طيور الكُركي بترقص وتنط في الهوا، وندائها عالي وبيتسمع من بعيد. | Cranes dance and leap in the air, and their trumpeting calls carry a long way. |
| `fact.penguin` | البطريق ما بيطيرش، لكنه سبّاح ماهر جدًا، وكل فرخ بيعرف صوت أبوه وأمه وسط الزحمة. | Penguins cannot fly but are superb swimmers, and each chick knows its parents' voices in a crowd. |
| `fact.gull` | النورس بيعيش جنب البحر وبياكل تقريبًا أي حاجة، وصوته عالي ومميز. | Seagulls live by the sea, eat almost anything and have loud, noisy calls. |
| `fact.elk` | ذكر الإلكة عنده قرون كبيرة بتتجدد كل سنة، وبيطلع صوت عالي زي الصفارة. | A male elk grows huge antlers every year and makes a loud whistling call called a bugle. |
| `fact.stork` | اللقلق تقريبًا ما بيطلعش صوت من حنجرته، وبدل كده بيطقطق بمنقاره. | The stork is almost silent; instead it makes a clattering sound with its beak. |
| `fact.fox` | ودان الثعلب حساسة جدًا لدرجة إنه بيسمع الفار وهو ماشي تحت التلج. | A fox's hearing is so good it can hear a mouse moving under the snow. |
| `fact.cheetah` | الفهد أسرع حيوان على الأرض، وبدل ما يزأر بيطلع صوت شبه زقزقة العصافير. | The cheetah is the fastest land animal, and instead of roaring it chirps like a bird. |
| `fact.giraffe` | الزرافة أطول حيوان في الدنيا، ورقبتها بتساعدها توصل لورق الشجر العالي. | The giraffe is the tallest animal in the world; its neck helps it reach high leaves. |
| `fact.zebra` | كل حمار وحشي ليه خطوط مختلفة، والخطوط بتلخبط الحيوانات المفترسة. | Every zebra has its own stripes, and the stripes confuse animals that hunt them. |
| `fact.rhino` | قرن وحيد القرن معمول من نفس المادة اللي معمولة منها ضوافرنا. | A rhino's horn is made of the same material as our fingernails. |
| `fact.camel` | الجمل بيخزّن الدهون في سنامه، ويقدر يستحمل أيام طويلة من غير مية. | A camel stores fat in its hump and can go many days without water. |
| `fact.fennec` | ودان الفنك الكبيرة بتساعده يسمع الفرايس وكمان بتطلّع الحرارة من جسمه. | The fennec's huge ears help it hear prey and also let heat escape from its body. |
| `fact.ostrich` | النعامة أكبر طائر في الدنيا، وما بتطيرش لكنها بتجري أسرع من الحصان. | The ostrich is the biggest bird. It cannot fly, but it runs faster than a horse. |
| `fact.kangaroo` | صغير الكنغر بيعيش في جراب على بطن أمه لحد ما يكبر. | A baby kangaroo lives in a pouch on its mother's belly until it grows bigger. |
| `fact.koala` | الكوالا بياكل ورق شجر الكافور تقريبًا بس، وبينام أغلب اليوم. | Koalas eat almost only eucalyptus leaves and sleep most of the day. |
| `fact.panda` | الباندا بتقضي معظم يومها في أكل البامبو، ممكن تاكل منه أكتر من 12 كيلو في اليوم. | Pandas spend most of the day eating bamboo, more than 12 kg of it a day. |
| `fact.gorilla` | الغوريلا أكبر القرود، وبتخبط على صدرها عشان تبيّن قوتها. | Gorillas are the largest apes, and they beat their chests to show how strong they are. |
| `fact.bear` | الدب البني بياكل كتير في الخريف، وبعدين بينام طول الشتا في جحره. | Brown bears eat a lot in autumn, then sleep through the winter in a den. |
| `fact.polarbear` | جلد الدب القطبي أسود تحت الفرو الأبيض، وده بيساعده يمتص دفا الشمس. | Under its white fur, a polar bear's skin is black, which helps it soak up the sun's warmth. |
| `fact.walrus` | الفظ بيستخدم نابه الطويل عشان يشدّ نفسه ويطلع على الجليد. | A walrus uses its long tusks to pull itself up onto the ice. |
| `fact.turtle` | أنثى السلحفاة البحرية بترجع لنفس الشط اللي اتولدت فيه عشان تحط بيضها في الرمل. | A female sea turtle returns to the beach where she hatched to lay her eggs in the sand. |
| `fact.crocodile` | تمساح النيل بيقدر يفضل تحت المية أكتر من ساعة من غير ما يتنفس. | A Nile crocodile can stay underwater for more than an hour without breathing. |
| `fact.hedgehog` | القنفذ بيكوّر نفسه زي الكورة لما يخاف، فالأشواك بتحميه. | A hedgehog rolls into a ball when scared, so its spines protect it. |
| `fact.squirrel` | السنجاب بيدفن البندق والبذور عشان ياكلها في الشتا. | Squirrels bury nuts and seeds to eat later in the winter. |
| `fact.llama` | اللاما أصلها من جبال أمريكا الجنوبية، وبتطلع صوت همهمة ناعمة، ولما تتضايق ممكن تِتِف! | Llamas come from the mountains of South America. They hum softly, and when annoyed they may spit! |
| `fact.seal` | كلب البحر بيعوم بسرعة تحت المية ويقدر يكتم نَفَسه حوالي نص ساعة، وبيستريح على الصخور جنب الشط. | Seals are fast swimmers that can hold their breath for about half an hour, and they rest on rocks by the shore. |
| `fact.buffalo` | الجاموس بيحب ينزل في المية والطين عشان يبرّد جسمه، ومن لبنه بيتعمل جبن وزبدة كتير. | Water buffalo love wallowing in water and mud to keep cool, and their milk makes lots of cheese and butter. |
| `fact.bat` | الخفاش هو الحيوان الثديي الوحيد اللي بيطير بجد، وبيلاقي طريقه في الضلمة بالصدى: بيطلع أصوات ويسمع رجوعها. | Bats are the only mammals that can truly fly, and many find their way in the dark by echolocation. |
