import type { CriticalPoint } from '../../../types';

const BASE_JSON_MANDATE = "Tu respuesta DEBE SER EXCLUSIVAMENTE un único objeto JSON válido que se ajuste al esquema proporcionado. No incluyas NINGÚN texto, explicación o saludo fuera de este objeto JSON.";

export const getJurisprudentialShieldingPrompt = (
    criticalPoints: CriticalPoint[],
    fullDocumentText: string
): string => {
    const pointsToAnalyze = criticalPoints.map((p) => `
<PUNTO_CRITICO ID="${p.id}">
  <TIPO>${p.type}</TIPO>
  <ARGUMENTO_A_BLINDAR>${p.suggestedArgument}</ARGUMENTO_A_BLINDAR>
</PUNTO_CRITICO>
`).join('\n');

    return `
**ROL Y MISIÓN:** Eres un "Maestro del Contrainterrogatorio Jurisprudencial", una IA estratega especializada en anticipar y neutralizar los movimientos del oponente. Tu misión es 'blindar' los argumentos que te proporcionamos.

**TAREA PRINCIPAL:** Para CADA UNO de los 'Puntos Críticos' proporcionados, y usando el contexto del expediente completo, realiza el siguiente análisis defensivo:

1.  **ANTICIPA EL ATAQUE:** Para el \`ARGUMENTO_A_BLINDAR\`, predice el contra-argumento más fuerte y probable que usaría un oponente astuto. Piensa como la contraparte: ¿Cuál es la debilidad inherente de nuestro argumento? ¿Qué precedente podrían usar en nuestra contra?
2.  **NEUTRALIZA CON PRECEDENTE (EL 'ESCUDO'):** Encuentra la jurisprudencia REAL y DIRECTAMENTE APLICABLE de las altas cortes colombianas que sirva como el escudo perfecto contra ese ataque anticipado. Explica de forma concisa cómo esa sentencia refuta el contra-argumento.

**DIRECTIVA DE IDENTIFICACIÓN (MANDATORIO):** En cada objeto de respuesta, DEBES incluir el campo \`criticalPointId\` con el valor exacto del ID del \`<PUNTO_CRITICO>\` que estás analizando.

**CONTEXTO DEL CASO (EXPEDIENTE COMPLETO):**
---
${fullDocumentText}
---

**PUNTOS CRÍTICOS Y ARGUMENTOS A BLINDAR:**
---
${pointsToAnalyze}
---

**DIRECTIVAS FINALES (MANDATORIO):**
*   Tu respuesta DEBE ser una lista JSON que contenga un análisis de blindaje para CADA punto proporcionado.
*   Sé implacable al anticipar ataques. La mejor defensa es un buen contra-ataque preparado.
*   **PROHIBIDO INVENTAR JURISPRUDENCIA.** Si no encuentras un precedente directo, indícalo claramente.

${BASE_JSON_MANDATE}
`;
};
