/* =====================================================================
   ASL DUNGEON — VOCAB & SENTENCES
   ---------------------------------------------------------------------
   This is the only file you need to edit to change the words.

   WORDS
     id    : file name of the clip  ->  clips/words/<id>.mp4
     gloss : how the sign is written in English capitals
     en    : the answer students pick
     units : which unit floors it can appear on (2, 3, 4)
     cat   : category; wrong answers are pulled from the same category
             so students have to really read the sign

   Words marked  // ADDED  were filled in where the midterm study guide
   says "and so on". Change or delete them to match what you taught.

   SENTENCES (boss fights)
     id      : clip file  ->  clips/sentences/<id>.mp4
     gloss   : the ASL gloss you sign
     en      : correct translation
     wrong   : three wrong translations (change one detail each)
   ===================================================================== */

window.WORDS = [
  /* ---------- UNIT 2: ABOUT ME ---------- */
  { id: "name",        gloss: "NAME",        en: "name",        units: [2, 3], cat: "intro" },
  { id: "my",          gloss: "MY",          en: "my",          units: [2],    cat: "intro" },
  { id: "your",        gloss: "YOUR",        en: "your",        units: [2],    cat: "intro" },
  { id: "what",        gloss: "WHAT",        en: "what",        units: [2],    cat: "question" },
  { id: "where",       gloss: "WHERE",       en: "where",       units: [2],    cat: "question" },
  { id: "who",         gloss: "WHO",         en: "who",         units: [2, 4], cat: "question" },
  { id: "why",         gloss: "WHY",         en: "why",         units: [3],    cat: "question" },
  { id: "live",        gloss: "LIVE",        en: "live",        units: [2],    cat: "action" },
  { id: "move",        gloss: "MOVE",        en: "move",        units: [2],    cat: "action" },
  { id: "from",        gloss: "FROM",        en: "from",        units: [2],    cat: "intro" },
  { id: "michigan",    gloss: "MICHIGAN",    en: "Michigan",    units: [2],    cat: "state" },   // ADDED
  { id: "california",  gloss: "CALIFORNIA",  en: "California",  units: [2],    cat: "state" },   // ADDED
  { id: "texas",       gloss: "TEXAS",       en: "Texas",       units: [2],    cat: "state" },   // ADDED
  { id: "florida",     gloss: "FLORIDA",     en: "Florida",     units: [2],    cat: "state" },   // ADDED
  { id: "ohio",        gloss: "OHIO",        en: "Ohio",        units: [2],    cat: "state" },   // ADDED
  { id: "new-york",    gloss: "NEW-YORK",    en: "New York",    units: [2],    cat: "state" },   // ADDED
  { id: "student",     gloss: "STUDENT",     en: "student",     units: [2, 4], cat: "person" },
  { id: "teacher",     gloss: "TEACHER",     en: "teacher",     units: [2, 4], cat: "person" },
  { id: "friendly",    gloss: "FRIENDLY",    en: "friendly",    units: [2],    cat: "trait" },
  { id: "funny",       gloss: "FUNNY",       en: "funny",       units: [2],    cat: "trait" },
  { id: "shy",         gloss: "SHY",         en: "shy",         units: [2],    cat: "trait" },
  { id: "outgoing",    gloss: "OUTGOING",    en: "outgoing",    units: [2],    cat: "trait" },
  { id: "smart",       gloss: "SMART",       en: "smart",       units: [2],    cat: "trait" },
  { id: "nice",        gloss: "NICE",        en: "nice",        units: [2],    cat: "trait" },
  { id: "red",         gloss: "RED",         en: "red",         units: [2],    cat: "color" },
  { id: "orange",      gloss: "ORANGE",      en: "orange",      units: [2],    cat: "color" },
  { id: "yellow",      gloss: "YELLOW",      en: "yellow",      units: [2],    cat: "color" },
  { id: "green",       gloss: "GREEN",       en: "green",       units: [2],    cat: "color" },
  { id: "blue",        gloss: "BLUE",        en: "blue",        units: [2],    cat: "color" },
  { id: "purple",      gloss: "PURPLE",      en: "purple",      units: [2],    cat: "color" },
  { id: "pink",        gloss: "PINK",        en: "pink",        units: [2],    cat: "color" },
  { id: "brown",       gloss: "BROWN",       en: "brown",       units: [2],    cat: "color" },
  { id: "black",       gloss: "BLACK",       en: "black",       units: [2],    cat: "color" },
  { id: "white",       gloss: "WHITE",       en: "white",       units: [2],    cat: "color" },
  { id: "gray",        gloss: "GRAY",        en: "gray",        units: [2],    cat: "color" },
  { id: "favorite",    gloss: "FAVORITE",    en: "favorite",    units: [2, 3], cat: "opinion" },
  { id: "like",        gloss: "LIKE",        en: "like",        units: [2, 3], cat: "opinion" },
  { id: "dont-like",   gloss: "DON'T-LIKE",  en: "don't like",  units: [2, 3], cat: "opinion" },
  { id: "read",        gloss: "READ",        en: "read",        units: [2],    cat: "hobby" },   // ADDED
  { id: "draw",        gloss: "DRAW",        en: "draw",        units: [2],    cat: "hobby" },   // ADDED
  { id: "sing",        gloss: "SING",        en: "sing",        units: [2],    cat: "hobby" },   // ADDED
  { id: "dance",       gloss: "DANCE",       en: "dance",       units: [2],    cat: "hobby" },   // ADDED
  { id: "swim",        gloss: "SWIM",        en: "swim",        units: [2],    cat: "hobby" },   // ADDED
  { id: "play-games",  gloss: "PLAY GAMES",  en: "play games",  units: [2],    cat: "hobby" },   // ADDED
  { id: "sports",      gloss: "SPORTS",      en: "sports",      units: [2],    cat: "hobby" },   // ADDED

  /* ---------- UNIT 3: SCHOOL LIFE ---------- */
  { id: "school",      gloss: "SCHOOL",      en: "school",      units: [3],    cat: "school" },
  { id: "high-school", gloss: "HIGH-SCHOOL", en: "high school", units: [3],    cat: "school" },
  { id: "class",       gloss: "CLASS",       en: "class",       units: [3],    cat: "school" },  // ADDED
  { id: "grade",       gloss: "GRADE",       en: "grade",       units: [3],    cat: "school" },
  { id: "freshman",    gloss: "FRESHMAN",    en: "freshman",    units: [3],    cat: "year" },
  { id: "sophomore",   gloss: "SOPHOMORE",   en: "sophomore",   units: [3],    cat: "year" },
  { id: "junior",      gloss: "JUNIOR",      en: "junior",      units: [3],    cat: "year" },
  { id: "senior",      gloss: "SENIOR",      en: "senior",      units: [3],    cat: "year" },
  { id: "math",        gloss: "MATH",        en: "math",        units: [3],    cat: "subject" },
  { id: "english",     gloss: "ENGLISH",     en: "English",     units: [3],    cat: "subject" },
  { id: "science",     gloss: "SCIENCE",     en: "science",     units: [3],    cat: "subject" },
  { id: "history",     gloss: "HISTORY",     en: "history",     units: [3],    cat: "subject" },
  { id: "pe",          gloss: "P-E",         en: "P.E.",        units: [3],    cat: "subject" },
  { id: "art",         gloss: "ART",         en: "art",         units: [3],    cat: "subject" },
  { id: "spanish",     gloss: "SPANISH",     en: "Spanish",     units: [3],    cat: "subject" },
  { id: "asl",         gloss: "A-S-L",       en: "ASL",         units: [3],    cat: "subject" },
  { id: "bible",       gloss: "BIBLE",       en: "Bible",       units: [3],    cat: "subject" }, // ADDED
  { id: "first",       gloss: "FIRST",       en: "first",       units: [3, 4], cat: "order" },
  { id: "second",      gloss: "SECOND",      en: "second",      units: [3],    cat: "order" },
  { id: "third",       gloss: "THIRD",       en: "third",       units: [3],    cat: "order" },
  { id: "hard",        gloss: "HARD",        en: "hard",        units: [3],    cat: "reason" },
  { id: "easy",        gloss: "EASY",        en: "easy",        units: [3],    cat: "reason" },
  { id: "boring",      gloss: "BORING",      en: "boring",      units: [3],    cat: "reason" },
  { id: "fun",         gloss: "FUN",         en: "fun",         units: [3],    cat: "reason" },
  { id: "interesting", gloss: "INTERESTING", en: "interesting", units: [3],    cat: "reason" },

  /* ---------- UNIT 4: AROUND THE CAMPUS ---------- */
  { id: "office",      gloss: "OFFICE",      en: "office",      units: [4],    cat: "place" },
  { id: "library",     gloss: "LIBRARY",     en: "library",     units: [4],    cat: "place" },
  { id: "gym",         gloss: "GYM",         en: "gym",         units: [4],    cat: "place" },
  { id: "cafeteria",   gloss: "CAFETERIA",   en: "cafeteria",   units: [4],    cat: "place" },
  { id: "classroom",   gloss: "CLASSROOM",   en: "classroom",   units: [4],    cat: "place" },
  { id: "bathroom",    gloss: "BATHROOM",    en: "bathroom",    units: [4],    cat: "place" },
  { id: "hallway",     gloss: "HALLWAY",     en: "hallway",     units: [4],    cat: "place" },
  { id: "parking-lot", gloss: "PARKING-LOT", en: "parking lot", units: [4],    cat: "place" },
  { id: "principal",   gloss: "PRINCIPAL",   en: "principal",   units: [4],    cat: "person" },
  { id: "secretary",   gloss: "SECRETARY",   en: "secretary",   units: [4],    cat: "person" },
  { id: "counselor",   gloss: "COUNSELOR",   en: "counselor",   units: [4],    cat: "person" },
  { id: "coach",       gloss: "COACH",       en: "coach",       units: [4],    cat: "person" },
  { id: "friend",      gloss: "FRIEND",      en: "friend",      units: [4],    cat: "person" },
  { id: "phone",       gloss: "PHONE",       en: "phone",       units: [4],    cat: "item" },
  { id: "keys",        gloss: "KEYS",        en: "keys",        units: [4],    cat: "item" },
  { id: "backpack",    gloss: "BACKPACK",    en: "backpack",    units: [4],    cat: "item" },
  { id: "book",        gloss: "BOOK",        en: "book",        units: [4],    cat: "item" },
  { id: "jacket",      gloss: "JACKET",      en: "jacket",      units: [4],    cat: "item" },
  { id: "walk",        gloss: "WALK",        en: "walk",        units: [4],    cat: "story" },
  { id: "run",         gloss: "RUN",         en: "run",         units: [4],    cat: "story" },
  { id: "lost",        gloss: "LOST",        en: "lost",        units: [4],    cat: "story" },
  { id: "look-for",    gloss: "LOOK-FOR",    en: "look for",    units: [4],    cat: "story" },
  { id: "find",        gloss: "FIND",        en: "find",        units: [4],    cat: "story" },
  { id: "know",        gloss: "KNOW",        en: "know",        units: [4],    cat: "story" },
  { id: "then",        gloss: "THEN",        en: "then",        units: [4],    cat: "order" },
  { id: "finish",      gloss: "FINISH",      en: "finish",      units: [4],    cat: "order" },
];

window.SENTENCES = [
  /* ---------- UNIT 2 ---------- */
  { id: "u2-s1", units: [2], gloss: "MY NAME WHAT? YOUR NAME WHAT?",
    en: "My name is ___. What's your name?",
    wrong: ["Where do you live?", "Who is your teacher?", "What is your favorite color?"] },
  { id: "u2-s2", units: [2], gloss: "ME LIVE MICHIGAN. ME FROM TEXAS.",
    en: "I live in Michigan. I'm from Texas.",
    wrong: ["I live in Texas. I'm from Michigan.", "I live in Michigan. I'm moving to Texas.", "I live in Ohio. I'm from Texas."] },
  { id: "u2-s3", units: [2], gloss: "MY FAVORITE COLOR BLUE",
    en: "My favorite color is blue.",
    wrong: ["My favorite color is green.", "I don't like blue.", "Your favorite color is blue."] },
  { id: "u2-s4", units: [2], gloss: "ME LIKE READ, DON'T-LIKE SWIM",
    en: "I like to read, but I don't like to swim.",
    wrong: ["I like to swim, but I don't like to read.", "I like to read and swim.", "I like to draw, but I don't like to swim."] },
  { id: "u2-s5", units: [2], gloss: "SHE FUNNY, FRIENDLY",
    en: "She is funny and friendly.",
    wrong: ["She is shy and friendly.", "She is funny and smart.", "She is outgoing and nice."] },
  { id: "u2-s6", units: [2], gloss: "YOU STUDENT? YES, ME STUDENT",
    en: "Are you a student? Yes, I'm a student.",
    wrong: ["Are you a teacher? Yes, I'm a teacher.", "Are you a student? No, I'm a teacher.", "Is she a student? Yes, she's a student."] },

  /* ---------- UNIT 3 ---------- */
  { id: "u3-s1", units: [3], gloss: "ME FRESHMAN HIGH-SCHOOL",
    en: "I'm a freshman in high school.",
    wrong: ["I'm a senior in high school.", "I'm a sophomore in high school.", "I'm a junior in high school."] },
  { id: "u3-s2", units: [3], gloss: "MY FAVORITE CLASS ART",
    en: "My favorite class is art.",
    wrong: ["My favorite class is math.", "I don't like art class.", "My first class is art."] },
  { id: "u3-s3", units: [3], gloss: "FIRST CLASS MATH, SECOND SCIENCE",
    en: "My first class is math, then second is science.",
    wrong: ["My first class is science, then second is math.", "My first class is math, then third is science.", "My first class is history, then second is science."] },
  { id: "u3-s4", units: [3], gloss: "ME DON'T-LIKE HISTORY. WHY? BORING",
    en: "I don't like history. Why? It's boring.",
    wrong: ["I like history. Why? It's interesting.", "I don't like history. Why? It's hard.", "I don't like English. Why? It's boring."] },
  { id: "u3-s5", units: [3], gloss: "SPANISH HARD, A-S-L EASY",
    en: "Spanish is hard, but ASL is easy.",
    wrong: ["Spanish is easy, but ASL is hard.", "Spanish is fun, but ASL is easy.", "English is hard, but ASL is easy."] },
  { id: "u3-s6", units: [3], gloss: "P-E FUN, INTERESTING",
    en: "P.E. is fun and interesting.",
    wrong: ["P.E. is boring and hard.", "Art is fun and interesting.", "P.E. is fun and easy."] },

  /* ---------- UNIT 4 ---------- */
  { id: "u4-s1", units: [4], gloss: "ME LOST MY KEYS",
    en: "I lost my keys.",
    wrong: ["I found my keys.", "I lost my phone.", "I'm looking for my backpack."] },
  { id: "u4-s2", units: [4], gloss: "ME LOOK-FOR LIBRARY, GYM",
    en: "I looked for it in the library and the gym.",
    wrong: ["I looked for it in the cafeteria and the gym.", "I found it in the library.", "I looked for it in the office and the hallway."] },
  { id: "u4-s3", units: [4], gloss: "FIRST ME WALK CAFETERIA, THEN OFFICE",
    en: "First I walked to the cafeteria, then the office.",
    wrong: ["First I ran to the cafeteria, then the office.", "First I walked to the office, then the cafeteria.", "First I walked to the cafeteria, then the library."] },
  { id: "u4-s4", units: [4], gloss: "PRINCIPAL FIND MY BACKPACK",
    en: "The principal found my backpack.",
    wrong: ["The coach found my backpack.", "The principal found my jacket.", "The principal lost my backpack."] },
  { id: "u4-s5", units: [4], gloss: "WHO FIND MY PHONE? ME DON'T-KNOW",
    en: "Who found my phone? I don't know.",
    wrong: ["Where is my phone? I don't know.", "Who found my book? I don't know.", "Who found my phone? The counselor did."] },
  { id: "u4-s6", units: [4], gloss: "ME RUN HALLWAY, FIND JACKET. FINISH!",
    en: "I ran down the hallway and found my jacket. Done!",
    wrong: ["I walked down the hallway and found my jacket.", "I ran down the hallway and lost my jacket.", "I ran to the parking lot and found my jacket."] },
];
