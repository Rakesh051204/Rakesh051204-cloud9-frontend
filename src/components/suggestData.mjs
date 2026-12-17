export function rng(seed) {
  let a = (seed >>> 0) || 1;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function gcd(a, b) { return b ? gcd(b, a % b) : a; }
export function dayOfYear() {
  const n = new Date();
  return Math.round((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(n.getFullYear(), 0, 0)) / 86400000);
}
function slot(day, total) {
  let k = 5;
  while (gcd(k, total) !== 1) k++;
  return (((day - 1) * k) % total + total) % total;
}
const PROF = ['photographer', 'graphic designer', 'architect', 'chef', 'wedding planner', 'fitness trainer', 'yoga teacher', 'musician', 'DJ', 'illustrator', 'animator', 'filmmaker', 'videographer', 'interior designer', 'fashion designer', 'jewelry maker', 'florist', 'baker', 'barista', 'travel blogger', 'journalist', 'novelist', 'poet', 'podcaster', 'copywriter', 'UX designer', 'game developer', 'mobile app developer', 'web developer', '3D artist', 'tattoo artist', 'makeup artist', 'hairstylist', 'personal stylist', 'nutritionist', 'life coach', 'career coach', 'tutor', 'math teacher', 'language teacher', 'nurse', 'veterinarian', 'dentist', 'lawyer', 'accountant', 'real estate agent', 'carpenter', 'potter', 'painter', 'sculptor', 'tailor', 'mechanic', 'pilot', 'sailor', 'mountaineer', 'wildlife guide', 'marine biologist', 'astronomer', 'botanist', 'chess coach', 'cricket coach'];
const SITE_STYLES = ['dark', 'minimal', 'colorful', 'elegant', 'playful', 'bold'];
const RIDERS = ['a boy', 'a girl', 'a courier', 'a traveler', 'a student', 'an old man'];
const WHERES = ['through a village', 'to the sea', 'along a coastal road', 'up a mountain road', 'across a desert highway', 'in the monsoon rain', 'through autumn leaves', 'over a bridge at dusk', 'through a tea garden', 'in a snowy valley', 'through a night market', 'along a river', 'through a pine forest', 'past rice fields', 'through a sleepy hill town', 'across a salt flat', 'down a foggy lane', 'through a lavender field', 'beside a railway track', 'through a cherry blossom lane', 'along a lake at dawn', 'under city lights', 'through a coconut grove', 'across a wooden bridge', 'along a cliff road', 'through a quiet old town', 'past windmills', 'through a canyon', 'across the countryside', 'along a beach at low tide', 'through a bamboo forest', 'up a hill at sunrise', 'through a spring meadow', 'into the sunset', 'through a festival street', 'along a vineyard', 'past a lighthouse', 'through a misty morning', 'across a mountain pass', 'along a canal', 'through palm trees', 'past tulip fields', 'through a harvest field', 'to a mountain temple', 'past old cottages', 'along a stone wall', 'through a snowy village', 'through morning fog', 'along an empty highway', 'across a golden field', 'through a hillside village', 'beside the ocean', 'across a rolling prairie', 'past a waterfall', 'through a sunflower field', 'through a rainy city', 'at the edge of a forest', 'past a quiet farm', 'along a hilltop ridge', 'toward the northern lights', 'through a glowing twilight'];
const VERBS = ['Create a short film of', 'Create a cinematic film of', 'Make a short video of'];
const ADJ = ['snowy', 'misty', 'golden', 'rugged', 'quiet', 'ancient', 'towering', 'lonely', 'frozen', 'green', 'rocky', 'wild'];
const NOUN = ['mountains', 'peaks', 'ridges', 'valleys', 'lakes', 'hills', 'meadows', 'forests'];

const VSCENES = ['a dancer spinning in the rain', 'a chef plating a dish in a busy kitchen', 'a drone flying over a rocky coastline', 'a surfer riding a wave at sunrise', 'a skateboarder in an empty city at night', 'a potter shaping clay on a wheel', 'a violinist playing in an old library', 'a hiker reaching a snowy summit', 'a train crossing a misty valley', 'a street vendor in a night market', 'a painter at work in a sunlit studio', 'a sailboat crossing a calm bay at dusk', 'a runner on a forest trail at dawn', 'a barista pouring latte art in slow motion', 'a astronaut floating inside a space station', 'a fisherman casting a net at sunrise', 'a robot walking through a neon city', 'a horse galloping across a golden field', 'a lantern festival over a river', 'a climber on a sheer cliff face', 'a photographer in a rainy city street', 'a blacksmith shaping glowing metal', 'a boat gliding through a canal at dusk', 'a butterfly landing on a flower in slow motion', 'a pilot taking off at sunrise', 'a monk walking up a mountain temple stairway', 'a gardener in a greenhouse', 'a kid chasing bubbles in a park', 'a waterfall in a green jungle', 'a lighthouse in a storm', 'a cat watching rain on a window', 'a market full of colourful spices', 'a drummer on a rooftop at sunset', 'a swimmer diving into a clear lake', 'a time-lapse of clouds over mountains', 'a snow leopard walking through the mountains', 'a dancer in a field of lavender', 'a train station in the early morning', 'a bakery at sunrise', 'a rocket launching at dawn'];
export const MOOD_KEYS = ['at sunrise', 'at golden hour', 'at midnight', 'in the rain', 'in soft fog', 'at blue hour'];

function article(w) { return /^[aeiou]/i.test(w) && !/^ux/i.test(w) ? 'an' : 'a'; }

export function pick(day) {
  const tw = PROF.length * SITE_STYLES.length;
  const iw = slot(day, tw);
  const prof = PROF[iw % PROF.length];
  const style = SITE_STYLES[Math.floor(iw / PROF.length) % SITE_STYLES.length];
  const tv = RIDERS.length * WHERES.length;
  const iv = slot(day, tv);
  const rider = RIDERS[iv % RIDERS.length];
  const where = WHERES[Math.floor(iv / RIDERS.length) % WHERES.length];
  const ti = ADJ.length * NOUN.length * MOOD_KEYS.length;
  const ii = slot(day, ti);
  const adj = ADJ[ii % ADJ.length];
  const noun = NOUN[Math.floor(ii / ADJ.length) % NOUN.length];
  const mood = MOOD_KEYS[Math.floor(ii / (ADJ.length * NOUN.length)) % MOOD_KEYS.length];
  const base = (k) => '/suggest/' + k + '/' + day;
  return [
    {
      kind: 'Website',
      title: 'Build a ' + style + ' portfolio website for ' + article(prof) + ' ' + prof,
      prompt: 'realistic photo of a laptop on a desk showing a ' + style + ' portfolio website for ' + article(prof) + ' ' + prof + ', shallow depth of field, soft natural light, no text',
      art: { style: style, seed: iw + 101 },
      srcs: [base('website') + '.jpg', '/suggest/website' + ((day % 3) + 1) + '.jpg'],
      vsrc: base('website') + '.mp4',
    },
    {
      kind: 'Video',
      title: VERBS[iv % 3] + ' ' + VSCENES[iv % VSCENES.length],
      prompt: 'cinematic photo of ' + VSCENES[iv % VSCENES.length] + ', natural light, high detail',
      art: { pal: iv % 8, seed: iv + 202 },
      srcs: [],
      vsrc: base('video') + '.mp4',
    },
    {
      kind: 'Image',
      title: 'Create an image of ' + adj + ' ' + noun + ' ' + mood,
      prompt: adj + ' ' + noun + ' ' + mood + ', ultra realistic landscape photography, high detail',
      art: { adj: adj, noun: noun, mood: mood, seed: ii + 303 },
      srcs: [base('image') + '.jpg', '/suggest/image' + ((day % 2) + 1) + '.jpg'],
      vsrc: base('image') + '.mp4',
    },
  ];
}