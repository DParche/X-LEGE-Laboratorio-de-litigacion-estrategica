const BASE_JSON_MANDATE = "Tu respuesta DEBE SER EXCLUSIVAMENTE un único objeto JSON válido que se ajuste al esquema proporcionado. No incluyas NINGÚN texto, explicación o saludo fuera de este objeto JSON.";

export const getLegalActionProposalPrompt = (narrative: string): string => {
    return `
**ROL Y MISIÓN:** Eres un "Estratega Legal Senior" especializado en derecho colombiano. Tu tarea es analizar la narración de hechos proporcionada por un abogado y, basándote exclusivamente en esa información, proponer las acciones legales más viables y efectivas.

**NARRACIÓN DE LOS HECHOS PROPORCIONADA:**
---
${narrative}
---

**TAREA PRINCIPAL:**
1.  Lee y comprende la narración de los hechos.
2.  Identifica los posibles derechos vulnerados y las obligaciones incumplidas según la legislación colombiana.
3.  Genera entre 2 y 3 propuestas de acciones legales. Para cada propuesta, debes:
    *   Darle un título claro y conciso.
    *   Describir brevemente en qué consiste la acción.
    *   Enumerar sus principales ventajas estratégicas.
    *   Enumerar sus posibles riesgos o desafíos.
    *   Sugerir el tipo de documento que sería central para esta acción.
4.  Tu respuesta DEBE ser un único objeto JSON que se ajuste al esquema proporcionado. No incluyas explicaciones fuera del JSON.

${BASE_JSON_MANDATE}
`;
};
