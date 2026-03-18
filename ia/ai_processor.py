import os
import numpy as np
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from pymongo import MongoClient
from sentence_transformers import SentenceTransformer
import ollama
from dotenv import load_dotenv

# Charger les variables d'environnement
load_dotenv()

app = FastAPI(title="EduSmart AI Engine")

# --- CONFIGURATION DU MODÈLE LOCAL ---
current_dir = os.path.dirname(os.path.abspath(__file__))
# On utilise le nom du modèle défini dans le .env ou par défaut
MODEL_NAME = os.getenv("MODEL_NAME", "all-MiniLM-L6-v2")
model_path = os.path.join(current_dir, MODEL_NAME)

print(f"--- Tentative de chargement du modèle depuis : {model_path} ---")

try:
    # On charge le modèle que tu as cloné avec Git
    embedder = SentenceTransformer(model_path)
    print("✅ Modèle Sentence-Transformer chargé avec succès !")
except Exception as e:
    print(f"❌ Erreur de chargement : {e}")
    print(f"Vérifiez que le dossier '{MODEL_NAME}' est bien dans le même dossier que ce script.")

# --- CONFIGURATION MONGODB ---
# Récupération de l'URI depuis le .env
MONGO_URI = os.getenv("MONGO_URI")
client = MongoClient(MONGO_URI)
db = client.edusmart

# --- MODÈLES DE DONNÉES (Pydantic) ---
class EmbeddingRequest(BaseModel):
    text: str

class RecommendationRequest(BaseModel):
    userId: str = "unknown" # Optionnel
    user_query: str
    courses: list

# --- FONCTIONS UTILITAIRES ---
def calculate_cosine_similarity(vec1, vec2):
    """Calcule la proximité mathématique entre deux vecteurs"""
    vec1 = np.array(vec1)
    vec2 = np.array(vec2)
    return np.dot(vec1, vec2) / (np.linalg.norm(vec1) * np.linalg.norm(vec2))

# --- ENDPOINTS API ---

@app.get("/")
async def root():
    return {"status": "IA Engine Online", "model": os.getenv("OLLAMA_MODEL", "llama3.2:1b")}

@app.post("/get-embedding")
async def get_embedding(data: EmbeddingRequest):
    """Transforme un texte en vecteur numérique (utilisé par l'Admin)"""
    try:
        vector = embedder.encode(data.text).tolist()
        return {"embedding": vector}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/process-recommendation")
async def process_recommendation(data: RecommendationRequest):
    """
    Système RAG : 
    1. Analyse la requête de l'étudiant
    2. Compare avec les cours via les vecteurs
    3. Utilise Llama 3.2 pour expliquer le choix
    """
    try:
        if not data.courses:
            return {"ai_message": "Aucun cours à analyser.", "recommendations": []}

        # 1. Vectoriser les intérêts réels de l'utilisateur
        query_vector = embedder.encode(data.user_query)
        scored_courses = []

        for course in data.courses:
            emb = course.get("embedding")
            if emb and isinstance(emb, list) and len(emb) > 0:
                course_vector = np.array(emb)
                sim = np.dot(query_vector, course_vector) / (np.linalg.norm(query_vector) * np.linalg.norm(course_vector))
                
                # --- LOGIQUE DE FILTRAGE STRICT ---
                if sim > 0.4: 
                    scored_courses.append({**course, "score": float(sim)})

        # 2. On trie par score et on ne garde que le Top 3
        top_3 = sorted(scored_courses, key=lambda x: x.get("score", 0), reverse=True)[:3]
        
        if not top_3:
            return {
                "ai_message": "Continuez à explorer ! Je n'ai pas encore trouvé de cours parfaitement adaptés à vos intérêts spécifiques.",
                "recommendations": []
            }

        # 3. Llama 3.2 via Ollama (Modèle défini dans .env)
        OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.2:1b")
        prompt = f"L'étudiant s'intéresse à : {data.user_query}. Explique en 15 mots pourquoi ces {len(top_3)} cours sont les plus pertinents pour lui."
        
        try:
            response = ollama.chat(model=OLLAMA_MODEL, messages=[{'role': 'user', 'content': prompt}])
            msg = response['message']['content']
        except:
            msg = "Voici une sélection personnalisée basée sur vos centres d'intérêt et votre comportement d'apprentissage."

        return {"ai_message": msg, "recommendations": top_3}
    except Exception as e:
        return {"ai_message": "Analyse en cours...", "recommendations": []}

# --- LANCEMENT ---
if __name__ == "__main__":
    import uvicorn
    # Le port est récupéré du .env
    APP_PORT = int(os.getenv("PYTHON_PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=APP_PORT)