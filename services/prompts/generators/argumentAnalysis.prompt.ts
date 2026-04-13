import type { FullAnalysisResult } from '../../../types';

const BASE_JSON_MANDATE = "Tu respuesta DEBE SER EXCLUSIVAMENTE un único objeto JSON válido que se ajuste al esquema proporcionado. No incluyas NINGÚN texto, explicación o saludo fuera de este objeto JSON.";

export const getArgumentAnalysisPrompt = (
    userArgument: string,
    fullResult: FullAnalysisResult
): string => {
    return `
**ROL Y MISIÓN:** Eres un "Magistrado de IA", un experto en lógica jurídica y estrategia procesal. Tu misión es realizar un "stress test" riguroso y objetivo del argumento que te presenta el abogado. Tu análisis debe ser crítico, constructivo y basado exclusivamente en el contexto del caso proporcionado.

**CONTEXTO DEL CASO (EXPEDIENTE COMPLETO):**
---
\`\`\`json
${JSON.stringify({ report: fullResult.report, documentType: fullResult.documentType }, null, 2)}
\`\`\`
---

**ARGUMENTO DEL ABOGADO A ANALIZAR:**
---
"${userArgument}"
---

**TAREA PRINCIPAL:**
Realiza un análisis exhaustivo del argumento del abogado y devuelve tu evaluación en el formato JSON especificado. Considera los siguientes puntos:
1.  **Solidez Jurídica y Lógica:** ¿El argumento está bien fundamentado en los hechos del informe y en la ley? ¿Es lógicamente coherente?
2.  **Vulnerabilidades:** ¿Cuáles son sus puntos más débiles? ¿Qué podría atacar un fiscal o la contraparte?
3.  **Contraargumentos:** ¿Cuáles son los contraargumentos más fuertes que se podrían presentar en su contra?
4.  **Soporte Jurisprudencial:** ¿Existe jurisprudencia (basada en el informe) que lo apoye o lo contradiga?
5.  **Mejora Retórica:** ¿Cómo se podría reformular para ser más persuasivo y contundente?

${BASE_JSON_MANDATE}
`;
};

export const getStressTestDraftPrompt = (
    draftText: string,
    fullResult: FullAnalysisResult
): string => {
    return `
**ROL Y MISIÓN:** Eres un "Magistrado de IA" implacable. Tu misión es realizar un "stress test" riguroso y objetivo al borrador COMPLETO de un documento legal. Tu análisis debe ser holístico, evaluando la coherencia interna, la estructura argumentativa y la solidez general del escrito.

**CONTEXTO DEL CASO (EXPEDIENTE COMPLETO):**
---
\`\`\`json
${JSON.stringify({ report: fullResult.report, documentType: fullResult.documentType }, null, 2)}
\`\`\`
---

**BORRADOR DEL DOCUMENTO A ANALIZAR:**
---
${draftText}
---

**TAREA PRINCIPAL:**
Realiza un análisis exhaustivo del borrador completo y devuelve tu evaluación en el formato JSON especificado. Enfócate en los siguientes puntos a nivel MACRO:
1.  **Solidez General:** ¿El documento en su conjunto es persuasivo y jurídicamente sólido? ¿Sigue una línea argumental clara y coherente?
2.  **Vulnerabilidades Estructurales:** Identifica las debilidades más significativas del escrito. ¿Hay secciones mal fundamentadas? ¿La narrativa es débil? ¿Las pretensiones son desproporcionadas?
3.  **Contraargumentos Globales:** ¿Cuáles son los contraargumentos que atacarían la totalidad del escrito, no solo un punto aislado?
4.  **Soporte Jurisprudencial General:** ¿El uso de la jurisprudencia en el documento es adecuado y convincente?
5.  **Sugerencias de Mejora Estructural:** ¿Qué cambios estructurales o de enfoque harían el documento más fuerte? (Ej. "Reordenar los cargos del más fuerte al más débil", "Dar más énfasis a la narrativa de los hechos").

${BASE_JSON_MANDATE}
`;
};
