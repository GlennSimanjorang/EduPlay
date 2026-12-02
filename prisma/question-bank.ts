import { questionImagePath } from "../src/lib/question-images";

export type QuestionCategory =
  | "Height"
  | "Size"
  | "Age"
  | "Length"
  | "Price";
export type QuestionDifficulty = "EASY" | "MEDIUM" | "HARD";

type SeedItem = readonly [id: string, name: string];
type SeedQuestion = {
  category: QuestionCategory;
  difficulty: QuestionDifficulty;
  items: readonly [SeedItem, SeedItem, SeedItem];
};

const questionDetails: Record<
  QuestionCategory,
  {
    instruction: string;
    labels: [string, string, string];
    sentenceTemplate: string;
  }
> = {
  Height: {
    instruction: "Arrange from the shortest to the tallest!",
    labels: ["The Shortest", "Middle", "The Tallest"],
    sentenceTemplate:
      "The {slot3} is the tallest, and the {slot1} is the shortest.",
  },
  Size: {
    instruction: "Arrange from the smallest to the biggest!",
    labels: ["The Smallest", "Middle", "The Biggest"],
    sentenceTemplate:
      "The {slot3} is the biggest, and the {slot1} is the smallest.",
  },
  Age: {
    instruction: "Arrange from the youngest to the oldest!",
    labels: ["The Youngest", "Middle", "The Oldest"],
    sentenceTemplate:
      "The {slot3} is the oldest, and the {slot1} is the youngest.",
  },
  Length: {
    instruction: "Arrange from the shortest to the longest!",
    labels: ["The Shortest", "Middle", "The Longest"],
    sentenceTemplate:
      "The {slot3} is the longest, and the {slot1} is the shortest.",
  },
  Price: {
    instruction: "Arrange from the cheapest to the most expensive!",
    labels: ["The Cheapest", "Middle", "The Most Expensive"],
    sentenceTemplate:
      "The {slot3} costs the most, and the {slot1} costs the least.",
  },
};

const seedQuestions: SeedQuestion[] = [
  { category: "Height", difficulty: "EASY", items: [["cat", "Cat"], ["deer", "Deer"], ["giraffe", "Giraffe"]] },
  { category: "Height", difficulty: "MEDIUM", items: [["mushroom", "Mushroom"], ["sunflower", "Sunflower"], ["coconut-tree", "Coconut Tree"]] },
  { category: "Height", difficulty: "EASY", items: [["tent", "Tent"], ["house", "House"], ["skyscraper", "Skyscraper"]] },
  { category: "Height", difficulty: "HARD", items: [["penguin", "Penguin"], ["kangaroo", "Kangaroo"], ["ostrich", "Ostrich"]] },
  { category: "Size", difficulty: "EASY", items: [["ant", "Ant"], ["rabbit", "Rabbit"], ["elephant", "Elephant"]] },
  { category: "Size", difficulty: "MEDIUM", items: [["goldfish", "Goldfish"], ["dolphin", "Dolphin"], ["whale", "Whale"]] },
  { category: "Size", difficulty: "EASY", items: [["grape", "Grape"], ["apple", "Apple"], ["watermelon", "Watermelon"]] },
  { category: "Size", difficulty: "HARD", items: [["moon", "Moon"], ["earth", "Earth"], ["sun", "Sun"]] },
  { category: "Age", difficulty: "EASY", items: [["baby", "Baby"], ["student", "Student"], ["grandpa", "Grandpa"]] },
  { category: "Age", difficulty: "MEDIUM", items: [["toddler", "Toddler"], ["mother", "Mother"], ["grandma", "Grandma"]] },
  { category: "Age", difficulty: "HARD", items: [["sprout", "Sprout"], ["young-tree", "Young Tree"], ["ancient-tree", "Ancient Tree"]] },
  { category: "Length", difficulty: "EASY", items: [["eraser", "Eraser"], ["pencil", "Pencil"], ["ruler", "Ruler"]] },
  { category: "Length", difficulty: "MEDIUM", items: [["bicycle", "Bicycle"], ["bus", "School Bus"], ["train", "Train"]] },
  { category: "Length", difficulty: "HARD", items: [["caterpillar", "Caterpillar"], ["lizard", "Lizard"], ["snake", "Snake"]] },
  { category: "Price", difficulty: "EASY", items: [["candy", "Candy (Rp 3,000)"], ["backpack", "Backpack (Rp 120,000)"], ["laptop", "Laptop (Rp 8,000,000)"]] },
  { category: "Price", difficulty: "HARD", items: [["notebook", "Notebook (Rp 8,000)"], ["skateboard", "Skateboard (Rp 700,000)"], ["car", "Car (Rp 250,000,000)"]] },

  { category: "Height", difficulty: "EASY", items: [["bench", "Bench"], ["dining-chair", "Dining Chair"], ["bookshelf", "Bookshelf"]] },
  { category: "Height", difficulty: "EASY", items: [["chick", "Chick"], ["student", "Student"], ["giraffe", "Giraffe"]] },
  { category: "Size", difficulty: "EASY", items: [["marble", "Marble"], ["baseball", "Baseball"], ["basketball", "Basketball"]] },
  { category: "Size", difficulty: "EASY", items: [["spoon", "Spoon"], ["backpack", "Backpack"], ["bicycle", "Bicycle"]] },
  { category: "Age", difficulty: "EASY", items: [["egg", "Egg"], ["chick", "Chick"], ["rooster", "Rooster"]] },
  { category: "Age", difficulty: "EASY", items: [["baby", "Baby"], ["toddler", "Toddler"], ["student", "Student"]] },
  { category: "Length", difficulty: "EASY", items: [["paperclip", "Paperclip"], ["ruler", "Ruler"], ["ladder", "Ladder"]] },
  { category: "Length", difficulty: "EASY", items: [["pencil", "Pencil"], ["umbrella", "Umbrella"], ["kayak", "Kayak"]] },
  { category: "Price", difficulty: "EASY", items: [["sticker", "Sticker (Rp 1,000)"], ["candy", "Candy (Rp 3,000)"], ["notebook", "Notebook (Rp 8,000)"]] },

  { category: "Height", difficulty: "MEDIUM", items: [["cottage", "Cottage"], ["apartment", "Apartment Building"], ["skyscraper", "Skyscraper"]] },
  { category: "Height", difficulty: "MEDIUM", items: [["lighthouse", "Lighthouse"], ["radio-tower", "Radio Tower"], ["mountain", "Mountain"]] },
  { category: "Height", difficulty: "MEDIUM", items: [["sunflower", "Sunflower"], ["pine-tree", "Pine Tree"], ["windmill", "Windmill"]] },
  { category: "Size", difficulty: "MEDIUM", items: [["goldfish", "Goldfish"], ["cat", "Cat"], ["alpaca", "Alpaca"]] },
  { category: "Size", difficulty: "MEDIUM", items: [["mushroom", "Mushroom"], ["apple", "Apple"], ["watermelon", "Watermelon"]] },
  { category: "Size", difficulty: "MEDIUM", items: [["backpack", "Backpack"], ["stool", "Stool"], ["dining-chair", "Dining Chair"]] },
  { category: "Age", difficulty: "MEDIUM", items: [["tadpole", "Tadpole"], ["young-frog", "Young Frog"], ["giant-frog", "Giant Frog"]] },
  { category: "Age", difficulty: "MEDIUM", items: [["baby", "Baby"], ["student", "Student"], ["grandma", "Grandma"]] },
  { category: "Length", difficulty: "MEDIUM", items: [["spoon", "Spoon"], ["flute", "Flute"], ["guitar", "Guitar"]] },
  { category: "Length", difficulty: "MEDIUM", items: [["bicycle", "Bicycle"], ["bus", "School Bus"], ["cruise-ship", "Cruise Ship"]] },
  { category: "Length", difficulty: "MEDIUM", items: [["paperclip", "Paperclip"], ["pocket-watch", "Pocket Watch"], ["telescope", "Telescope"]] },
  { category: "Price", difficulty: "MEDIUM", items: [["baseball", "Baseball (Rp 20,000)"], ["jump-rope", "Jump Rope (Rp 35,000)"], ["backpack", "Backpack (Rp 120,000)"]] },

  { category: "Height", difficulty: "HARD", items: [["ant", "Ant"], ["stool", "Stool"], ["ancient-tree", "Ancient Tree"]] },
  { category: "Height", difficulty: "HARD", items: [["school-building", "School Building (18 m)"], ["skyscraper", "Skyscraper (150 m)"], ["mountain", "Mountain (800 m)"]] },
  { category: "Height", difficulty: "HARD", items: [["coconut-tree", "Coconut Tree (12 m)"], ["radio-tower", "Radio Tower (90 m)"], ["mountain", "Mountain (800 m)"]] },
  { category: "Size", difficulty: "HARD", items: [["marble", "Marble"], ["balloon", "Balloon"], ["car", "Car"]] },
  { category: "Size", difficulty: "HARD", items: [["goldfish", "Goldfish"], ["rabbit", "Rabbit"], ["alligator", "Alligator"]] },
  { category: "Age", difficulty: "HARD", items: [["storybook", "Storybook (1 year old)"], ["pocket-watch", "Pocket Watch (20 years old)"], ["dinosaur-fossil", "Dinosaur Fossil (millions of years old)"]] },
  { category: "Length", difficulty: "HARD", items: [["paperclip", "Paperclip"], ["ruler", "Ruler"], ["train", "Train"]] },
  { category: "Length", difficulty: "HARD", items: [["caterpillar", "Caterpillar"], ["snake", "Snake"], ["cruise-ship", "Cruise Ship"]] },
  { category: "Length", difficulty: "HARD", items: [["toothbrush", "Toothbrush"], ["violin", "Violin"], ["train", "Train"]] },
  { category: "Price", difficulty: "HARD", items: [["pencil", "Pencil (Rp 2,000)"], ["tablet", "Tablet (Rp 2,000,000)"], ["laptop", "Laptop (Rp 8,000,000)"]] },
  { category: "Price", difficulty: "HARD", items: [["apartment", "Apartment (Rp 1,500,000,000)"], ["modern-villa", "Modern Villa (Rp 5,000,000,000)"], ["cruise-ship", "Cruise Ship (Rp 30,000,000,000)"]] },
];

export const initialQuestions = seedQuestions.map((question) => {
  const details = questionDetails[question.category];

  return {
    ...question,
    ...details,
    items: question.items.map(([id, name], correctSlot) => ({
      id,
      name,
      image: questionImagePath(id),
      correctSlot: correctSlot as 0 | 1 | 2,
    })),
  };
});
