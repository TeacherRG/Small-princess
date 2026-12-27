// Пересказ книги и словарь для каждой планеты. pages: страницы → абзацы; абзацы трёх языков соответствуют друг другу.
// Порядок слов в vocab важен: индекс хранится в сохранении.
export const bookExcerpts = {
    b612: {
        ru: {
            chapter: 'Главы V–IX • Астероид Б-612',
            title: 'Утро на маленькой планете',
            pages: [
                [
                    'Маленький принц жил на крошечной планете, чуть больше дома. Взрослые называли её астероид Б-612, а он говорил просто: «Мой дом».',
                    'Каждое утро он умывался, а потом сразу приводил в порядок свою планету. Такое у него было твёрдое правило.',
                    'На планете стояли три вулкана, и Принц аккуратно их чистил. Чистый вулкан горит ровно и тихо, и на нём удобно разогревать завтрак.'
                ],
                [
                    'Но в земле прятались опасные семена баобабов. Сначала баобаб совсем не страшный: он похож на маленький нежный кустик.',
                    'Если его не заметить, он вырастет огромным, и корни разорвут планету на части. Поэтому выпалывать ростки нужно каждый день.',
                    '«Это скучная работа, но совсем не трудная», — говорил Принц. Он знал: с бедой легче справиться, пока она маленькая.'
                ],
                [
                    'Однажды из незнакомого семечка появился бутон. Принц долго ждал, и на рассвете раскрылся цветок. Это была Роза, и он никогда не видел никого прекраснее.',
                    'Роза была немного капризной: просила воды и боялась ветра. Принц поливал её, а на ночь укрывал стеклянным колпаком.',
                    'Позже он понял: важны не слова Розы, а то, что она делала. Она дарила ему свой аромат, и на всей планете становилось светло.'
                ]
            ]
        },
        he: {
            chapter: 'פרקים ה׳–ט׳ • אסטרואיד B-612',
            title: 'בוקר על כוכב קטן',
            pages: [
                [
                    'הנסיך הקטן גר על כוכב לכת זעיר, גדול רק במעט מבית. המבוגרים קראו לו אסטרואיד, אבל הנסיך אמר פשוט: ״הבית שלי״.',
                    'בכל בוקר הוא התרחץ, ומיד אחר כך סידר את הכוכב שלו. זה היה הכלל הקבוע שלו.',
                    'על הכוכב היו שלושה הרי געש, והנסיך ניקה אותם בזהירות. הר געש נקי בוער בשקט, ונוח לחמם עליו ארוחת בוקר.'
                ],
                [
                    'אבל באדמה הסתתרו זרעים מסוכנים של באובבים. בהתחלה באובב בכלל לא מפחיד: הוא דומה לשיח קטן ועדין.',
                    'אם לא שמים לב אליו, הוא גדל ונעשה ענק, והשורשים שלו מפוררים את הכוכב. לכן צריך לעקור את הנבטים בכל יום.',
                    '״זו עבודה משעממת, אבל ממש לא קשה״, אמר הנסיך. הוא ידע שקל יותר לפתור בעיה כשהיא עוד קטנה.'
                ],
                [
                    'יום אחד צמח ניצן מזרע לא מוכר. הנסיך חיכה זמן רב, ועם שחר נפתח פרח. זה היה הוורד, והנסיך לא ראה מעולם פרח יפה ממנו.',
                    'הוורד היה קצת מפונק: הוא ביקש מים ופחד מן הרוח. הנסיך השקה אותו, ובלילה כיסה אותו בפעמון זכוכית.',
                    'אחר כך הנסיך הבין: חשוב לא מה שהוורד אמר, אלא מה שהוא עשה. הוא נתן לו את הריח הטוב שלו, וכל הכוכב התמלא באור.'
                ]
            ]
        },
        en: {
            chapter: 'Chapters V–IX • Asteroid B-612',
            title: 'Morning on a Little Planet',
            pages: [
                [
                    'The Little Prince lived on a tiny planet, only a little bigger than a house. Grown-ups called it Asteroid B-612, but he simply said, “My home.”',
                    'Every morning he washed, and then he tidied up his planet right away. That was his firm rule.',
                    'There were three volcanoes on the planet, and the Prince cleaned them carefully. A clean volcano burns gently and quietly, and it is handy for warming up breakfast.'
                ],
                [
                    'But dangerous baobab seeds were hiding in the soil. At first a baobab is not scary at all: it looks like a small, tender bush.',
                    'If nobody notices it, it grows huge, and its roots break the planet apart. That is why the sprouts must be pulled up every day.',
                    '“It is dull work, but not hard at all,” said the Prince. He knew that trouble is easier to deal with while it is still small.'
                ],
                [
                    'One day a bud grew from an unknown seed. The Prince waited a long time, and at dawn a flower opened. It was the Rose, and he had never seen anyone more beautiful.',
                    'The Rose was a little fussy: she asked for water and was afraid of the wind. The Prince watered her and covered her with a glass dome at night.',
                    'Later he understood that what mattered was not what the Rose said, but what she did. She gave him her sweet scent, and the whole planet grew brighter.'
                ]
            ]
        },
        vocab: [
            { ru: 'Роза', he: 'ורד', en: 'Rose' },
            { ru: 'Баобаб', he: 'באובב', en: 'Baobab' },
            { ru: 'Планета', he: 'כוכב לכת', en: 'Planet' },
            { ru: 'Утро', he: 'בוקר', en: 'Morning' },
            { ru: 'Вода', he: 'מים', en: 'Water' },
            { ru: 'Цветок', he: 'פרח', en: 'Flower' },
            { ru: 'Ветер', he: 'רוח', en: 'Wind' },
            { ru: 'Вулкан', he: 'הר געש', en: 'Volcano' }
        ]
    },
    fox: {
        ru: {
            chapter: 'Глава XXI • Планета Земля',
            title: 'Секрет Лиса',
            pages: [
                [
                    'На Земле Маленькому принцу стало одиноко. Он лёг в траву и загрустил. И вдруг под яблоней, где лежало спелое яблоко, кто-то сказал: «Здравствуй!» Это был Лис.',
                    '«Поиграй со мной», — попросил Принц. «Не могу, — ответил Лис. — Я не приручён».',
                    '«А что значит „приручить“?» — «Это значит стать друг другу родными. Пока ты для меня просто мальчик, а я для тебя просто лис. Но если ты меня приручишь, мы будем нужны друг другу».'
                ],
                [
                    '«Что же мне делать?» — «Нужно терпение, — сказал Лис. — Сядь вон там, поодаль, и молчи. Тишина иногда говорит больше, чем слова».',
                    '«А завтра сядь на один шаг ближе. И послезавтра ещё на один». Так Принц и делал, день за днём.',
                    '«Приходи всегда в одно и то же время, — попросил Лис. — Если ты придёшь в четыре часа, я уже с трёх начну радоваться».'
                ],
                [
                    'Так у Принца появился друг. А когда пришла пора прощаться, Лис сказал: «Видишь пшеницу? Она золотая, как твои волосы. Теперь я буду смотреть на неё и вспоминать тебя».',
                    '«Вот мой секрет, он очень простой. Самое важное невидимо для глаз. Его можно разглядеть, только если смотрит сердце».',
                    '«Помни: ты отвечаешь за тех, кого приручил». — «Я отвечаю за мою Розу», — повторил Принц, чтобы никогда этого не забыть.'
                ]
            ]
        },
        he: {
            chapter: 'פרק כ״א • כדור הארץ',
            title: 'סודו של השועל',
            pages: [
                [
                    'על כדור הארץ הנסיך הקטן הרגיש בודד. הוא שכב על הדשא והיה עצוב. פתאום, מתחת לעץ שנפל ממנו תפוח בשל, מישהו אמר: ״שלום!״ זה היה שועל.',
                    '״בוא תשחק איתי״, ביקש הנסיך. ״אני לא יכול״, ענה השועל. ״אני לא מאולף״.',
                    '״ומה פירוש לאלף?״ ״זה להיעשות קרובים זה לזה. בינתיים אתה בשבילי סתם ילד, ואני בשבילך סתם שועל. אבל אם תאלף אותי, נהיה נחוצים זה לזה״.'
                ],
                [
                    '״מה עליי לעשות?״ ״צריך סבלנות״, אמר השועל. ״שב שם, קצת רחוק, ואל תדבר. לפעמים שקט אומר יותר ממילים״.',
                    '״ומחר תתקרב עוד צעד אחד. ומחרתיים עוד אחד״. וכך עשה הנסיך, יום אחרי יום.',
                    '״תבוא תמיד באותה שעה״, ביקש השועל. ״אם תבוא בארבע, כבר משלוש אתחיל לשמוח״.'
                ],
                [
                    'וכך היה לנסיך חבר. וכשהגיע הזמן להיפרד, אמר השועל: ״אתה רואה את שדה החיטה? הוא זהוב כמו השיער שלך. מעכשיו אביט בו ואיזכר בך״.',
                    '״הנה הסוד שלי, והוא פשוט מאוד. הדברים החשובים באמת סמויים מן העין. רק הלב יכול לראות אותם״.',
                    '״זכור: אתה אחראי למי שאילפת״. ״אני אחראי לוורד שלי״, חזר הנסיך על המילים, כדי שלא ישכח אותן לעולם.'
                ]
            ]
        },
        en: {
            chapter: 'Chapter XXI • Planet Earth',
            title: 'The Fox’s Secret',
            pages: [
                [
                    'On Earth the Little Prince felt lonely. He lay down in the grass and was sad. Suddenly, under a tree where a ripe apple had fallen, someone said, “Hello!” It was a fox.',
                    '“Come and play with me,” said the Prince. “I cannot,” answered the Fox. “I am not tame.”',
                    '“What does it mean, to tame?” “It means to become close to each other. For now you are just a boy to me, and I am just a fox to you. But if you tame me, we will need each other.”'
                ],
                [
                    '“What must I do?” “You need patience,” said the Fox. “Sit over there, a little way off, and do not speak. Sometimes silence says more than words.”',
                    '“Tomorrow sit one step closer. And the day after, one more.” And that is what the Prince did, day after day.',
                    '“Always come at the same time,” asked the Fox. “If you come at four o’clock, I will start to be happy at three.”'
                ],
                [
                    'And so the Prince had a friend. When it was time to say goodbye, the Fox said, “Do you see the wheat? It is golden, like your hair. Now I will look at it and remember you.”',
                    '“Here is my secret, and it is very simple. What matters most is invisible to the eyes. You can see it only with your heart.”',
                    '“Remember: you are responsible for those you have tamed.” “I am responsible for my Rose,” repeated the Prince, so that he would never forget it.'
                ]
            ]
        },
        vocab: [
            { ru: 'Лис', he: 'שועל', en: 'Fox' },
            { ru: 'Друг', he: 'חבר', en: 'Friend' },
            { ru: 'Сердце', he: 'לב', en: 'Heart' },
            { ru: 'Терпение', he: 'סבלנות', en: 'Patience' },
            { ru: 'Пшеница', he: 'חיטה', en: 'Wheat' },
            { ru: 'Яблоко', he: 'תפוח', en: 'Apple' },
            { ru: 'Шаг', he: 'צעד', en: 'Step' },
            { ru: 'Тишина', he: 'שקט', en: 'Silence' }
        ]
    },
    lamplighter: {
        ru: {
            chapter: 'Глава XIV • Планета Фонарщика',
            title: 'Прекрасная работа',
            pages: [
                [
                    'Эта планета была самой маленькой из всех. На ней помещались только один фонарь и один Фонарщик.',
                    '«Доброе утро! Почему ты погасил фонарь?» — спросил Принц. «Таков уговор. Доброе утро», — ответил Фонарщик. И тут же зажёг его снова: «Добрый вечер!»',
                    'Когда-то всё было просто: вечером он зажигал фонарь, утром гасил, а ночью крепко спал. Но планета вертелась всё быстрее, а уговор остался прежним.'
                ],
                [
                    'Теперь целые сутки длились одну минуту. Выглядывало солнце, за ним спешила луна, и не успеешь моргнуть, как снова рассвет.',
                    'Фонарщик жил в ритме своей планеты: зажёг, погасил, зажёг, погасил. Он очень устал, но держал слово.',
                    '«Когда он зажигает фонарь, будто рождается новая звезда или цветок, — подумал Принц. — А когда гасит, они засыпают. Это полезная работа, потому что она красивая».'
                ],
                [
                    'Принцу захотелось помочь: «Твоя планета такая маленькая! Иди не спеша вслед за солнцем, и день будет длиться столько, сколько ты захочешь».',
                    '«Спасибо, — вздохнул Фонарщик. — Только больше всего на свете я люблю спать». И он снова потянулся к фонарю.',
                    '«Он заботится не только о себе, — думал Принц, улетая. — С ним я мог бы подружиться». Далёкий огонёк мигал ему вслед, а звёзды звенели, как колокольчики.'
                ]
            ]
        },
        he: {
            chapter: 'פרק י״ד • כוכב מדליק הפנסים',
            title: 'עבודה נפלאה',
            pages: [
                [
                    'הכוכב הזה היה הקטן מכולם. היה בו מקום רק לפנס אחד ולמדליק פנסים אחד.',
                    '״בוקר טוב! למה כיבית את הפנס?״ שאל הנסיך. ״כך סוכם. בוקר טוב״, ענה מדליק הפנסים. ומיד הדליק אותו שוב: ״ערב טוב!״',
                    'פעם הכול היה פשוט: בערב הוא הדליק את הפנס, בבוקר כיבה, ובלילה ישן היטב. אבל הכוכב הסתובב מהר יותר ויותר, וההסכם לא השתנה.'
                ],
                [
                    'עכשיו יממה שלמה נמשכה דקה אחת. השמש הציצה, הירח מיהר אחריה, ולפני שמספיקים למצמץ, שוב עולה השחר.',
                    'מדליק הפנסים חי לפי הקצב של הכוכב שלו: הדליק, כיבה, הדליק, כיבה. הוא היה עייף מאוד, אבל קיים את ההבטחה.',
                    '״כשהוא מדליק את הפנס, כאילו נולד כוכב חדש או פרח״, חשב הנסיך. ״וכשהוא מכבה, הם נרדמים. זו עבודה מועילה, כי היא יפה״.'
                ],
                [
                    'הנסיך רצה לעזור: ״הכוכב שלך קטן כל כך! לך לאט אחרי השמש, והיום יימשך כמה שתרצה״.',
                    '״תודה״, נאנח מדליק הפנסים. ״אבל יותר מכול אני אוהב לישון״. והוא שוב הושיט יד אל הפנס.',
                    '״הוא דואג לא רק לעצמו״, חשב הנסיך כשהמשיך בדרכו. ״איתו הייתי יכול להתיידד״. אור קטן הבהב לו מרחוק, והכוכבים צלצלו כמו פעמון.'
                ]
            ]
        },
        en: {
            chapter: 'Chapter XIV • The Lamplighter',
            title: 'A Beautiful Job',
            pages: [
                [
                    'This planet was the smallest of all. There was only room for one lamp and one lamplighter.',
                    '“Good morning! Why did you put out the lamp?” asked the Prince. “That is the agreement. Good morning,” said the Lamplighter. And he lit it again at once. “Good evening!”',
                    'Once it had all been simple: he lit the lamp in the evening, put it out in the morning and slept soundly at night. But the planet spun faster and faster, and the agreement stayed the same.'
                ],
                [
                    'Now a whole day lasted just one minute. The sun peeped out, the moon hurried after it, and before you could blink it was dawn again.',
                    'The Lamplighter lived by the rhythm of his planet: light it, put it out, light it, put it out. He was very tired, but he kept his word.',
                    '“When he lights the lamp, it is as if a new star or a flower is born,” thought the Prince. “When he puts it out, they fall asleep. It is useful work because it is beautiful.”'
                ],
                [
                    'The Prince wanted to help. “Your planet is so small! Walk slowly after the sun, and the day will last as long as you like.”',
                    '“Thank you,” sighed the Lamplighter. “But what I love most in the world is sleeping.” And he reached for the lamp again.',
                    '“He does not care only about himself,” thought the Prince as he flew away. “I could be friends with him.” A little light blinked after him, and every star rang like a bell.'
                ]
            ]
        },
        vocab: [
            { ru: 'Фонарь', he: 'פנס', en: 'Lamp' },
            { ru: 'Ночь', he: 'לילה', en: 'Night' },
            { ru: 'Рассвет', he: 'שחר', en: 'Dawn' },
            { ru: 'Звезда', he: 'כוכב', en: 'Star' },
            { ru: 'Солнце', he: 'שמש', en: 'Sun' },
            { ru: 'Луна', he: 'ירח', en: 'Moon' },
            { ru: 'Ритм', he: 'קצב', en: 'Rhythm' },
            { ru: 'Колокольчик', he: 'פעמון', en: 'Bell' }
        ]
    },
    king: {
        ru: {
            chapter: 'Глава X • Планета Короля',
            title: 'Разумные приказы',
            pages: [
                [
                    'Маленький принц прилетел на планету, где жил Король. Он сидел на простом, но величественном троне, а его мантия закрывала почти всю планету.',
                    '«А, вот и подданный!» — обрадовался Король. Принц удивился: ведь они никогда раньше не встречались.',
                    'Принц устал с дороги и зевнул. «При мне зевать нельзя!» — «Но я не могу удержаться». — «Тогда я приказываю тебе зевать», — решил Король и поправил корону.'
                ],
                [
                    'Король любил, чтобы его слушались. Но он был добрым, и каждый его приказ был разумным.',
                    '«Вот тебе загадка, — сказал Король. — Если я велю генералу превратиться в чайку, а он не сможет, кто будет виноват?»',
                    '«Вы, Ваше Величество». Королю понравился этот ответ. «Верно! Просить можно только о том, что человек в силах сделать. В этом и есть мудрость».'
                ],
                [
                    '«Я так люблю закаты, — сказал Принц. — Прикажите, пожалуйста, солнцу зайти». — «Будет тебе закат, — пообещал Король. — Только подождём подходящего часа».',
                    'Он полистал большой календарь: «Это случится сегодня вечером. Вот увидишь, как точно солнце меня послушается!»',
                    'Когда Принц собрался в путь, Король сказал ему: «Судить себя гораздо труднее, чем других. Если сумеешь судить себя честно, ты по-настоящему мудр».'
                ]
            ]
        },
        he: {
            chapter: 'פרק י׳ • כוכב המלך',
            title: 'פקודות הגיוניות',
            pages: [
                [
                    'הנסיך הקטן הגיע אל כוכב שבו גר מלך. המלך ישב על כס פשוט אבל מפואר, והגלימה שלו כיסתה כמעט את כל הכוכב.',
                    '״הנה בא נתין!״ שמח המלך. הנסיך התפלא, כי הם מעולם לא נפגשו.',
                    'הנסיך היה עייף מן הדרך ופיהק. ״אסור לפהק לידי!״ ״אבל אני לא מצליח להתאפק״. ״אם כך, אני פוקד עליך לפהק״, החליט המלך ויישר את הכתר.'
                ],
                [
                    'המלך אהב שמקשיבים לו. אבל הוא היה טוב לב, וכל פקודה שלו הייתה הגיונית.',
                    '״הנה חידה בשבילך״, אמר המלך. ״אם אצווה על גנרל להפוך לשחף, והוא לא יצליח, מי יהיה אשם?״',
                    '״אתה, הוד מלכותך״. התשובה מצאה חן בעיני המלך. ״נכון! מותר לבקש רק את מה שהאחר מסוגל לעשות. זאת חוכמה״.'
                ],
                [
                    '״אני כל כך אוהב לראות שקיעה״, אמר הנסיך. ״בבקשה, תצווה על השמש לשקוע״. ״תהיה לך שקיעה״, הבטיח המלך. ״רק נחכה לשעה המתאימה״.',
                    'הוא דפדף בלוח שנה גדול: ״זה יקרה היום בערב. עוד תראה איך השמש מקשיבה לי בדיוק!״',
                    'כשהנסיך התכונן לצאת לדרך, אמר לו המלך: ״קשה הרבה יותר לשפוט את עצמך מאשר לשפוט אחרים. אם תצליח לשפוט את עצמך ביושר, אתה חכם באמת״.'
                ]
            ]
        },
        en: {
            chapter: 'Chapter X • The King’s Planet',
            title: 'Reasonable Orders',
            pages: [
                [
                    'The Little Prince came to a planet where a King lived. He sat on a simple but majestic throne, and his robe covered almost the whole planet.',
                    '“Ah, here is a subject!” said the King happily. The Prince was surprised, because they had never met before.',
                    'The Prince was tired from his journey, and he yawned. “No yawning in front of me!” “But I cannot help it.” “Then I order you to yawn,” the King decided, and he straightened his crown.'
                ],
                [
                    'The King liked to be obeyed. But he was kind, and every order he gave was a reasonable one.',
                    '“Here is a riddle for you,” said the King. “If I tell a general to turn into a seagull and he cannot do it, whose fault is it?”',
                    '“Yours, Your Majesty.” The King liked this answer. “Right! We may ask people only for what they are able to do. That is wisdom.”'
                ],
                [
                    '“I love watching the sunset,” said the Prince. “Please order the sun to go down.” “You shall have your sunset,” promised the King. “We will just wait for the right hour.”',
                    'He looked through a big calendar. “It will happen this evening. You will see how exactly the sun obeys me!”',
                    'When the Prince got ready to leave, the King told him, “It is much harder to judge yourself than to judge others. If you can judge yourself honestly, you are truly wise.”'
                ]
            ]
        },
        vocab: [
            { ru: 'Король', he: 'מלך', en: 'King' },
            { ru: 'Корона', he: 'כתר', en: 'Crown' },
            { ru: 'Приказ', he: 'פקודה', en: 'Order' },
            { ru: 'Мудрость', he: 'חוכמה', en: 'Wisdom' },
            { ru: 'Загадка', he: 'חידה', en: 'Riddle' },
            { ru: 'Ответ', he: 'תשובה', en: 'Answer' },
            { ru: 'Закат', he: 'שקיעה', en: 'Sunset' },
            { ru: 'Трон', he: 'כס', en: 'Throne' }
        ]
    },
    businessman: {
        ru: {
            chapter: 'Глава XIII • Планета Делового человека',
            title: 'Звёзды, которые нельзя положить в ящик',
            pages: [
                [
                    'На этой планете жил Деловой человек. Он был так занят, что даже не поднял головы, когда к нему пришёл гость.',
                    '«Три да два — пять, пять да семь — двенадцать… Уф! Всего пятьсот один миллион!» Он умел только считать, и каждое новое число было длиннее прежнего.',
                    '«Пятьсот один миллион чего?» — спросил Принц. Если уж он задавал вопрос, то всегда ждал ответа. «Маленьких золотых огоньков, от которых светится небо».'
                ],
                [
                    '«А, это звёзды! И что ты с ними делаешь?» — «Ничего. Они мои. Я пишу на бумажке, сколько их, кладу её в ящик и запираю на ключ».',
                    '«И это всё?» — «Этого достаточно», — важно ответил Деловой человек.',
                    'Принц задумался. Яблоки можно сложить в корзину, шарф можно повязать на шею. А звезду с неба не снимешь и с собой не унесёшь.'
                ],
                [
                    '«У меня есть Роза, и я каждый день её поливаю, — сказал Принц. — У меня есть вулканы, и я их чищу. Им хорошо от того, что я рядом. А звёздам от тебя есть польза?»',
                    'Деловой человек открыл рот, но не нашёл, что сказать. Об этом он ни разу не подумал.',
                    'А звёзды сияли для всех сразу. Их свет нельзя запереть. Зато можно поднять голову, посмотреть вверх и почувствовать тепло.'
                ]
            ]
        },
        he: {
            chapter: 'פרק י״ג • כוכב איש העסקים',
            title: 'כוכבים שאי אפשר לנעול במגירה',
            pages: [
                [
                    'על הכוכב הזה גר איש עסקים. הוא היה עסוק כל כך, שאפילו לא הרים את הראש כשהגיע אורח.',
                    '״שלוש ועוד שתיים הם חמש, חמש ועוד שבע הם שתים עשרה… אוף! בסך הכול חמש מאות ואחד מיליון!״ הוא ידע רק לספור, וכל מספר חדש היה ארוך מן הקודם.',
                    '״חמש מאות ואחד מיליון של מה?״ שאל הנסיך. כשהוא שאל שאלה, הוא תמיד חיכה לתשובה. ״של אורות זהב קטנים שמאירים את השמיים״.'
                ],
                [
                    '״אה, אלה כוכבים! ומה אתה עושה איתם?״ ״שום דבר. הם שלי. אני כותב על פתק כמה יש, שם אותו במגירה ונועל במפתח״.',
                    '״וזה הכול?״ ״זה מספיק״, ענה איש העסקים בחשיבות.',
                    'הנסיך חשב. תפוחים אפשר לאסוף אל תוך סל, וצעיף אפשר לכרוך סביב הצוואר. אבל כוכב אי אפשר להוריד מן השמיים ולקחת הביתה.'
                ],
                [
                    '״יש לי ורד, ואני משקה אותו בכל יום״, אמר הנסיך. ״יש לי הרי געש, ואני מנקה אותם. טוב להם שאני לידם. ומה טוב לכוכבים בזכותך?״',
                    'איש העסקים פתח את הפה, אבל לא מצא מה לומר. על זה הוא לא חשב אף פעם.',
                    'והכוכבים זרחו לכולם יחד. את האור שלהם אי אפשר לנעול. אבל אפשר להרים את הראש, להביט למעלה ולהרגיש חום בלב.'
                ]
            ]
        },
        en: {
            chapter: 'Chapter XIII • The Businessman',
            title: 'Stars You Cannot Lock in a Drawer',
            pages: [
                [
                    'On this planet lived a businessman. He was so busy that he did not even raise his head when a visitor came.',
                    '“Three and two make five, five and seven make twelve… Phew! Five hundred and one million in all!” All he could do was count, and each new number was longer than the last.',
                    '“Five hundred and one million what?” asked the Prince. When he asked a question, he always waited for the answer. “Little golden lights that make the sky shine.”'
                ],
                [
                    '“Oh, those are stars! And what do you do with them?” “Nothing. They are mine. I write down how many there are, put the paper in a drawer and lock it with a key.”',
                    '“And that is all?” “That is enough,” said the businessman importantly.',
                    'The Prince thought about it. You can gather apples in a basket, and you can tie a scarf around your neck. But you cannot take a star down from the sky and carry it home.'
                ],
                [
                    '“I have a Rose, and I water her every day,” said the Prince. “I have volcanoes, and I clean them. They are glad that I am near. But what good do you do for the stars?”',
                    'The businessman opened his mouth, but he found nothing to say. He had never thought about that.',
                    'And the stars went on shining for everyone at once. Their light cannot be locked away. But you can raise your head, look up and feel their warmth.'
                ]
            ]
        },
        vocab: [
            { ru: 'Считать', he: 'לספור', en: 'Count' },
            { ru: 'Небо', he: 'שמיים', en: 'Sky' },
            { ru: 'Свет', he: 'אור', en: 'Light' },
            { ru: 'Тепло', he: 'חום', en: 'Warmth' },
            { ru: 'Число', he: 'מספר', en: 'Number' },
            { ru: 'Корзина', he: 'סל', en: 'Basket' },
            { ru: 'Ящик', he: 'מגירה', en: 'Drawer' },
            { ru: 'Ключ', he: 'מפתח', en: 'Key' }
        ]
    }
};
