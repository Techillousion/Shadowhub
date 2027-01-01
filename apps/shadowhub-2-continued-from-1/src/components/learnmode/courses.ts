export const COURSES: Record<number, string[]> = (() => {
  const band = (g: number) => (g <= 2 ? 0 : g <= 5 ? 1 : g <= 8 ? 2 : 3);
  const sets = [
    ["Phonics and Reading", "Writing Sentences", "Storytime Comprehension", "Counting and Numbers", "Addition and Subtraction", "Shapes and Patterns", "Measuring and Time", "Money Basics", "Plants and Animals", "Weather and Seasons", "My Community", "Maps and Places", "Healthy Habits", "Art and Colors", "Coding with Blocks"],
    ["Reading Comprehension", "Grammar and Spelling", "Narrative Writing", "Multiplication and Division", "Fractions", "Geometry Basics", "Data and Graphs", "Earth and Space", "Matter and Energy", "Life Cycles", "US History Basics", "World Geography", "Research Skills", "Typing and Digital Skills", "Intro to Coding: Scratch"],
    ["Literature Analysis", "Essay Writing", "Vocabulary and Roots", "Pre-Algebra", "Ratios and Percents", "Geometry and Area", "Statistics and Probability", "Life Science", "Earth Science", "Physical Science", "US History", "World Cultures", "Civics", "Study Skills and Note-Taking", "Coding: Python Basics"],
    ["American and World Literature", "Argumentative Writing", "Rhetoric and Public Speaking", "Algebra", "Geometry and Proofs", "Functions and Precalculus", "Statistics", "Biology", "Chemistry", "Physics", "World History", "US Government", "Economics and Personal Finance", "Psychology Basics", "Coding: JavaScript and Web"],
  ];
  const out: Record<number, string[]> = {};
  for (let g = 1; g <= 12; g++) out[g] = sets[band(g)];
  return out;
})();
