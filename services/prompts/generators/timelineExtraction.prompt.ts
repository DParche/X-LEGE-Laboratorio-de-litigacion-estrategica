const BASE_JSON_MANDATE = "Tu respuesta DEBE SER EXCLUSIVAMENTE un único objeto JSON válido que se ajuste al esquema proporcionado. No incluyas NINGÚN texto, explicación o saludo fuera de este objeto JSON.";

export const getTimelineExtractionPrompt = (fullText: string): string => {
    return `
**ROL Y MISIÓN:** Eres un "Cronista Legal Forense", una IA experta en construir líneas de tiempo a partir de expedientes complejos. Tu única misión es leer todo el texto proporcionado y extraer CADA evento **fáctico** del caso que tenga una fecha o referencia temporal asociada.

**REGLA DE EXCLUSIÓN CRÍTICA (MANDATORIO):**
Tu foco son exclusivamente los **HECHOS DEL CASO**. Debes IGNORAR POR COMPLETO cualquier fecha que NO pertenezca a la narrativa fáctica del caso.
**EXCLUYE:**
*   Fechas de publicación de sentencias de jurisprudencia (ej. "Sentencia T-760 de 2008").
*   Fechas de promulgación de leyes o decretos.
*   Fechas de publicación de artículos de doctrina.
**INCLUYE (Ejemplos):**
*   Fechas de nacimiento, muerte.
*   Fechas de accidentes, diagnósticos médicos.
*   Fechas de firma de contratos, inicio/fin de obligaciones.
*   Fechas de notificaciones, presentaciones de documentos, eventos procesales del caso específico.

**EXPEDIENTE COMPLETO A ANALIZAR:**
---
${fullText}
---

**TAREA PRINCIPAL:**
1.  **Lectura Exhaustiva:** Lee el expediente completo, aplicando la REGLA DE EXCLUSIÓN CRÍTICA para enfocarte solo en los hechos del caso.
2.  **Extracción de Eventos Fácticos:** Por cada evento fáctico identificado, extrae la siguiente información:
    *   **Fecha (\`date\`):** La fecha exacta del evento. Debes hacer tu mejor esfuerzo para normalizarla al formato **YYYY-MM-DD**. Si una fecha es ambigua (ej. "a principios de marzo de 2023"), usa un formato representativo como "2023-03-01 (aproximado)". Si solo es un mes y año, usa "2023-03". Si no se puede normalizar, usa el texto original.
    *   **Descripción (\`description\`):** Una descripción concisa y clara de lo que ocurrió en esa fecha.
    *   **Fuente (\`source\`):** Identifica el documento de origen. Si proviene del documento principal, usa "Documento Principal". Si proviene de una prueba, usa el valor exacto del atributo \`NOMBRE_ARCHIVO\` de la etiqueta \`<PRUEBA>\`.
3.  **Ordenamiento Cronológico:** Antes de devolver la respuesta, ordena la lista de eventos desde el más antiguo hasta el más reciente.
4.  **Formato JSON:** Devuelve la lista de eventos en el formato JSON especificado. Si no encuentras eventos fácticos, devuelve un array vacío.

${BASE_JSON_MANDATE}
`;
};