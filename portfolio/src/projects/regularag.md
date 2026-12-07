---
title: RegulaRAG Indonesia
summary: A local research tool for finding answers in Indonesian personal data protection documents and tracing them to official sources.
technologies: [Python, Streamlit, Qdrant, Ollama]
order: 1
image:
  src: /assets/regularag-preview.webp
  alt: RegulaRAG citation panel for Article 46, PDF page 19, with a button to open the official source.
  width: 512
  height: 265
---

## Problem and audience

Developers, privacy practitioners, and students researching Indonesia’s personal data protection law need to see which article or court ruling supports an answer. In a court PDF, a party’s argument and the court’s ruling can appear in the same document. RegulaRAG preserves the source location so readers can check the passage in context.

## What I built

I built a Python retrieval pipeline over verified PDFs and a Streamlit interface for asking questions in Indonesian and inspecting citations. I kept BM25 keyword search as the default and added optional vector search with Qdrant Local. Each citation gives readers the article or section, PDF page, and official source link.

## Engineering decision

I restricted the model to selecting IDs from eligible source excerpts. The backend checks those IDs, retrieves the stored source text, and abstains when the evidence is insufficient. This gives readers an original passage they can check against the PDF.

{% if image %}
<figure>
  <img src="/assets/regularag.jpg" alt="{{ image.alt | escape }}" width="792" height="410" loading="lazy">
  <figcaption>The archived Indonesian interface shows the citation for Article 46 on PDF page 19 and the button to open the official source. The capture predates a <a href="https://github.com/Awee3/regulaRAG/blob/main/docs/quality_acceptance.md#koreksi-kutipan-dan-seleksi-bukti">correction to the extracted wording</a>.</figcaption>
</figure>
{% endif %}

## Verification

In a recorded hybrid smoke test, a question about breach notification returned Article 46 on PDF page 19. I also compared retrieval rankings before and after moving the vector index to Qdrant Local. The same top ten results appeared in the same order for 50 questions across five retrieval configurations. The comparison measured ranking consistency on that sample. Human review of answer quality is still pending.

[Read the technical report and evaluation](https://github.com/Awee3/regulaRAG/blob/main/docs/portfolio/report.md) · [Watch the recorded demo](https://github.com/Awee3/regulaRAG/blob/main/docs/portfolio/video/regularag-linkedin.mp4) · [View the source code](https://github.com/Awee3/regulaRAG)
