import type { CriticalPoint } from '../../../types';

const BASE_JSON_MANDATE = "Tu respuesta DEBE SER EXCLUSIVAMENTE un único objeto JSON válido que se ajuste al esquema proporcionado. No incluyas NINGÚN texto, explicación o saludo fuera de este objeto JSON.";

export const getLinkInsightPrompt = (
    insightText: string,
    criticalPoints: CriticalPoint[]
): string => {
    const pointsForLinking = criticalPoints.map(p => ({
        id: p.id,
        type: p.type,
        analysis: p.analysis.substring(0, 200) + '...'
    }));

    return `
**ROL Y MISIÓN:** Eres un "Asistente de IA Clasificador". Tu única misión es determinar cuál de los 'Puntos Críticos' de un caso está más semánticamente relacionado con un nuevo 'Insight' proporcionado.

**NUEVO INSIGHT A CLASIFICAR:**
---
"${insightText}"
---

**LISTA DE PUNTOS CRÍTICOS CANDIDATOS:**
---
\`\`\`json
${JSON.stringify(pointsForLinking, null, 2)}
\`\`\`
---

**TAREA PRINCIPAL:**
Lee el 'Nuevo Insight' y compáralo con cada uno de los 'Puntos Críticos Candidatos'. Identifica el punto crítico que tenga la conexión temática o argumental más fuerte con el insight.

**DIRECTIVA DE SALIDA (MANDATORIO):**
Tu respuesta debe ser un objeto JSON que contenga únicamente el campo 'linkedCriticalPointId' con el 'id' del punto crítico que has seleccionado como el más relevante.

${BASE_JSON_MANDATE}
`;
};
