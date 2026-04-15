console.log("Hello world");
const express = require("express");
const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("השרת עובד!");
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});

const { createConversationEntity } = require("./conversationService");
//const { calculateFinalScore } = require("./scoreService");

async function test() {
   const candidateId = "candidate123";
   const answers = [

"כן, אפשר להתחיל",

"פתח תקווה, זמינות מיידית",

"עבדתי כנציגת מכירות בחברת תקשורת, הייתי בקשר יומיומי עם לקוחות וניסיתי לשדרג להם חבילות",

"היה לקוח מאוד כועס שלא רצה לשמוע, הצלחתי להרגיע אותו ובסוף גם למכור לו מוצר, זה היה מאתגר אבל מאוד מספק",

"פחות אהבתי מצבים שלא הצלחתי לסגור עסקה למרות מאמץ",

"כן, הייתי מנסה להבין את ההתנגדות של הלקוח ולהציע פתרון אחר שיותר מתאים לו",

"כן, עבדתי עם יעדים חודשיים וכשראיתי שאני לא עומדת בהם ניסיתי לשפר את הגישה שלי ונשארתי יותר זמן"

]

   try {
   const conversationEntity = await createConversationEntity(candidateId, answers);
    console.log("Conversation Entity:", JSON.stringify(conversationEntity, null, 2));
  } catch (error) {
     console.error("Error creating conversation entity:", error.message);
   }
}

test();


