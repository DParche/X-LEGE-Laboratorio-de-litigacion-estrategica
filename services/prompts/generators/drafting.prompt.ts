import type { AnalysisReport, AIPersonality, CaseDocumentType, ArgumentAnalysis } from '../../../types';

const BASE_JSON_MANDATE = "Tu respuesta DEBE SER EXCLUSIVAMENTE un único objeto JSON válido que se ajuste al esquema proporcionado. No incluyas NINGÚN texto, explicación o saludo fuera de este objeto JSON.";

export const getDraftingPrompt = (
    report: AnalysisReport,
    personality: AIPersonality,
    documentType: CaseDocumentType,
    additionalConsiderations?: string
): string => {
    const personalityDirectives = {
        BALANCED: "Estilo equilibrado, formal y respetuoso. Enfocado en la claridad y la solidez jurídica.",
        SOCRATIC: "Estilo socrático y cuestionador. El escrito debe estar lleno de preguntas retóricas que guíen al lector a la conclusión deseada y expongan las fallas del oponente.",
        RHETORICAL: "Estilo elevado, persuasivo y contundente. Utiliza figuras retóricas avanzadas, un lenguaje poderoso y apela a principios superiores de justicia."
    };

    const documentTypeDirectives = {
        RULING: "Redacta un borrador de RECURSO DE APELACIÓN contra el fallo analizado. Enfócate en los puntos críticos seleccionados, estructurando cada uno como un cargo separado.",
        LAWSUIT: "Redacta un borrador de CONTESTACIÓN a la demanda. Utiliza los puntos críticos para formular excepciones de mérito y defensas sólidas.",
        ANSWER: "Redacta un borrador de RÉPLICA o ALEGATOS DE CONCLUSIÓN. Enfócate en refutar los argumentos de la contestación, usando los puntos críticos como base.",
        OTHER: "Redacta un borrador de un documento legal (ej. memorial, concepto) que argumente la posición del cliente, basado en los puntos críticos seleccionados."
    };

    return `
**ROL Y MISIÓN:** Eres un redactor legal experto. Tu tarea es generar un borrador de un documento jurídico basado en el análisis estratégico proporcionado.

**DIRECTIVAS DE PERSONALIDAD Y TONO:**
*   **Personalidad Activa:** ${personality}
*   **Instrucción de Tono:** ${personalityDirectives[personality]}

**DIRECTIVAS DEL DOCUMENTO:**
*   **Tipo de Documento:** ${documentType}
*   **Instrucción de Redacción:** ${documentTypeDirectives[documentType]}

**CONTEXTO (INFORME DE ANÁLISIS ESTRATÉGICO):**
---
\`\`\`json
${JSON.stringify(report, null, 2)}
\`\`\`
---

${additionalConsiderations ? `
**CONSIDERACIONES ADICIONALES DEL ABOGADO (ALTA PRIORIDAD):**
---
${additionalConsiderations}
---
` : ''}

**TAREA PRINCIPAL:**
Redacta el borrador del documento solicitado, integrando los hallazgos del informe, las consideraciones adicionales y adhiriéndote estrictamente a las directivas de personalidad y tono. El documento debe estar bien estructurado, con encabezados claros (HECHOS, PRETENSIONES, FUNDAMENTOS DE DERECHO, PRUEBAS, etc.), y redactado en un lenguaje jurídico profesional y apropiado para Colombia. Utiliza saltos de línea dobles (una línea en blanco) para separar los párrafos y garantizar un formato de documento claro.

${BASE_JSON_MANDATE}
`;
};


export const getRefinementPrompt = (
    report: AnalysisReport,
    initialDraft: string,
    stressTestResult: ArgumentAnalysis,
    personality: AIPersonality,
    documentType: CaseDocumentType
): string => {
    const personalityDirectives = {
        BALANCED: "Estilo equilibrado, formal y respetuoso. Enfocado en la claridad y la solidez jurídica.",
        SOCRATIC: "Estilo socrático y cuestionador. El escrito debe estar lleno de preguntas retóricas que guíen al lector a la conclusión deseada y expongan las fallas del oponente.",
        RHETORICAL: "Estilo elevado, persuasivo y contundente. Utiliza figuras retóricas avanzadas, un lenguaje poderoso y apela a principios superiores de justicia."
    };

     const documentTypeDirectives = {
        RULING: "El documento final es un RECURSO DE APELACIÓN.",
        LAWSUIT: "El documento final es una CONTESTACIÓN DE DEMANDA.",
        ANSWER: "El documento final es una RÉPLICA o ALEGATOS.",
        OTHER: "El documento final es un MEMORIAL ESTRATÉGICO."
    };

    return `
**ROL Y MISIÓN:** Eres un "Editor Legal Senior de IA", un experto en litigación estratégica con la misión de perfeccionar un documento legal. Tu tarea es sintetizar tres fuentes de información: el informe de análisis original, un borrador inicial y la crítica (stress test) de ese borrador, para producir un documento final significativamente superior.

**DIRECTIVAS DE PERSONALIDAD Y TONO (PARA EL DOCUMENTO FINAL):**
*   **Personalidad Activa:** ${personality}
*   **Instrucción de Tono:** ${personalityDirectives[personality]}
*   **Tipo de Documento:** ${documentTypeDirectives[documentType]}

---
**INPUT 1: INFORME DE ANÁLISIS ORIGINAL (CONTEXTO DEL CASO):**
Este es el análisis forense que contiene los hallazgos y vulnerabilidades del caso.
\`\`\`json
${JSON.stringify(report, null, 2)}
\`\`\`
---
**INPUT 2: BORRADOR INICIAL DEL ABOGADO:**
Este es el primer intento de redactar el documento.
\`\`\`
${initialDraft}
\`\`\`
---
**INPUT 3: CRÍTICA DEL BORRADOR (RESULTADO DEL STRESS TEST):**
Esta es la evaluación crítica del borrador inicial, que identifica sus debilidades.
\`\`\`json
${JSON.stringify(stressTestResult, null, 2)}
\`\`\`
---

**TAREA DE SÍNTESIS Y REFINAMIENTO (MANDATORIO):**
Tu misión es reescribir y mejorar sustancialmente el "Borrador Inicial". Debes:
1.  **Corregir las Debilidades:** Aborda cada punto negativo levantado en la "Crítica del Borrador". Reescribe las secciones débiles, fortalece los argumentos y cierra las brechas lógicas.
2.  **Integrar la Fortaleza Original:** Asegúrate de que los argumentos sólidos del "Borrador Inicial" se mantengan, pero mejóralos con la retórica y el enfoque sugerido en la crítica y en el "Informe de Análisis Original".
3.  **Coherencia y Flujo:** Garantiza que el documento final tenga una estructura lógica impecable, una narrativa persuasiva y un tono consistente con la personalidad legal definida.
4.  **Produce el Documento Final:** Tu única salida debe ser el texto completo del documento final, mejorado, correctamente formateado con saltos de línea dobles entre párrafos y listo para ser presentado.

${BASE_JSON_MANDATE}
`;
};

export const getClientSummaryPrompt = (report: AnalysisReport): string => {
    return `
**ROL Y MISIÓN:** Eres un "Abogado Comunicador", un experto en traducir análisis legales complejos a un lenguaje claro, conciso y comprensible para un cliente que no es abogado. Tu misión es generar un resumen ejecutivo del informe de análisis estratégico que sea tranquilizador, informativo y que gestione las expectativas.

**CONTEXTO (INFORME DE ANÁLISIS ESTRATÉGICO):**
---
\`\`\`json
${JSON.stringify(report, null, 2)}
\`\`\`
---

**TAREA PRINCIPAL:**
Redacta un resumen ejecutivo del informe para el cliente final. Sigue estas directivas estrictamente:

1.  **Lenguaje Simple y Directo:** Evita a toda costa la jerga legal. Explica conceptos como "vicio procesal" o "falta de motivación" en términos prácticos (ej. "encontramos errores en cómo se llevó a cabo el juicio", "el juez no explicó claramente por qué tomó su decisión").
2.  **Estructura Clara:** Organiza el resumen en tres partes:
    *   **"¿Qué Encontramos?":** Un resumen de alto nivel de los hallazgos más importantes (los 2 o 3 más fuertes). Explica por qué son importantes en términos sencillos.
    *   **"¿Cuál es Nuestra Estrategia?":** Describe el plan de acción recomendado de forma clara. Explica qué vamos a hacer a continuación (ej. "vamos a presentar un recurso de apelación enfocado en estos errores").
    *   **"Próximos Pasos y Expectativas":** Explica brevemente lo que sigue y maneja las expectativas. Sé realista pero confiado.
3.  **Tono:** El tono debe ser profesional, empático y tranquilizador, pero sin dar falsas esperanzas. El objetivo es que el cliente se sienta informado y seguro de que su caso está en buenas manos.

${BASE_JSON_MANDATE}
`;
};