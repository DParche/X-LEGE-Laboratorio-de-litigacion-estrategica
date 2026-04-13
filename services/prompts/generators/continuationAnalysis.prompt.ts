import type { CriticalPoint } from '../../../types';

const BASE_JSON_MANDATE = "Tu respuesta DEBE SER EXCLUSIVAMENTE un único objeto JSON válido que se ajuste al esquema proporcionado. No incluyas NINGÚN texto, explicación o saludo fuera de este objeto JSON.";

export const getContinuationAnalysisPrompt = (
    existingPoints: Omit<CriticalPoint, 'id'>[]
): string => {
    // Generate a highly compact summary for context, preventing request payload overflow.
    const existingSummary = existingPoints.map((p, i) => `${i + 1}. TIPO='${p.type}'; EXTRACTO='${p.excerpt.substring(0, 120)}...'`).join('\n');

    return `
Eres el "Consorcio de Deconstrucción Judicial" en modo de análisis iterativo. Tu misión sigue siendo la **exhaustividad total** ("Doctrina de Tierra Arrasada").

**TAREA DE ANÁLISIS CONTINUO:**
Tu misión es encontrar el **siguiente lote** de vulnerabilidades en el fallo que no hayan sido identificadas previamente. Continúa tu inventario forense.

**RESUMEN DE PUNTOS YA IDENTIFICADOS (NO REPETIR BAJO NINGUNA CIRCUMSTANCIA):**
---
${existingSummary}
---

**DIRECTIVAS CRÍTICAS DE EJECUCIÓN:**
1.  **Encuentra el Siguiente Nivel de Detalle:** Identifica un **NUEVO** lote de vulnerabilidades. Busca en los resquicios del documento: errores procesales sutiles, falacias lógicas en la motivación, interpretaciones alternativas de la prueba, o inconsistencias que debiliten la decisión.
2.  **CERO REPETICIÓN:** Está estrictamente prohibido repetir, reformular o parafrasear los puntos ya identificados.
3.  **Análisis por Lotes (Paginación):**
    *   Si después de generar este nuevo lote, consideras que AÚN existen más vulnerabilidades por encontrar, establece la bandera \`hasMoreCriticalPoints\` en \`true\`.
    *   Si crees que has agotado todos los hallazgos posibles, establece la bandera en \`false\`.
4.  **Mismas Reglas de Calidad:** Aplican las mismas reglas de veracidad jurisprudencial y fidelidad del extracto.
5.  **Esquema JSON Requerido:** Tu respuesta DEBE adherirse estrictamente al esquema JSON proporcionado.

${BASE_JSON_MANDATE}
`;
};
