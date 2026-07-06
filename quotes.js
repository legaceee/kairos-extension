// Kairos Quotes Database
// Curated list of professional, inspiring, and philosophical quotes.
const KAIROS_QUOTES = [
  {
    text: "You have power over your mind - not outside events. Realize this, and you will find strength.",
    author: "Marcus Aurelius"
  },
  {
    text: "It is not that we have a short time to live, but that we waste a lot of it.",
    author: "Seneca"
  },
  {
    text: "First say to yourself what you would be; and then do what you have to do.",
    author: "Epictetus"
  },
  {
    text: "You do not rise to the level of your goals. You fall to the level of your systems.",
    author: "James Clear"
  },
  {
    text: "Focus is a matter of deciding what things you're not going to do.",
    author: "John Carmack"
  },
  {
    text: "Deep work is the superpower of the 21st century.",
    author: "Cal Newport"
  },
  {
    text: "Impatience with actions, patience with results.",
    author: "Naval Ravikant"
  },
  {
    text: "Simplicity is the ultimate sophistication.",
    author: "Leonardo da Vinci"
  },
  {
    text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
    author: "Aristotle"
  },
  {
    text: "It is not enough to be busy. So are the ants. The question is: What are we busy about?",
    author: "Henry David Thoreau"
  },
  {
    text: "A goal without a plan is just a wish.",
    author: "Antoine de Saint-Exupéry"
  },
  {
    text: "The successful warrior is the average man, with laser-like focus.",
    author: "Bruce Lee"
  },
  {
    text: "It does not matter how slowly you go as long as you do not stop.",
    author: "Confucius"
  },
  {
    text: "Concentrate all your thoughts upon the work at hand. The sun's rays do not burn until brought to a focus.",
    author: "Alexander Graham Bell"
  },
  {
    text: "Difficulties strengthen the mind, as labor does the body.",
    author: "Seneca"
  },
  {
    text: "Planning is bringing the future into the present so that you can do something about it now.",
    author: "Alan Lakein"
  },
  {
    text: "Most people overestimate what they can do in one year and underestimate what they can do in ten years.",
    author: "Bill Gates"
  },
  {
    text: "Nothing will work unless you do.",
    author: "Maya Angelou"
  },
  {
    text: "Don't judge each day by the harvest you reap but by the seeds that you plant.",
    author: "Robert Louis Stevenson"
  },
  {
    text: "How we spend our days is, of course, how we spend our lives.",
    author: "Annie Dillard"
  },
  {
    text: "No man is free who is not master of himself.",
    author: "Epictetus"
  },
  {
    text: "If you don't prioritize your life, someone else will.",
    author: "Greg McKeown"
  },
  {
    text: "Focus on being productive instead of busy.",
    author: "Tim Ferriss"
  },
  {
    text: "Every action you take is a vote for the type of person you wish to become.",
    author: "James Clear"
  },
  {
    text: "The value of time is in its focus, not its duration.",
    author: "Unknown"
  },
  {
    text: "Quiet minds find clarity.",
    author: "Unknown"
  },
  {
    text: "Focus on the process, not the outcome.",
    author: "Unknown"
  },
  {
    text: "Action cures fear.",
    author: "David Schwartz"
  },
  {
    text: "Your mind is for having ideas, not holding them.",
    author: "David Allen"
  },
  {
    text: "In the middle of difficulty lies opportunity.",
    author: "Albert Einstein"
  }
];

// Helper to get a random quote index distinct from a current index
function getRandomQuoteIndex(excludeIndex) {
  if (KAIROS_QUOTES.length <= 1) return 0;
  let newIndex;
  do {
    newIndex = Math.floor(Math.random() * KAIROS_QUOTES.length);
  } while (newIndex === excludeIndex);
  return newIndex;
}
