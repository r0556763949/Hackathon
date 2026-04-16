const express = require("express");
const { createConversationEntity } = require("./conversationService");

const app = express();
app.use(express.json());

app.get("/", (_req, res) => {
  res.send("השרת עובד!");
});

app.post("/conversation", async (req, res) => {
  const { candidateId, answers } = req.body;

  if (!candidateId || !Array.isArray(answers)) {
    return res.status(400).json({
      error: "Missing required fields: candidateId and answers must be provided.",
    });
  }

  try {
    const conversationEntity = await createConversationEntity(candidateId, answers);
    return res.status(200).json(conversationEntity);
  } catch (error) {
    console.error("Error creating conversation entity:", error);
    return res.status(500).json({ error: error.message || "Internal server error" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


