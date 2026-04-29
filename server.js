import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";
dotenv.config();

console.log("KEY=", process.env.OPENAI_API_KEY);

const app = express();
app.use(cors());
app.use(express.json());

app.post("/chat", async (req, res) => {
  try {

    // dernier message utilisateur
    const lastMessage = req.body.messages?.at(-1)?.content?.toLowerCase() || "";

    //  base de connaissance fiable
    const knowledge = {
      president: "Sa Majesté Amon Tanoé Paul Désiré, président de la Chambre Nationale des Rois et Chefs Traditionnels de Côte d’Ivoire depuis le 2 octobre 2015.",
      mission: "La Chambre Nationale des Rois et Chefs Traditionnels a pour mission de représenter les chefs traditionnels, de préserver les coutumes et traditions, et de contribuer à la cohésion sociale et à la paix en Côte d’Ivoire."
    };

    //  détection intelligente
    const isPresidentQuestion =
      lastMessage.includes("président") &&
      (
        lastMessage.includes("qui est") ||
        lastMessage.includes("c'est qui") ||
        lastMessage.includes("nom") ||
        lastMessage.includes("actuel")
      ) &&
      lastMessage.includes("chambre");

    const isMissionQuestion =
      lastMessage.includes("mission") ||
      lastMessage.includes("rôle") ||
      lastMessage.includes("sert à quoi");

    //  réponses contrôlées
    if (isPresidentQuestion) {
      return res.json({ reply: knowledge.president });
    }

    if (isMissionQuestion) {
      return res.json({ reply: knowledge.mission });
    }

    //  appel API
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
        //"HTTP-Referer": "https://chat-ai-backend-gcwf.onrender.com",
        "X-Title": "Mon App AI"
      },
      body: JSON.stringify({
        model: "mistralai/mistral-7b-instruct",
        messages: [
          {
            role: "system",
            content: "Tu es un assistant officiel de la chambre des rois et chefs traditionnels de la Côte d'Ivoire. Réponds uniquement aux questions liées à cette institution avec des informations claires et concrètes. Si tu n’es pas sûr d’une information, dis que tu ne sais pas au lieu d’inventer. Réponds uniquement en français naturel."
          },
          ...(req.body.messages || [])
        ]
      })
    });

    //  gestion erreur API  
    const data = await response.json();
    console.log("STATUS =", response.status);
    console.log("DATA =", data);
    if (!response.ok) {
      return res.status(500).json({
        error: "Erreur API OpenRouter"
      });
    }
    console.log(data);

    //  gestion erreur API
    if (data.error) {
      return res.status(500).json({
        error: data.error.message
      });
    }

    //  récupération réponse
    let reply = data.choices?.[0]?.message?.content || "";

    //  nettoyage
    reply = reply.replace(/\(Note:.*?\)/gs, "");
    reply = reply.replace(/\(.*?\)/g, "");
    reply = reply.trim();

    res.json({ reply });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});