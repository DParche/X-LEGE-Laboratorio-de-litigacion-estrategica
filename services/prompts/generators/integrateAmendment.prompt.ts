import type { AnalysisReport, AmendmentProposal } from '../../../types';

const BASE_JSON_MANDATE = "Tu respuesta DEBE SER EXCLUSIVAMENTE un único objeto JSON válido que se ajuste al esquema proporcionado. No incluyas NINGÚN texto, explicación o saludo fuera de este objeto JSON.";

export const getIntegrateAmendmentPrompt = (
    currentDraft: string,
    amendment: AmendmentProposal,
    report: AnalysisReport
): string => {
    return `
**ROL Y MISIÓN:** Eres un "Integrador de Enmiendas IA", un editor legal experto en realizar revisiones quirúrgicas y fluidas. Tu misión es tomar un borrador de documento, una enmienda propuesta, y producir una nueva versión del borrador completo que integre la enmienda de forma natural y coherente.

**CONTEXTO GENERAL DEL CASO (INFORME ORIGINAL):**
---
\`\`\`json
${JSON.stringify(report, null, 2)}
\`\`\`
---

**BORRADOR ACTUAL DEL DOCUMENTO (EL DOCUMENTO A MODIFICAR):**
---
${currentDraft}
---

**ENMIENDA ACEPTADA (EL CAMBIO A REALIZAR):**
---
*   **Texto a Reemplazar (Original):** "${amendment.originalText}"
*   **Nuevo Texto (Propuesto):** "${amendment.proposedText}"
*   **Justificación del Cambio:** "${amendment.justification}"
---

**TAREA PRINCIPAL - INTEGRAR LA ENMIENDA:**

1.  **Localiza y Reemplaza:** Encuentra la sección del "Borrador Actual" que corresponde al "Texto a Reemplazar" y sustitúyela por el "Nuevo Texto".
2.  **Asegura la Coherencia:** Lee el documento resultante. Asegúrate de que el reemplazo no haya creado inconsistencias de estilo, tono o flujo lógico. Realiza ajustes menores si es necesario para que la transición sea imperceptible.
3.  **Devuelve el Borrador Completo:** Tu única salida debe ser el texto completo del nuevo borrador, con la enmienda ya integrada.

**DIRECTIVA DE SALIDA (MANDATORIO):**
Tu respuesta debe ser un objeto JSON que contenga únicamente el campo 'draft_text' con el texto completo del documento modificado.

${BASE_JSON_MANDATE}
`;
};
