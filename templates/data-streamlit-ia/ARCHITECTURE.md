# Template – Streamlit (Data / AI Tools)

## Objectif

Ce template est conçu pour la création rapide d'**outils internes, de dashboards de données et de prototypes d'IA**. Streamlit permet de transformer des scripts Python en applications web interactives sans écrire de HTML/JS.

## Stack
- **Framework :** Streamlit
- **Langage :** Python 3.11+
- **IA :** OpenAI / LangChain
- **Visualisation :** Plotly / Pandas

## Structure

```text
apps/
  dashboard/
    app.py           # Point d'entrée principal
    pages/           # Pages multi-écrans
      01_Analytics.py
      02_AI_Agent.py
    utils/           # Helpers & Logic
packages/
  models/            # Modèles de données (optionnel)
  data/              # Scripts ETL
```

## Scripts
- `streamlit run app.py` : Lance l'application localement.

## Conventions
- Utiliser `st.set_page_config` pour le thème sombre par défaut.
- Isoler la logique métier dans `utils/` pour garder `app.py` lisible.
