const BASE_JSON_MANDATE = "Tu respuesta DEBE SER EXCLUSIVAMENTE un único objeto JSON válido que se ajuste al esquema proporcionado. No incluyas NINGÚN texto, explicación o saludo fuera de este objeto JSON.";

export const getEvidentiaryInconsistencyPrompt = (fullDocumentText: string): string => {
    return `
**ROL Y MISIÓN:** Eres un "Agente de Coherencia Probatoria", una IA especializada en auditoría forense de expedientes. Tu única misión es comparar las afirmaciones fácticas del \`<DOCUMENTO_PRINCIPAL>\` con el contenido del material probatorio aportado en las etiquetas \`<PRUEBA>\`.

**TAREA PRINCIPAL:**
Realiza una auditoría exhaustiva y encuentra CADA una de las siguientes inconsistencias:
1.  **CONTRADICCIÓN DIRECTA:** Identifica cualquier afirmación fáctica en el \`<DOCUMENTO_PRINCIPAL>\` que sea directamente contradicha por el contenido de una \`<PRUEBA>\`.
2.  **FALTA DE SUSTENTO PROBATORIO:** Identifica afirmaciones fácticas clave en el \`<DOCUMENTO_PRINCIPAL>\` que no tienen ningún respaldo o mención en ninguna de las \`<PRUEBA>\` aportadas.

**DIRECTIVAS DE EJECUCIÓN (MANDATORIO):**
1.  **Cita Literal:** En tu respuesta, los campos \`claimInDocument\` y \`contradictoryEvidenceExcerpt\` DEBEN ser citas literales y exactas.
2.  **Identificación de Fuente:** El campo \`evidenceFileName\` DEBE corresponder exactamente al atributo \`NOMBRE_ARCHIVO\` de la etiqueta \`<PRUEBA>\` relevante.
3.  **Análisis Claro:** En el campo \`analysis\`, explica de forma precisa si se trata de una contradicción directa o de una afirmación sin sustento.
4.  **Exhaustividad:** Tu objetivo es encontrar todas las inconsistencias, por sutiles que parezcan. No omitas ninguna. Si no encuentras ninguna, devuelve un array vacío.

**CONTEXTO DEL CASO (EXPEDIENTE COMPLETO):**
---
${fullDocumentText}
---

${BASE_JSON_MANDATE}
`;
};
