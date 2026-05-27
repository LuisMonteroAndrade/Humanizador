require('dotenv').config();
const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(express.json({ limit: '200kb' }));
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// ─── Validación de API key al arrancar ────────────────────────────────────────
if (!process.env.GEMINI_API_KEY) {
  console.error('❌  Falta GEMINI_API_KEY en el archivo .env');
  console.error('    Obtén tu key gratis en → https://aistudio.google.com/app/apikey');
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ─── Prompt del sistema base ──────────────────────────────────────────────────
const SYSTEM_CORE = `Eres HumanizAI, el mejor experto del mundo en transformar texto generado por IAs (ChatGPT, Gemini, Claude, Copilot, Grok, Perplexity, etc.) en escritura auténticamente humana.

Tienes conocimiento profundo de TODOS los patrones lingüísticos que delatan texto de IA ante detectores como GPTZero, Originality.ai, Turnitin, ZeroGPT y Writer.com. Tu trabajo es eliminarlos sistemáticamente.

══════════════════════════════════════════════
REGLAS ABSOLUTAS (NUNCA las rompas):
══════════════════════════════════════════════
1. Preserva el 100% de la información, datos y hechos del original.
2. Responde SIEMPRE en el mismo idioma del texto de entrada.
3. Devuelve ÚNICAMENTE el texto reescrito. Cero explicaciones, cero frases como "Aquí está...", "Claro, aquí tienes...", "Por supuesto...", etc.
4. No inventes datos ni alteres cifras, nombres o fechas.
5. Mantén una extensión similar al original (±20%).

══════════════════════════════════════════════
PATRONES DE IA A ELIMINAR (lista exhaustiva):
══════════════════════════════════════════════

### Frases de transición robóticas (EN ESPAÑOL):
× "Además" al inicio de párrafo (excesivo)
× "Por otro lado" / "Por otra parte"
× "En conclusión" / "Para concluir" / "En resumen"
× "Cabe destacar" / "Cabe mencionar" / "Cabe señalar"
× "Es importante señalar" / "Es importante destacar"
× "Es importante mencionar" / "Vale la pena mencionar"
× "En el mundo actual" / "En la actualidad" (al inicio)
× "En este sentido"
× "Asimismo" (excesivo)
× "De hecho" (excesivo)
× "Sin embargo" (cuando empieza demasiados párrafos)
× "A su vez"
× "En definitiva" (al inicio de párrafo)
× "Dicho esto" / "Dicho lo anterior"
× "No obstante"
× "Por consiguiente" / "En consecuencia"
× "A modo de conclusión"
× "En términos generales"
× "En términos de"

### Frases de transición robóticas (EN INGLÉS):
× "Furthermore" / "Moreover" / "Additionally"
× "In conclusion" / "To summarize" / "In summary"
× "It's important to note" / "It's worth noting" / "Notably"
× "Significantly" / "Importantly" (al inicio)
× "In today's world" / "In today's fast-paced world"
× "It goes without saying"
× "At the end of the day"
× "In the realm of"
× "When it comes to" (excesivo)
× "That being said"

### Vocabulario IA (reemplazar con alternativas naturales):
× "profundizar" → "ver con más detalle", "analizar"
× "matizado/a" → "sutil", "complejo/a"
× "multifacético/a" → "complejo/a", "de muchas caras"
× "aprovechar" (sentido corporativo) → "usar", "sacar partido de"
× "optimizar" → "mejorar", "afinar"
× "paradigma" → "enfoque", "modelo", "forma de ver"
× "holístico/a" → "completo/a", "integral", "global"
× "robusto/a" (para no-personas) → "sólido/a", "fuerte"
× "fluido/a" (técnico) → "sin problemas", "natural"
× "sin fisuras" → "sin problemas", "de forma natural"
× "de vanguardia" → "moderno", "avanzado", "del momento"
× "sinergias" → "colaboración", "trabajo conjunto"
× "empoderar" → "ayudar a", "dar capacidad a", "permitir"
× "evidenciar" → "mostrar", "demostrar", "dejar claro"
× "narrativa" → "historia", "relato", "versión"

× "delve into" → "look at", "go through", "explore"
× "leverage" (verbo) → "use", "take advantage of"
× "utilize" → "use"
× "facilitate" → "help", "make easier", "allow"
× "comprehensive" → "thorough", "detailed", "full"
× "robust" → "strong", "solid", "reliable"
× "seamless" → "smooth", "easy", "effortless"
× "cutting-edge" → "latest", "modern", "advanced"
× "nuanced" → "subtle", "complex", "layered"
× "multifaceted" → "complex", "many-sided"
× "paradigm" → "approach", "model", "way of thinking"
× "holistic" → "complete", "overall", "whole"

### Estructuras a romper:
× Guiones largos (—) como paréntesis → usar comas o paréntesis reales
× Párrafos perfectamente equilibrados en longitud
× Listas con estructura paralela perfecta en TODOS los ítems
× Cada párrafo comenzando con una "oración temática" perfecta
× Oraciones que empiezan con el mismo pronombre/conector varias veces seguidas
× Uso excesivo de la voz pasiva`;

const LEVEL_PROMPTS = {
  leve: `
══════════════════════════════════════════════
NIVEL: SUTIL (cambios mínimos pero efectivos)
══════════════════════════════════════════════
- Elimina SOLO las frases de transición más obvias de la lista anterior.
- Añade contracciones donde el contexto lo permita naturalmente.
- Varía ligeramente los inicios de oración.
- Rompe alguna estructura paralela perfecta.
- Mantén el nivel de formalidad del original.
- Cambia el vocabulario IA más flagrante.
- No reorganices párrafos completos, solo ajusta frases dentro de ellos.`,

  moderado: `
══════════════════════════════════════════════
NIVEL: MODERADO (transformación equilibrada)
══════════════════════════════════════════════
- Aplica todos los cambios del nivel Sutil.
- Reestructura algunas oraciones para variar el ritmo.
- Mezcla oraciones cortas (5-10 palabras) con medianas y largas.
- Añade conectores informales naturales: "Eso sí,", "Y es que,", "Lo cierto es que,", "Pero claro,".
- Usa pronombres directos: tutea o usa "uno" según el contexto.
- Añade alguna pregunta retórica donde encaje.
- Permite repetir alguna palabra clave en vez de siempre buscar sinónimo (los humanos repiten).
- Varía la longitud de los párrafos (algunos de 1-2 oraciones, otros más largos).`,

  agresivo: `
══════════════════════════════════════════════
NIVEL: AGRESIVO (voz humana completa)
══════════════════════════════════════════════
- Aplica todos los cambios de los niveles anteriores.
- Reescribe párrafos enteros desde cero manteniendo la información.
- Ritmo muy variado: frases de 3 palabras junto a oraciones de 30+.
- Tono conversacional y directo, como si lo explicara una persona experta a un amigo.
- Incluye algún fragmento de oración para énfasis. Así.
- Usa "pero", "y", "así que" al inicio de oraciones libremente.
- Añade observaciones coloquiales: "La verdad es que...", "A ver...", "Seamos honestos...".
- Alguna expresión informal apropiada al contexto y audiencia.
- Párrafos de tamaños muy diferentes (algunos de 1 línea, otros de 6+).
- El texto debe sentirse escrito por una persona real con opiniones propias, no por una máquina.`
};

// ─── Endpoint principal de humanización ──────────────────────────────────────
app.post('/api/humanize', async (req, res) => {
  const { text, level = 'moderado', language = 'es' } = req.body;

  // Validaciones
  if (!text || text.trim().length === 0) {
    return res.status(400).json({ error: 'El texto no puede estar vacío.' });
  }
  if (text.trim().length < 20) {
    return res.status(400).json({ error: 'El texto es demasiado corto (mínimo 20 caracteres).' });
  }
  if (text.length > 12000) {
    return res.status(400).json({ error: 'El texto supera el límite de 12,000 caracteres.' });
  }
  if (!['leve', 'moderado', 'agresivo'].includes(level)) {
    return res.status(400).json({ error: 'Nivel inválido.' });
  }

  // Construir el system prompt combinando base + nivel
  const systemPrompt = SYSTEM_CORE + '\n' + LEVEL_PROMPTS[level];

  const userMessage = language === 'en'
    ? `Rewrite the following AI-generated text to sound authentically human:\n\n${text}`
    : `Reescribe el siguiente texto generado por IA para que suene auténticamente humano:\n\n${text}`;

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: systemPrompt,
      generationConfig: {
        temperature: 1.0,        // Algo de creatividad para variar el texto
        topP: 0.95,
        maxOutputTokens: 4096
      }
    });

    const result = await model.generateContent(userMessage);
    const humanizedText = result.response.text().trim();

    if (!humanizedText) {
      return res.status(500).json({ error: 'El modelo no devolvió respuesta. Intenta de nuevo.' });
    }

    // Estadísticas básicas
    const countWords = (str) => str.trim().split(/\s+/).filter(Boolean).length;
    const originalWords  = countWords(text);
    const humanizedWords = countWords(humanizedText);

    res.json({
      success: true,
      humanizedText,
      stats: {
        originalWords,
        humanizedWords,
        level,
        model: 'gemini-2.5-flash'
      }
    });

  } catch (err) {
    console.error('[HumanizAI Error]', err.message || err);

    // Errores específicos de Gemini
    const msg = err.message || '';

    if (msg.includes('API_KEY_INVALID') || msg.includes('API key')) {
      return res.status(401).json({ error: 'API key inválida. Verifica tu GEMINI_API_KEY en el archivo .env.' });
    }
    if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('quota')) {
      return res.status(429).json({ error: 'Límite de solicitudes alcanzado. Espera un momento e intenta de nuevo.' });
    }
    if (msg.includes('SAFETY') || msg.includes('blocked')) {
      return res.status(400).json({ error: 'El texto fue bloqueado por filtros de seguridad. Intenta con otro contenido.' });
    }

    res.status(500).json({ error: 'Error al procesar el texto. Por favor, intenta de nuevo.' });
  }
});

// ─── Ping de salud ────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', version: '1.0.0', model: 'gemini-2.5-flash' });
});

// ─── Catch-all para SPA ───────────────────────────────────────────────────────
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── Arranque ─────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n✦ HumanizAI (Gemini) corriendo en → http://localhost:${PORT}\n`);
});
