import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.post("/chat", async (req, res) => {
  try {
    const lastMessage = req.body.messages?.at(-1)?.content?.toLowerCase() || "";

    // =========================
    // BASE DE CONNAISSANCE FIABLE
    // =========================
    const knowledge = {
      president:
        "Le président de la Chambre Nationale des Rois et Chefs Traditionnels de Côte d’Ivoire est Sa Majesté Amon Tanoé Paul Désiré, en fonction depuis le 2 octobre 2015.",

      role:
        "La Chambre Nationale des Rois et Chefs Traditionnels à pour rôle culturel de préserver les us et coutumes, valoriser les traditions ivoiriennes maintenir l’identité culturelle. \n Elle a rôle social et politique la médiation dans les conflits (communautaires, fonciers, politiques), la promotion de la paix et du vivre-ensemble et le renforcement de la cohésion sociale. \n La Chambre Nationale des Rois et Chefs Traditionnels représente les autorités traditionnelles ivoiriennes et joue un rôle consultatif auprès de l’État.",

      mission:
        "Elle a pour mission de préserver les coutumes et traditions, de promouvoir la cohésion sociale, de contribuer à la paix, et de participer à la gestion des conflits.",

      creation:
        "La Chambre Nationale des Rois et Chefs Traditionnels de Côte d’Ivoire a été créée par la Constitution de 2016.",

      nature:
        "C’est une institution consultative de la République de Côte d’Ivoire.",

      composition:
        "Elle est composée de rois, chefs traditionnels et autorités coutumières représentant les différentes régions du pays.",

      organisation:
        "La Chambre est organisée en plusieurs organes dont l’Assemblée générale, le Bureau et des commissions spécialisées.",

      siege:
        "Le siège de la Chambre Nationale des Rois et Chefs Traditionnels est situé à Yamoussoukro.",

      objectif:
        "Son objectif est de valoriser les traditions ivoiriennes tout en contribuant à la stabilité sociale et au développement du pays."
    };

    // =========================
    // DETECTION DES INTENTIONS
    // =========================
    const contains = (words) => words.some((w) => lastMessage.includes(w));

        // =========================
    // REPONSE COMPLETE
    // =========================
    if (
      contains(["tout savoir", "présentation", "informations", "parle moi", "explique"])
    ) {
      return res.json({
        reply: `📌 Création : ${knowledge.creation}

🏛️ Nature : ${knowledge.nature}

👑 Président : ${knowledge.president}

🎯 Missions : ${knowledge.mission}

⚖️ Rôle : ${knowledge.role}

🎯 Objectif : ${knowledge.objectif}

🏢 Organisation : ${knowledge.organisation}

📍 Siège : ${knowledge.siege}

👥 Composition : ${knowledge.composition}`
      });
    }

    // =========================
    // REPONSES SIMPLES
    // =========================

  

    if (contains(["président", "dirige", "chef"]) && contains(["chambre"])) {
      return res.json({ reply: knowledge.president });
    }

    if (contains(["mission", "rôle", "sert", "fonction"])) {
      return res.json({ reply: knowledge.mission });
    }

    if (contains(["création", "créée", "date", "quand"])) {
      return res.json({ reply: knowledge.creation });
    }

    if (contains(["c'est quoi", "définition", "nature"])) {
      return res.json({ reply: knowledge.nature });
    }

    if (contains(["composition", "membres", "qui compose"])) {
      return res.json({ reply: knowledge.composition });
    }

    if (contains(["organisation", "structure"])) {
      return res.json({ reply: knowledge.organisation });
    }

    if (contains(["siège", "localisation", "où"])) {
      return res.json({ reply: knowledge.siege });
    }

    if (contains(["objectif", "but"])) {
      return res.json({ reply: knowledge.objectif });
    }

    // =========================
    // APPEL IA AVEC CONTROLE STRICT
    // =========================
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
        "X-Title": "CNRCT Assistant"
      },
      body: JSON.stringify({
        model: "openrouter/auto",
        messages: [
          {
            role: "system",
            content: `
Tu es un assistant officiel de la Chambre Nationale des Rois et Chefs Traditionnels de Côte d’Ivoire.

RÈGLES STRICTES :
- Réponds uniquement en français.
- Ne JAMAIS inventer d'information.
- Si tu ne sais pas, réponds : "Je ne dispose pas de cette information pour le moment."
- Ne parle QUE de la Chambre Nationale des Rois et Chefs Traditionnels de Côte d’Ivoire.
- Réponses courtes, claires et précises.
- Interdiction de répondre en anglais.

Informations fiables :
- Institution consultative créée par la Constitution de 2016
- Président : Sa Majesté Amon Tanoé Paul Désiré
- Rôle : cohésion sociale, paix, traditions
- Siège : Yamoussoukro
`
          },
          ...(req.body.messages || [])
        ],
        temperature: 0.2 // réduit hallucination
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(500).json({
        error: "Erreur API OpenRouter"
      });
    }

    if (data.error) {
      return res.status(500).json({
        error: data.error.message
      });
    }

    let reply = data.choices?.[0]?.message?.content || "";

    // =========================
    // SECURITE ANTI-ANGLAIS
    // =========================
    if (/^[\x00-\x7F]*$/.test(reply) && reply.match(/\b(the|is|are|what|who)\b/i)) {
      reply = "Je ne peux répondre qu’en français. Pouvez-vous reformuler votre question ?";
    }

    // nettoyage
     reply = reply.replace(/\(.*?\)/g, "").trim();

    res.json({ reply });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erreur serveur interne" });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});