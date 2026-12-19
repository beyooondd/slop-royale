// IDs are persisted in saves and in duel logs. Append new cards at the end.
const additions=[
 {name:'Броня',job:'Защитник',skill:'Держим строй',info:'При выходе блокирует до 340 урона. Ульта даёт союзникам в радиусе 3 м щит на 270 урона.',hp:1460,dmg:133,range:1.18,speed:.78,rate:1.18,cost:4,tone:0x97eb86},
 {name:'Сигма',job:'Дуэлянт',skill:'Расстегнул куртку',info:'После 2 м разбега первый удар в 1,6 раза сильнее. Ульта — рывок к ближайшей цели на линии и 385 урона.',hp:980,dmg:158,range:1.24,speed:1.48,rate:.99,cost:3,tone:0x689bff},
 {name:'Шейх',job:'Маг песка',skill:'Суховей',info:'Обычные атаки замедляют бойца на 0,55 с. Ульта стягивает врагов в радиусе 2,5 м к цели и наносит 245 урона.',hp:770,dmg:104,range:2.86,speed:.9,rate:1.18,cost:3,tone:0xff586f},
 {name:'Братья',job:'Дуэт поддержки',skill:'Брат за брата',info:'Младший каждые 3 с лечит раненого союзника рядом на 95. Ульта лечит отряд в радиусе 3 м на 340 и ускоряет на 3 с.',hp:1210,dmg:118,range:2.52,speed:.98,rate:1.12,cost:4,tone:0xffb644},
 {name:'Ауф-волк',job:'Лидер стаи',skill:'Ночной вой',info:'Рядом с союзником бьёт на 25% сильнее. Вой ускоряет стаю на линии на 4 с и оглушает бойцов в радиусе 2 м на 1 с.',hp:1160,dmg:144,range:1.23,speed:1.46,rate:.86,cost:4,tone:0x88ddff},
 {name:'Вор в законе',siege:true,job:'Налётчик',skill:'Общак',info:'Бежит к постройкам. При первом попадании по башне крадёт до 1 энергии. Ульта — 350 урона ближайшей башне на линии и щит на 250.',hp:1050,dmg:165,range:1.01,speed:1.62,rate:1.15,cost:4,tone:0xbe81ff},
 {name:'Капибара',job:'Танк',skill:'Полный чилл',info:'Каждый третий удар задевает соседних врагов на 90. Ульта восстанавливает 410 здоровья и замедляет врагов рядом на 3 с.',hp:2140,dmg:147,range:1.2,speed:.69,rate:1.39,cost:5,tone:0xff9c39},
 {name:'Гусь',job:'Задира',skill:'Га-га-га!',info:'При выходе отвлекает ближайших бойцов на 2 с. Крик наносит 180 урона в радиусе 2 м и отбрасывает бойцов.',hp:560,dmg:79,range:1.09,speed:1.72,rate:.81,cost:2,tone:0x52f7cc},
 {name:'Разряд',job:'Заклинание',skill:'Короткое замыкание',info:'Мгновенный удар по области. Оглушает на 0,85 с и прерывает замах. По башням проходит 30% урона.',radius:1.85,dmg:168,cost:2,tone:0x65eaff},
 {name:'Метеор',job:'Заклинание',skill:'С орбиты',info:'Через 0,8 с взрывается в выбранной точке и отбрасывает бойцов. По башням проходит 30% урона.',radius:2.08,dmg:456,cost:4,tone:0xff6336},
 {name:'Метель',job:'Заклинание',skill:'Минус тридцать',info:'Четыре волны за 3 с. Каждая замедляет на 1,2 с и наносит урон. По башням проходит 30% урона.',radius:2.45,dmg:67,cost:3,tone:0x89baff},
 {name:'Ларёк',job:'Постройка',skill:'Счастливые часы',info:'Стоит 20 с. Отвлекает Вора и стреляет по бойцам в радиусе 3,6 м. Ульта ускоряет стрельбу вдвое на 4 с.',hp:1060,dmg:106,range:3.6,speed:0,rate:1.05,cost:3,tone:0x3adfbc,stationary:true,lifetime:20},
 {name:'Котобанда',job:'Отряд ×3',skill:'Делим район',info:'Три кота в худи. В центре отряд разделяется между двумя мостами. Хороши в окружении, боятся урона по площади.',count:3,hp:214,dmg:68,range:.74,speed:1.52,rate:.87,cost:2,tone:0xc573ff},
 {name:'Шлёпа',job:'Боксёр',skill:'Большой шлёп',info:'После разгона в 2 м прыгает на цель с ударом по площади. Ульта наносит 365 урона по кругу и отбрасывает врагов.',hp:1450,dmg:213,range:1.08,speed:1.09,rate:1.36,cost:4,tone:0xffaa42},
 {name:'Голуби',job:'Стая ×4',skill:'Без билета',info:'Четыре голубя перелетают реку. Клюют наземные и воздушные цели. Берегитесь цепной молнии и Разряда.',count:4,flying:true,hp:152,dmg:58,range:.84,speed:1.65,rate:.94,cost:3,tone:0x82d9ff},
 {name:'Хомяк',job:'Таран',skill:'Полный газ',info:'Катится к постройкам. После 2 м разгона таран вдвое сильнее. При ударе или поломке колеса хомяк продолжает бой пешком.',siege:true,hp:1250,dmg:316,range:.95,speed:1.87,rate:1.3,cost:4,tone:0xffb635},
 {name:'Пельмень',job:'Ледяной дух',skill:'Из морозилки',info:'Один прыжок и хлопок. Замораживает наземных и воздушных врагов в радиусе 1,45 м на 1 с.',hp:221,dmg:112,range:1.55,speed:1.91,rate:1,cost:1,tone:0x5cdaf6},
 {name:'Пингвин',job:'Электрик',skill:'Замыкание',info:'Цепь переходит ещё на две цели, теряя 25% силы за скачок. Ульта бьёт до пяти целей на 210 и оглушает на 0,8 с.',hp:948,dmg:121,range:2.96,speed:.95,rate:1.25,cost:4,tone:0xffed67},
 {name:'Вышка',job:'Постройка',skill:'Перегрев',info:'На 22 с. Луч на одной цели разгоняется от 36 до 216 урона за импульс. Оглушение и смена цели сбрасывают мощность.',stationary:true,lifetime:22,hp:1220,dmg:36,range:3.85,speed:0,rate:.46,cost:4,tone:0xff555c},
 {name:'Коробка',job:'Питомник',skill:'Котопровод',info:'Каждые 6 с выпускает двух котов. За 19 с успевает выпустить четыре пары. При разрушении выходит ещё один кот.',stationary:true,lifetime:19,hp:980,dmg:68,range:0,speed:0,rate:6,cost:4,tone:0xe49044},
 {name:'Воронка',job:'Заклинание',skill:'Пылесос',info:'Стягивает отряд врага в одну точку за 1,4 с. Наносит урон тремя волнами. Подготовьте удар по площади.',radius:2.66,dmg:49,cost:3,tone:0xb885ff},
 {name:'Дискач',job:'Заклинание',skill:'На басах',info:'Пять секунд музыка ускоряет бег и атаки союзников на 42%. Башни не танцуют. Сильнейшее ускорение заменяет остальные.',radius:2.42,dmg:0,cost:2,tone:0xff45c2},
 {name:'Посылка',job:'Десант ×3',skill:'Кот с доставкой',info:'Через 1,6 с ящик падает в выбранную точку, отбрасывает бойцов и выпускает трёх котов. Можно бросить за башню.',radius:1.26,dmg:94,cost:4,tone:0xff9343},
]
export const roster=[
 {name:'Ван Лин',playerOnly:true,job:'Мечник',skill:'Небесный разлом',info:'Волна наносит 460 урона вперёд и оглушает на 0,65 с. Каждый третий удар ×1,6. При 30% здоровья один раз получает щит на 380.',hp:1990,dmg:215,range:1.39,speed:1.08,rate:1.04,cost:6,tone:0x5dcfff,hair:0x272339,robe:0x242f6a,eye:0xcd1026},
 {name:'Ая',splash:.82,job:'Чародейка',skill:'Лисий огонь',info:'Атака по площади. Три огненных всплеска вокруг ближайшего врага. Каждый наносит 165 урона в радиусе 2,3 м.',hp:760,dmg:128,range:3.05,speed:.92,rate:1.25,cost:3,tone:0xff537e,hair:0xded7eb,robe:0xe32a44,eye:0xff6327},
 {name:'Рэн',job:'Страж',skill:'Печать бездны',info:'Удар по земле на 345 в радиусе 2,45 м. Восстанавливает 420 здоровья и снижает урон на 45% на 3 с.',hp:2030,dmg:194,range:1.13,speed:.73,rate:1.48,cost:5,tone:0xcc61ff,hair:0x9a1933,robe:0x412438,eye:0xf78620},
 {name:'Мэй',job:'Лучница',skill:'Изумрудный дождь',info:'Град стрел наносит врагам в радиусе 2 м от цели 245 урона. Лечит союзников рядом на 190.',hp:690,dmg:95,range:3.48,speed:1.05,rate:.84,cost:3,tone:0x38ffcb,hair:0x0d5257,robe:0x0b947e,eye:0x00aa96},
 {name:'Игнис',flying:true,splash:1.13,job:'Огненный дракон',skill:'Метеоритный дождь',info:'Летает, бьёт по площади. Четыре метеорита падают вокруг ближайшей цели. Каждый наносит 130 урона в радиусе 2,1 м.',hp:938,dmg:114,range:2.81,speed:1.13,rate:1.2,cost:4,tone:0xff701d},
 {name:'Рафик',job:'Хранитель песков',skill:'Песчаная буря',info:'Буря наносит врагам на линии 300 урона. На 3 с их скорость движения и частота атак падают вдвое.',hp:1160,dmg:126,range:2.46,speed:.96,rate:1.14,cost:4,tone:0xffca50},
 {name:'Роман',job:'Хранитель времени',skill:'Стоп-кадр',info:'На 3 секунды время замирает. Только Роман движется и бьёт с уроном ×1,35. Ульта заряжается вдвое медленнее.',hp:1989,dmg:215,range:1.55,speed:1.22,rate:.94,cost:5,tone:0xffd566,hair:0x181624,robe:0x171925,eye:0x98652e,playerOnly:true},
 ...additions,
 {name:'Артес',job:'Гигант прилива',skill:'Чёрный водоворот',info:'Стягивает наземных бойцов в радиусе 3,6 м, оглушает на 1,1 с и наносит 360 урона. Лечится на 160 за цель, максимум 640. На здания и воздух не действует.',hp:3200,dmg:360,range:1.52,speed:.61,rate:1.72,cost:7,tone:0x19edce},
 {retired:true}, // Former podium slot, persisted in decks.
 {retired:true}, // Reserve slot 32 so saved card IDs never move.
 {name:'Слоп',job:'Король слизи',skill:'Слоп пополам',info:'После гибели распадается на двух быстрых слопиков. У каждого 185 здоровья и 54 урона. Слопики больше не делятся.',hp:715,dmg:119,rate:1.12,range:1.02,speed:1.14,cost:3,tone:0x8fff22},
 {name:'Молния',job:'Заклинание',skill:'Гнев небес',info:'Через 0,55 с бьёт всех врагов в радиусе 2,35 м и оглушает на 0,6 с. Башни получают 30% урона.',radius:2.35,dmg:1150,cost:7,tone:0xffdb53},
 {name:'Фриз',job:'Заклинание',skill:'Вечная мерзлота',info:'На 3 секунды замораживает врагов и башни в радиусе 2,6 м. Прерывает атаки. Башни получают 30% урона.',radius:2.6,dmg:92,cost:4,tone:0x59eaff},
 {name:'Бревно',job:'Заклинание',skill:'Лесоповал',info:'Катится на 6 м к противнику. Бьёт каждую наземную цель один раз и отбрасывает бойцов на 1,6 м. Башням наносит 30% урона.',radius:1.55,dmg:320,cost:3,tone:0xffae56},
 {name:'МАКС',job:'Летающий мессенджер',skill:'Массовый сбой',info:'Каждое третье попадание оглушает бойца на 0,6 с. Ульта наносит 160 урона вражеским бойцам в радиусе 3,6 м и оглушает их на 1,2 с.',flying:true,hp:710,dmg:112,rate:1.07,range:3.14,speed:1.27,cost:4,tone:0x42caff},
 {name:'Амир',job:'Тёмный маг',skill:'Чёрное зеркало',info:'Стреляет сгустками тьмы. На 4 с отражает каждый полученный удар во всех врагов на арене. Бойцам возвращается 100% урона, башням — 40%. Сам Амир тоже получает урон.',hp:777,dmg:100,rate:1.16,range:3.64,speed:1.23,cost:6,tone:0xab54ff,robe:0x161624,hair:0x211920,eye:0x9652db},
 {name:'Алкаш',job:'Завсегдатай бара',skill:'На посошок',info:'С каждым ударом разливает алкоголь на 2 с. В луже радиусом 1,5 м наземные враги двигаются и атакуют вдвое медленнее.',hp:1040,dmg:117,range:1.24,rate:1.39,speed:.93,cost:3,tone:0xffab28},
 {name:'Наркоман',job:'Уличный боец',skill:'Качели',info:'После укола 3 с двигается и атакует на 50% быстрее, затем на 2 с замедляется вдвое. Повторяет укол каждые 7 с.',hp:770,dmg:118,range:1.09,rate:.97,speed:1.31,cost:3,tone:0xb1ff37},
 {name:'Нытик',job:'Мастер жалоб',skill:'Ну почему я?!',info:'Стреляет слезами. С первого выстрела и далее через один ноет 1,5 с. В радиусе 3,3 м обычные атаки вражеских бойцов слабеют на 25%.',hp:525,dmg:74,range:2.95,rate:1.22,speed:1.03,cost:2,tone:0x54dfff},
 {name:'Влад',job:'Маг грозы',skill:'Грозовой импульс',info:'Бьёт по земле и воздуху. Ульта наносит 480 урона в радиусе 2,6 м вокруг ближайшей цели и оглушает бойцов на 1 с.',hp:1870,dmg:245,range:3.25,speed:1.13,rate:1.17,cost:6,tone:0xbaff32,robe:0xb2ed1a,hair:0xe9a33f,eye:0x66ae22},
 {name:'Тёмный дух',job:'Дух вихря',skill:'Чёрное торнадо',info:'Прыгает к цели и исчезает. Вихрь 1,5 с стягивает наземных и воздушных врагов в радиусе 2,4 м и наносит до 240 урона за 10 ударов.',hp:315,dmg:240,range:1.9,speed:2.06,rate:1,cost:2,tone:0xc079ff}
]

// Only heroes can build an ultimate. Squads, siege payloads and totems
// have an innate action instead. Ground melee cannot hit airborne opponents.
export const canCast=i=>i<15||i===18||i===20||i===24||i===30||i===42||i===37||i===38
export const outageRadius=3.6
export const inOutage=(a,t)=>t.hp>0&&a.side!==t.side&&!t.structure&&!t.stationary&&
 (t.x-a.x)**2+(t.z-a.z)**2<=outageRadius**2
export const canHitAir=i=>[1,3,4,5,9,10,18,21,23,24,25,37,38,41,42,43].includes(i)
export const targetLabel=i=>{
 const c=roster[i]
 if(c.radius)return i===28?'Союзники':'По области'
 if(c.siege)return 'Постройки'
 if(i===26)return 'Призыв'
 return canHitAir(i)?'Земля и воздух':'Земля'
}
export function rotate(deck,id){
 const pos=deck.indexOf(id)
 if(pos<0||pos>=4)return false
 deck[pos]=deck[4]
 deck.splice(4,1)
 deck.push(id)
 return true
}
export function tempo(seconds,overtime){
 return overtime?3:seconds<=60?2:1
}
export function resolveDamage(target,raw){
 const absorbed=Math.min(target.barrier||0,raw)
 target.barrier=(target.barrier||0)-absorbed
 target.hp=Math.max(0,target.hp-(raw-absorbed))
}
export function verdict(buildings,time,extra){
 const towers=side=>buildings.filter(a=>a.structure&&a.side===side)
 const score=side=>towers(side).reduce((s,a)=>s+(a.hp?(a.big?10:1):0),0)
 const diff=score(1)-score(-1)
 if(buildings.some(a=>a.big&&!a.hp))return {diff,reason:'Главная башня пала.'}
 if(time&&!extra)return
 if(diff)return {diff,reason:extra?'Решающая башня!':'Победа по башням.'}
 if(!extra)return {extend:true}
 if(!time){
  const weakest=side=>Math.min(...towers(side).filter(t=>t.hp).map(t=>t.hp))
  return {diff:weakest(1)-weakest(-1),reason:'Сравнение самых слабых башен.'}
 }
}
