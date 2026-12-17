import React from 'react'

const P = {
  magnifier: <><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5" /></>,
  clapper: <><rect x="3" y="10" width="18" height="10" rx="1.5" /><path d="M3 10l3-5h4l-3 5M10 10l3-5h4l-3 5M17 10l3-5" /></>,
  camera: <><path d="M4 8h3l1.5-2h7L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></>,
  play: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M10 9l5 3-5 3z" /></>,
  music: <><path d="M9 18V6l10-2v12" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="16" r="2" /></>,
  code: <path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" />,
  news: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 9h8M8 13h8M8 17h5" /></>,
  briefcase: <><rect x="3" y="8" width="18" height="12" rx="2" /><path d="M9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18" /></>,
  cart: <><circle cx="9" cy="20" r="1.3" /><circle cx="17" cy="20" r="1.3" /><path d="M3 4h2.5l2 11h10l2-8H7" /></>,
  plane: <path d="M21 3L3 11l7 2 2 7zM10 13L21 3" />,
  food: <path d="M6 3v8M9 3v8M6 7h3M7.5 11v10M17 3c-2 2-2 6 0 8v10" />,
  health: <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />,
  flask: <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3" />,
  paw: <><circle cx="7" cy="10" r="1.6" /><circle cx="11" cy="6.5" r="1.6" /><circle cx="15.5" cy="7" r="1.6" /><circle cx="18" cy="11.5" r="1.6" /><path d="M12 12c-3 0-5 3-4 5s3 1.5 4 1.5 3 .5 4-1.5-1-5-4-5z" /></>,
  ball: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>,
  chart: <path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></>,
  cap: <path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2.5 9 2.5 12 0v-5" />,
  building: <><rect x="5" y="3" width="14" height="18" rx="1" /><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2" /></>,
  gamepad: <><rect x="3" y="8" width="18" height="10" rx="5" /><path d="M8 11v4M6 13h4M16 12h.01M18 14h.01" /></>,
  sigma: <path d="M18 5H7l6 7-6 7h11" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  car: <><path d="M5 17H4a1 1 0 0 1-1-1v-4l2-5h14l2 5v4a1 1 0 0 1-1 1h-1" /><circle cx="8" cy="17" r="2" /><circle cx="16" cy="17" r="2" /><path d="M5 12h14M10 17h4" /></>,
  bike: <><circle cx="6" cy="16" r="3.5" /><circle cx="18" cy="16" r="3.5" /><path d="M6 16l4-8h5l3 8M10 8l3 8M9 6h3" /></>,
  flower: <><circle cx="12" cy="12" r="2.2" /><path d="M12 9.8C10.5 6 12 3.5 12 3.5s1.5 2.5 0 6.3M14.2 12c3.8-1.5 6.3 0 6.3 0s-2.5 1.5-6.3 0M12 14.2c1.5 3.8 0 6.3 0 6.3s-1.5-2.5 0-6.3M9.8 12C6 13.5 3.5 12 3.5 12S6 10.5 9.8 12" /></>,
  bird: <><path d="M20 6l2 1.5-2.5 1C19 14 14.5 19 8 19c-2 0-4-.8-5-2 3 .2 5-.8 6.5-3C7 14 5.5 12 5 9c2 2 4 3 6 2.8C11.5 8 14 5.5 17 6c1 0 2 0 3 0z" /><circle cx="17" cy="8" r=".6" /></>,
  fish: <><path d="M3 12c3-5 9-6 13-2l5-3v10l-5-3c-4 4-10 3-13-2z" /><circle cx="8" cy="11" r=".7" /></>,
  leaf: <path d="M5 19c0-9 5-14 15-14 0 9-5 14-15 14zM5 19l8-8" />,
  mountain: <path d="M2 19l7-12 4 7 3-4 6 9zM7 11l2 2 2-2" />,
  beach: <><circle cx="12" cy="9" r="3.5" /><path d="M12 2.5V4M12 14v1.5M5.5 9H4M20 9h-1.5M7.5 4.5l1 1M16.5 4.5l-1 1M2 20c3-2 5-2 8 0s5 2 8 0M18 20" /></>,
  planet: <><circle cx="12" cy="12" r="5" /><ellipse cx="12" cy="12" rx="10" ry="3.5" transform="rotate(-20 12 12)" /></>,
  rocket: <><path d="M12 3c4 2 6 6 5 11l-3 3h-4l-3-3c-1-5 1-9 5-11zM9 17l-2 4 4-2M15 17l2 4-4-2" /><circle cx="12" cy="10" r="1.6" /></>,
  train: <><rect x="5" y="3" width="14" height="14" rx="3" /><path d="M5 11h14M9 21l2-4M15 21l-2-4M9 14h.01M15 14h.01" /></>,
  ship: <path d="M3 15l2 5h14l2-5zM6 15V9h12v6M12 9V4h4" />,
  book: <path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14" />,
  pill: <><rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-35 12 12)" /><path d="M9.5 8.8l5 6.4" /></>,
  coin: <><circle cx="12" cy="12" r="9" /><path d="M14.5 9c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.8 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6v1.5M12 16.5V18" /></>,
  shirt: <path d="M8 4L3 7l2 4 3-1v10h8V10l3 1 2-4-5-3c-1 2-6 2-8 0z" />,
  watch: <><rect x="7" y="6" width="10" height="12" rx="3" /><path d="M9 6l1-3h4l1 3M9 18l1 3h4l1-3M12 10v2.5l1.5 1" /></>,
  phone: <><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></>,
  laptop: <><rect x="5" y="5" width="14" height="10" rx="1.5" /><path d="M2 19h20" /></>,
  home: <path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6" />,
  heart: <path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z" />,
  palette: <><path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2s0-2 1.5-2h2a3 3 0 0 0 3-3c0-5-4-11-8-11z" /><circle cx="8" cy="11" r=".8" /><circle cx="11" cy="7.5" r=".8" /><circle cx="15.5" cy="8" r=".8" /></>,
  robot: <><rect x="5" y="8" width="14" height="11" rx="3" /><path d="M12 8V4M9 13h.01M15 13h.01M9 16h6M3 13v3M21 13v3" /></>,
  cloud: <path d="M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 8.5 4 4 0 0 1 17 18z" />,
  coffee: <path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 9h2a2.5 2.5 0 0 1 0 5h-2M8 3v2M12 3v2" />,
  fruit: <path d="M12 8c-3-2-7 0-7 5 0 4 3 8 5 8 1 0 1.5-.5 2-.5s1 .5 2 .5c2 0 5-4 5-8 0-5-4-7-7-5zM12 8c0-2 1-3.5 3-4" />,
  cake: <path d="M4 20h16v-6H4zM4 14c2 2 4 2 8 0s6-2 8 0M12 10V6M12 4v.5" />,
  cricket: <><path d="M14 3l5 5-9 9-5-5zM9 17l-5 5" /><circle cx="18" cy="18" r="2" /></>,
  dumbbell: <path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12" />,
  dna: <path d="M7 3c0 6 10 6 10 12s-10 6-10 6M17 3c0 6-10 6-10 12M8 7h8M8 17h8" />,
  shield: <path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z" />,
  pin: <><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
}

const MOVIE = /\b(movies?|films?|cinema|trailers?|actors?|actress(es)?|cast|box office|bollywood|hollywood|kollywood|tollywood|netflix|web series|tv shows?|imdb|directors?|oscars?|screenplay|ott|showtimes?)\b/i

const TOPICS = [
  ['car', 'Cars', /\b(cars?|suv|sedans?|supercars?|sports cars?|ferrari|lamborghini|bmw|audi|mercedes|porsche|tesla|toyota|honda|mustang|bugatti|automobiles?|vehicles?|jeeps?|trucks?|ev|hatchbacks?)\b/i],
  ['bike', 'Bikes', /\b(bikes?|bicycles?|motorcycles?|motorbikes?|scooters?|cycling|royal enfield|yamaha|ducati|harley)\b/i],
  ['flower', 'Flowers', /\b(flowers?|roses?|lotus|tulips?|jasmine|sunflowers?|orchids?|lil(y|ies)|bouquets?|garden|blossoms?|marigold)\b/i],
  ['bird', 'Birds', /\b(birds?|hummingbirds?|eagles?|parrots?|peacocks?|owls?|sparrows?|pigeons?|kingfisher|penguins?|crows?|ducks?|swans?|flamingos?)\b/i],
  ['fish', 'Sea life', /\b(fish|sharks?|dolphins?|whales?|aquarium|turtles?|octopus|jellyfish|marine)\b/i],
  ['paw', 'Animals', /\b(animals?|dogs?|pupp(y|ies)|cats?|kittens?|lions?|tigers?|elephants?|horses?|monkeys?|bears?|wolf|wolves|deer|zebras?|giraffes?|cows?|pets?|wildlife|insects?|butterfl\w+|snakes?)\b/i],
  ['dna', 'Biology', /\b(dna|genes?|genetics|genome|cells?|bacteria|virus(es)?|biology|protein)\b/i],
  ['leaf', 'Plants', /\b(trees?|forests?|plants?|leaves|jungle|nature|agriculture|farming|crops?|vegetables?|grass)\b/i],
  ['mountain', 'Mountains', /\b(mountains?|hills?|himalaya\w*|alps|matterhorn|peaks?|trekking|hiking|valley|waterfalls?|lakes?|rivers?|snow)\b/i],
  ['beach', 'Beach', /\b(beach(es)?|sunsets?|sunrise|island|resort|sea|ocean|coast)\b/i],
  ['rocket', 'Space', /\b(rockets?|nasa|isro|spacex|satellites?|astronauts?|space missions?|spaceship|launch)\b/i],
  ['planet', 'Space', /\b(planets?|solar system|galaxy|galaxies|stars?|moon|mars|jupiter|universe|astronomy|black holes?|telescope)\b/i],
  ['train', 'Trains', /\b(trains?|railways?|metro|locomotive)\b/i],
  ['plane', 'Flights', /\b(airplanes?|aeroplanes?|aircrafts?|jets?|airports?|flights?|airlines?)\b/i],
  ['ship', 'Ships', /\b(ships?|boats?|yachts?|cruise|navy|harbou?r)\b/i],
  ['book', 'Books', /\b(books?|novels?|authors?|library|poems?|poetry|literature|ebooks?|reading)\b/i],
  ['pill', 'Medicine', /\b(medicines?|tablets?|pills?|pharmacy|drugs?|dosage|antibiotics?)\b/i],
  ['coin', 'Money', /\b(money|salary|rupees?|dollars?|loan|bank|savings?|income|tax|budget)\b/i],
  ['shirt', 'Fashion', /\b(fashion|clothes|clothing|shirts?|dress(es)?|sarees?|shoes|sneakers?|outfits?|jeans)\b/i],
  ['watch', 'Watches', /\b(wrist ?watch(es)?|smart ?watch(es)?|rolex|fossil)\b/i],
  ['phone', 'Phones', /\b(phones?|iphone|android|samsung|smartphones?|mobiles?|pixel|oneplus)\b/i],
  ['laptop', 'Computers', /\b(laptops?|computers?|pc|macbook|keyboard|monitor|gaming pc)\b/i],
  ['dumbbell', 'Fitness', /\b(gym|workout|bodybuilding|muscles?|yoga|fitness|weight loss|exercise|training plan)\b/i],
  ['home', 'Home', /\b(homes?|houses?|interiors?|apartments?|furniture|kitchen|bedroom|living room|architecture|villas?|real estate)\b/i],
  ['heart', 'Love', /\b(wedding|marriage|love|couples?|romantic|valentine|engagement|bride|groom|anniversary)\b/i],
  ['palette', 'Art', /\b(art|paintings?|drawing|sketch|artists?|design|logos?|graphic|poster|illustration|colou?rs?|museum)\b/i],
  ['robot', 'AI', /\b(robots?|artificial intelligence|machine learning|chatgpt|llm|neural|deep learning|automation|ai models?|gpt)\b/i],
  ['cloud', 'Weather', /\b(weather|rain|climate|storm|cyclone|temperature|forecast|clouds?)\b/i],
  ['coffee', 'Cafe', /\b(coffee|tea|cafe|latte|espresso|chai)\b/i],
  ['fruit', 'Fruits', /\b(fruits?|mango(es)?|bananas?|oranges?|grapes?|berries|strawberr\w+|watermelon|juice)\b/i],
  ['cake', 'Sweets', /\b(cakes?|birthday|party|chocolate|ice cream|sweets?|pastr(y|ies)|bakery)\b/i],
  ['cricket', 'Cricket', /\b(cricket|ipl|batsman|bowler|kohli|dhoni|sachin|wicket)\b/i],
  ['shield', 'Security', /\b(security|hacking|cyber\w*|password|privacy|malware|vpn|encryption)\b/i],
  ['pin', 'Places', /\b(near me|address|location|directions|maps?|nearby)\b/i],
]

const RULES = [
  ['play', 'Videos', /\b(videos?|youtube|clips?|reels?|watch|tour|vlog|footage|documentary|livestream)\b/i],
  ['camera', 'Photos', /\b(images?|photos?|pictures?|pics?|wallpapers?|portraits?|landscapes?|gallery|photography|screenshots?)\b/i],
  ['music', 'Music', /\b(songs?|music|albums?|lyrics|singers?|bands?|spotify|playlists?|concerts?|rapper|guitar|piano)\b/i],
  ['code', 'Code', /\b(code|coding|github|bugs?|api|javascript|python|react|node|function|programming|repo|stack ?overflow|css|html|sql|docker|npm|compile|error)\b/i],
  ['briefcase', 'Jobs', /\b(jobs?|hiring|careers?|resume|cv|salary|vacanc(y|ies)|internships?|interviews?|linkedin|freshers?|recruit\w*|openings?)\b/i],
  ['user', 'People', /\b(who is|who was|ceo|cto|founders?|co-?founders?|biography|wife|husband|born|age of|net worth|politician|president|minister)\b/i],
  ['news', 'News', /\b(news|headlines?|breaking|latest|election|politics|today|update|announced|report)\b/i],
  ['cart', 'Shopping', /\b(price|buy|best|reviews?|amazon|flipkart|deals?|products?|compare|vs|cheap|discount)\b/i],
  ['plane', 'Travel', /\b(travel|hotels?|trips?|visa|tourism|tourist|visit|route|switzerland|paris|london|tokyo|dubai)\b/i],
  ['food', 'Food', /\b(recipes?|food|restaurants?|cook\w*|diet|meals?|calories|breakfast|lunch|dinner|snacks?|dessert|pizza|burger|biryani)\b/i],
  ['health', 'Health', /\b(health|medicine|disease|symptoms?|doctors?|cancer|hospital|therapy|vaccine|medical)\b/i],
  ['flask', 'Science', /\b(science|chemistry|physics|molecules?|atoms?|research|study|papers?|experiment|quantum|evolution)\b/i],
  ['ball', 'Sports', /\b(football|soccer|nba|match|scores?|tennis|olympics?|sports?|league|fifa|kabaddi|hockey|f1|racing)\b/i],
  ['chart', 'Finance', /\b(stocks?|shares?|crypto|bitcoin|markets?|invest\w*|revenue|funding|valuation|startups?|economy|inflation|gdp|nifty|sensex)\b/i],
  ['cap', 'Learning', /\b(courses?|learn|tutorials?|exams?|college|university|syllabus|degrees?|school|lessons?|homework|scholarship)\b/i],
  ['building', 'Company', /\b(company|companies|office|offices|headquarters|hq|anthropic|openai|google|microsoft|meta|apple|brand|organization)\b/i],
  ['gamepad', 'Games', /\b(games?|gaming|ps5|xbox|minecraft|gta|pubg|level|esports|console)\b/i],
  ['sigma', 'Math', /\b(math|maths|equations?|solve|calculate|formula|integral|algebra|geometry|derivative)\b/i],
  ['mail', 'Email', /\b(emails?|mail|gmail|inbox|draft|pdf|documents?|docx)\b/i],
]

export function stepMeta(text, kind) {
  const t = String(text || '')
  const action = kind === 'video' ? 'clapper' : kind === 'image' ? 'camera' : ''
  if (MOVIE.test(t)) return { icon: 'clapper', label: 'Movies', action: kind === 'image' ? 'camera' : '' }
  for (const [icon, label, re] of TOPICS) if (re.test(t)) return { icon, label, action }
  if (action) return { icon: action, label: kind === 'video' ? 'Videos' : 'Photos', action: '' }
  for (const [icon, label, re] of RULES) if (re.test(t)) return { icon, label, action: '' }
  return { icon: 'magnifier', label: 'Search', action: '' }
}

const ANIM = {
  camera: 'click', clapper: 'clap', play: 'pulse', car: 'drive', bike: 'drive', train: 'drive', ship: 'drive', plane: 'drive',
  flower: 'sway', leaf: 'sway', bird: 'flap', fish: 'swim', rocket: 'launch', planet: 'spin',
  music: 'bounce', ball: 'bounce', cricket: 'bounce', dumbbell: 'bounce', gamepad: 'bounce', magnifier: 'look',
}

if (typeof document !== 'undefined' && !document.getElementById('si-css')) {
  const st = document.createElement('style')
  st.id = 'si-css'
  st.textContent = `
@keyframes siClick{0%,55%,100%{transform:scale(1)}65%{transform:scale(.76)}78%{transform:scale(1.14)}}
@keyframes siClap{0%,50%,100%{transform:rotate(0)}62%{transform:rotate(-16deg)}74%{transform:rotate(3deg)}}
@keyframes siDrive{0%,100%{transform:translateX(-1.6px)}50%{transform:translateX(1.6px) translateY(-.5px)}}
@keyframes siSway{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}
@keyframes siFlap{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-2px) rotate(-7deg)}}
@keyframes siSwim{0%,100%{transform:translateX(-2px)}50%{transform:translateX(2px) scaleX(.93)}}
@keyframes siLaunch{0%,100%{transform:translateY(1px)}50%{transform:translateY(-2.5px)}}
@keyframes siSpin{to{transform:rotate(360deg)}}
@keyframes siBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5px)}}
@keyframes siPulse{0%,100%{opacity:.5}50%{opacity:1}}
@keyframes siLook{0%,100%{transform:translate(0,0) rotate(0)}25%{transform:translate(2px,-2px) rotate(10deg)}50%{transform:translate(0,-3px)}75%{transform:translate(-2px,-1px) rotate(-10deg)}}
.si-click{animation:siClick 1.3s ease-in-out infinite}
.si-clap{animation:siClap 1.2s ease-in-out infinite;transform-origin:15% 85%}
.si-drive{animation:siDrive .9s ease-in-out infinite}
.si-sway{animation:siSway 1.6s ease-in-out infinite;transform-origin:50% 100%}
.si-flap{animation:siFlap .7s ease-in-out infinite}
.si-swim{animation:siSwim 1.2s ease-in-out infinite}
.si-launch{animation:siLaunch .8s ease-in-out infinite}
.si-spin{animation:siSpin 3s linear infinite}
.si-bounce{animation:siBounce .7s ease-in-out infinite}
.si-pulse{animation:siPulse 1.2s ease-in-out infinite}
.si-look{animation:siLook 1.6s ease-in-out infinite}
`
  document.head.appendChild(st)
}

export default function StepIcon({ text, kind, size = 16, color, live }) {
  const m = stepMeta(text, kind)
  const anim = live ? (ANIM[m.icon] || 'pulse') : ''
  const badge = m.action && m.action !== m.icon
  const bs = Math.max(8, Math.round(size * 0.62))
  return (
    <span style={{ position: 'relative', display: 'inline-flex', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || 'currentColor'} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-label={m.label} className={anim ? 'si-' + anim : undefined}>
        {P[m.icon]}
      </svg>
      {badge ? (
        <span style={{ position: 'absolute', right: -5, bottom: -4, width: bs + 2, height: bs + 2, borderRadius: '50%', background: '#0d0d0c', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width={bs} height={bs} viewBox="0 0 24 24" fill="none" stroke={color || 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={live ? (m.action === 'camera' ? 'si-click' : 'si-clap') : undefined}>
            {P[m.action]}
          </svg>
        </span>
      ) : null}
    </span>
  )
}