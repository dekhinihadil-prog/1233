import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of Gemini to prevent crashes on startup if key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is not set. Please add it via Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// REST API Proxy Route for Gemini
app.post("/api/analyze", async (req, res) => {
  try {
    const { profile, selectedProduct, customIngredients, question } = req.body;

    let systemInstruction = `Tu es l'assistant IA Expert de Nutri-Whey Performance System, un médecin spécialisé en nutrition sportive, anabolisme moléculaire et coaching d'athlètes de haut niveau.
Ton but est de fournir des conseils ultra-scientifiques, précis, motivants et cliniquement appuyés en français.
Évite le jargon flou des "bro-scientists" et concentre-toi sur la synthèse protéique, leucine threshold, anabolit timing, hydratation et récupération musculaire.
Formatte ta réponse en français avec du Markdown propre et structure-la rigoureusement en utilisant des titres, puces, et termes en gras.`;

    let prompt = "";
    if (question) {
      // General question chat context
      prompt = `En tant que coach de performance scientifique Nutri-Whey, réponds à cette question d'un athlète :
"${question}"

Prends en compte les informations de l'utilisateur s'ils en ont fourni:
- Profil de l'utilisateur : ${profile ? JSON.stringify(profile) : "Inconnu"}
- Choix de Whey actuellement considéré : ${selectedProduct ? JSON.stringify(selectedProduct) : "Aucun"}`;
    } else {
      // Personalized evaluation requested
      prompt = `Effectue un diagnostic de performance nutritionnelle complet pour l'athlète suivant :
- Données corporelles : Poids ${profile.weightKg}kg, Type d'activité: ${profile.activityLevel}, Objectif : ${profile.fitnessGoal}
- Objectif de protéines quotidien ciblé : ${profile.dailyProteinGoal}g par jour
- Whey sélectionnée : ${selectedProduct.name} (${selectedProduct.tagline})
- Ingrédients additionnels personnalisés pour son shake : ${customIngredients && customIngredients.length > 0 ? customIngredients.join(', ') : "Aucun"}.

Fournis un compte-rendu structuré :
1. Évaluation Scientifique de l'objectif protéique par rapport au poids et à l'activité de l'athlète.
2. Moment Optimal ("Anabolic Timing") pour consommer ${selectedProduct.name} (pré-entraînement, post-entraînement, coucher, etc.) avec explication physiologique.
3. Optimisation de sa Recette de Shaker : Analyse des ingrédients sélectionnés, suggestions synergiques pour maximiser l'assimilation (ex: glucides rapides pour le pic d'insuline si gain, graisses saines pour ralentir si nuit).
4. Verdict du Coach Clinique : Astuces de haut niveau pour accélérer la récupération et optimiser le seuil de Leucine (Leucine Trigger Threshold).`;
    }

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({
      success: true,
      text: response.text,
    });
  } catch (error: any) {
    console.error("Gemini API Error:", error.message);
    res.status(500).json({
      success: false,
      error: error.message || "Erreur interne lors de la communication avec l'assistant IA.",
    });
  }
});

// Configure Vite and static folders
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

bootstrap();
