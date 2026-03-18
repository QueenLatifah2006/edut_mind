import { GoogleGenAI, Type } from "@google/genai";
import { Content, User } from "../types";

export async function getAiRecommendations(user: User, contents: Content[]): Promise<string[]> {
  /* On instancie l'API au moment de l'appel pour garantir la récupération de la clé API la plus récente */
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    En tant qu'expert en orientation pédagogique, analyse le profil de l'étudiant suivant et recommande les 3 meilleurs contenus parmi la liste fournie.
    Étudiant: ${JSON.stringify({ name: user.name, interests: user.interests })}
    Contenus disponibles: ${contents.map(c => `ID:${c.id} - Title:${c.title} - Category:${c.category}`).join(', ')}
    
    Réponds avec un tableau JSON contenant uniquement les IDs recommandés.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        /* Fix: Use responseSchema to ensure the AI returns a valid JSON array of strings */
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
            description: "ID of the recommended content"
          }
        }
      }
    });

    /* Use the .text property directly to access the extracted string output */
    const text = response.text || '[]';
    const result = JSON.parse(text);
    
    return Array.isArray(result) ? result : [];
  } catch (error) {
    console.error("Erreur Recommandation IA:", error);
    /* Fallback intelligent basé sur les mots-clés des intérêts */
    return contents
      .filter(c => user.interests.some(interest => 
        c.category.toLowerCase().includes(interest.toLowerCase()) || 
        c.title.toLowerCase().includes(interest.toLowerCase())
      ))
      .map(c => c.id)
      .slice(0, 3);
  }
}