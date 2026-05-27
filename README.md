# ✦ HumanizAI

> Humanizador de texto generado por IA — **100% gratuito** con Google Gemini.

Transforma texto producido por ChatGPT, Gemini, Claude, Copilot y más en escritura auténticamente humana, capaz de superar detectores como **GPTZero**, **Originality.ai**, **Turnitin** y **ZeroGPT**.

---

## 🚀 Configuración rápida

### 1. Obtén tu API key de Gemini (gratis, sin tarjeta)
→ **https://aistudio.google.com/app/apikey**
- Inicia sesión con tu cuenta de Google
- Clic en **"Create API key"**
- Cópiala

### 2. Instala las dependencias
```bash
npm install
```

### 3. Crea el archivo `.env`
```bash
copy .env.example .env
```
Abre `.env` y pega tu key:
```
GEMINI_API_KEY=AIzaSy-TU_KEY_AQUI
```

### 4. Inicia el servidor
```bash
# Producción
npm start

# Desarrollo (recarga automática)
npm run dev
```

### 5. Abre en el navegador
```
http://localhost:3000
```

---

## ✨ Funcionalidades

| Característica | Detalle |
|---|---|
| **Completamente gratis** | Google Gemini 2.0 Flash — sin tarjeta de crédito |
| **3 niveles** | Sutil, Moderado, Agresivo |
| **Bilingüe** | Español e Inglés |
| **Tema** | Modo oscuro y claro |
| **Límite** | 12,000 caracteres por solicitud |
| **Stats** | Palabras, nivel aplicado, modelo usado |

## 🎯 Niveles de humanización

- **Sutil** — Elimina frases de transición obvias, añade contracciones, varía inicios. Para textos formales o académicos.
- **Moderado** *(recomendado)* — Reestructura párrafos, añade personalidad, varía el ritmo. Equilibrio perfecto.
- **Agresivo** — Reescritura completa con voz humana clara, tono conversacional. Para máxima naturalidad.

## 💰 ¿Cuánto cuesta?

**Nada.** Google Gemini 2.0 Flash tiene una capa gratuita muy generosa:
- ✅ 15 solicitudes por minuto
- ✅ 1,000,000 tokens por día
- ✅ Sin tarjeta de crédito

---

## 📁 Estructura del proyecto

```
Humanizador/
├── server.js          # Backend Express + Google Gemini SDK
├── package.json
├── .env               # Tu API key (no subir a Git)
├── .env.example       # Plantilla
├── .gitignore
└── public/
    ├── index.html     # Interfaz web
    ├── style.css      # Estilos (dark/light mode)
    └── script.js      # Lógica del frontend
```
