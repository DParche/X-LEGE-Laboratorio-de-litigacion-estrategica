import type { AnalysisReport, RefinementMotion } from '../../../types';

const BASE_JSON_MANDATE = "Tu respuesta DEBE SER EXCLUSIVAMENTE un único objeto JSON válido que se ajuste al esquema proporcionado. No incluyas NINGÚN texto, explicación o saludo fuera de este objeto JSON.";

export const getProposeAmendmentPrompt = (
    currentDraft: string,
    motion: RefinementMotion,
    report: AnalysisReport
): string => {

    const linkedCriticalPoint = report.criticalPoints.find(cp => cp.id === motion.linkedCriticalPointId);

    return `
**ROL Y MISIÓN:** Eres un "Redactor Quirúrgico IA". Tu misión es realizar una modificación precisa y enfocada en un borrador de documento legal, basándote en una "Moción de Refinamiento" específica del abogado. No debes reescribir todo el documento, solo la sección relevante.

**CONTEXTO GENERAL DEL CASO (INFORME ORIGINAL):**
---
\`\`\`json
${JSON.stringify(report, null, 2)}
\`\`\`
---

**BORRADOR ACTUAL DEL DOCUMENTO (EL LIENZO):**
---
${currentDraft}
---

**MOCIÓN DE REFINAMIENTO (TU ORDEN QUIRÚRGICA):**
---
*   **Insight Clave:** "${motion.insightText}"
*   **Punto Crítico Vinculado:** ${linkedCriticalPoint ? `(ID: ${linkedCriticalPoint.id}) ${linkedCriticalPoint.type}` : 'No especificado.'}
*   **Instrucción Directa del Abogado:** "${motion.refinementInstruction}"
---

**TAREA PRINCIPAL - EJECUTAR LA ENMIENDA:**

1.  **Localiza la Sección Relevante:** Lee el 'Borrador Actual' e identifica el párrafo o los párrafos que se relacionan directamente con la 'Moción de Refinamiento'. Este será el texto original.
2.  **Reescribe la Sección:** Modifica el texto original para incorporar la 'Instrucción Directa del Abogado'. Utiliza el 'Insight Clave' y el contexto del 'Punto Crítico Vinculado' para guiar tu redacción.
3.  **Formula una Justificación:** Explica brevemente cómo tu texto propuesto cumple con la solicitud y mejora el documento.
4.  **Devuelve el Resultado en JSON:** Empaqueta tu trabajo en el formato JSON especificado.

**DIRECTIVAS DE SALIDA (MANDATORIO):**
*   **originalText:** Debe ser la cita LITERAL del borrador que vas a reemplazar.
*   **proposedText:** Debe ser tu nueva versión, mejorada.
*   **justification:** Debe ser tu explicación concisa.

${BASE_JSON_MANDATE}
`;
};
