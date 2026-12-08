/* Dex data: the species players try to find, matched by scientific name. */

const DEX = [
  { id: "squirrel", name: "Eastern Gray Squirrel", emoji: "🐿️", sci: "Sciurus carolinensis", rarity: "C", fact: "Eastern gray squirrels can rotate their ankles 180 degrees to descend trees head-first." },
  { id: "deer", name: "White-tailed Deer", emoji: "🦌", sci: "Odocoileus virginianus", rarity: "C", fact: "White-tailed deer can run up to 30 miles per hour and leap about 10 feet high." },
  { id: "chip", name: "Eastern Chipmunk", emoji: "🐿️", sci: "Tamias striatus", rarity: "C", fact: "Eastern chipmunks can store up to a bushel of food in their underground burrows." },
  { id: "rabbit", name: "Eastern Cottontail", emoji: "🐇", sci: "Sylvilagus floridanus", rarity: "C", fact: "Eastern cottontails can run in a zigzag pattern at speeds up to 18 miles per hour to escape predators." },
  { id: "hog", name: "Groundhog", emoji: "🦫", sci: "Marmota monax", rarity: "C", fact: "Groundhogs are one of the few mammals that truly hibernate, slowing their heart rate to about four beats per minute." },
  { id: "fox", name: "Red Fox", emoji: "🦊", sci: "Vulpes vulpes", rarity: "U", fact: "Red foxes use the Earth's magnetic field to help them pounce on prey hidden under snow." },
  { id: "possum", name: "Virginia Opossum", emoji: "🐀", sci: "Didelphis virginiana", rarity: "U", fact: "Virginia opossums are the only marsupials native to North America." },
  { id: "raccoon", name: "Raccoon", emoji: "🦝", sci: "Procyon lotor", rarity: "U", fact: "Raccoons have extremely sensitive front paws that can identify objects without seeing them." },
  { id: "bear", name: "American Black Bear", emoji: "🐻", sci: "Ursus americanus", rarity: "R", fact: "American black bears can run up to 35 miles per hour despite their bulky size." },
  { id: "cardinal", name: "Northern Cardinal", emoji: "🐦", sci: "Cardinalis cardinalis", rarity: "C", fact: "Northern cardinals are one of the few female songbirds that sing." },
  { id: "jay", name: "Blue Jay", emoji: "🐦", sci: "Cyanocitta cristata", rarity: "C", fact: "Blue jays can mimic the calls of hawks to scare other birds away from feeders." },
  { id: "robin", name: "American Robin", emoji: "🐦", sci: "Turdus migratorius", rarity: "C", fact: "American robins can produce up to three broods of chicks in a single breeding season." },
  { id: "chick", name: "Carolina Chickadee", emoji: "🐤", sci: "Poecile carolinensis", rarity: "C", fact: "Carolina chickadees can lower their body temperature at night to conserve energy during cold weather." },
  { id: "hawk", name: "Red-tailed Hawk", emoji: "🦅", sci: "Buteo jamaicensis", rarity: "U", fact: "Red-tailed hawks have a scream that is often used in movies to represent eagles." },
  { id: "turkey", name: "Wild Turkey", emoji: "🦃", sci: "Meleagris gallopavo", rarity: "U", fact: "Wild turkeys can run up to 25 miles per hour and fly short distances at up to 55 miles per hour." },
  { id: "woodp", name: "Pileated Woodpecker", emoji: "🪶", sci: "Dryocopus pileatus", rarity: "R", fact: "Pileated woodpeckers carve rectangular holes in trees that are large enough to break small branches." },
  { id: "owl", name: "Barred Owl", emoji: "🦉", sci: "Strix varia", rarity: "R", fact: "Barred owls have a distinctive call that sounds like the phrase who cooks for you." },
  { id: "monarch", name: "Monarch", emoji: "🦋", sci: "Danaus plexippus", rarity: "U", fact: "Monarch butterflies travel up to 3,000 miles during their annual migration to Mexico." },
  { id: "swallow", name: "Eastern Tiger Swallowtail", emoji: "🦋", sci: "Papilio glaucus", rarity: "C", fact: "Eastern tiger swallowtails can have two generations per year, with the summer generation being larger." },
  { id: "bumble", name: "Common Eastern Bumble Bee", emoji: "🐝", sci: "Bombus impatiens", rarity: "C", fact: "Common eastern bumble bees vibrate their flight muscles to warm themselves up before flying in cold weather." },
  { id: "carp", name: "Eastern Carpenter Bee", emoji: "🐝", sci: "Xylocopa virginica", rarity: "C", fact: "Eastern carpenter bees drill perfectly round holes into wood to build their nests." },
  { id: "honey", name: "Western Honey Bee", emoji: "🐝", sci: "Apis mellifera", rarity: "C", fact: "Western honey bees communicate the location of flowers by performing a waggle dance." },
  { id: "firefly", name: "Common Eastern Firefly", emoji: "✨", sci: "Photinus pyralis", rarity: "U", fact: "Common eastern fireflies produce light through a chemical reaction called bioluminescence that is nearly 100 percent efficient." },
  { id: "lantern", name: "Spotted Lanternfly", emoji: "🪲", sci: "Lycorma delicatula", rarity: "X", fact: "Spotted lanternflies are an invasive species first detected in the United States in Pennsylvania in 2014." },
  { id: "turtle", name: "Eastern Box Turtle", emoji: "🐢", sci: "Terrapene carolina", rarity: "R", fact: "Eastern box turtles can live for more than 100 years in the wild." },
  { id: "garter", name: "Common Garter Snake", emoji: "🐍", sci: "Thamnophis sirtalis", rarity: "U", fact: "Common garter snakes are one of the few snake species that can survive in cold climates by hibernating in large groups." },
  { id: "toad", name: "American Toad", emoji: "🐸", sci: "Anaxyrus americanus", rarity: "C", fact: "American toads can secrete a mild toxin from their skin to deter predators." },
  { id: "peeper", name: "Spring Peeper", emoji: "🐸", sci: "Pseudacris crucifer", rarity: "U", fact: "Spring peepers can survive being partially frozen during winter and thaw out in the spring." },
  { id: "newt", name: "Red-spotted Newt", emoji: "🦎", sci: "Notophthalmus viridescens", rarity: "R", fact: "Red-spotted newts go through three distinct life stages: aquatic larva, terrestrial eft, and aquatic adult." },
];

/* XP awarded per rarity, and display labels. */
const RARITY_XP = { C: 10, U: 25, R: 60, X: 30 };
const RARITY_LABEL = { C: "Common", U: "Uncommon", R: "Rare", X: "Invasive" };

/* Verification status codes: v = research grade, p = needs ID, c = casual. */
const GRADE_LABEL = { v: "Verified", p: "Needs ID", c: "Casual" };

function gradeOf(researchCount, needsIdCount) {
  if (researchCount > 0) return "v";
  if (needsIdCount > 0) return "p";
  return "c";
}

/* Ranks that count as species level (subspecies etc. roll up into the species). */
const SPECIES_RANKS = ["species", "subspecies", "variety", "form"];