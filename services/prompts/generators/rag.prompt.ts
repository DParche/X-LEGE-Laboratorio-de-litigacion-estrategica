import type { FullAnalysisResult, JudgePersonality } from '../../../types';
import type { Message } from '../../../hooks/useChatSession';
import { getVoiceCollaboratorPrompt, getVoiceAdversaryPrompt, getSimulatedJudgePrompt, getWitnessPrepPrompt } from './chat.prompt';

type AiMode = 'STRATEGIC_COLLABORATOR' | 'STRATEGIC_ADVERSARY' | 'JUDGE' | 'WITNESS';

const buildFullContextString = (fullResult: FullAnalysisResult): string => {
    const evidenceTexts = fullResult.evidenceTexts.map(e => `<PRUEBA NOMBRE_ARCHIVO="${e.name}">\n${e.text}\n</PRUEBA>`).join('\n\n');
    const reportText = JSON.stringify(fullResult.report, null, 2);

    return [
        `<INFORME_ANALISIS>\n${reportText}\n</INFORME_ANALISIS>`,
        `<DOCUMENTO_PRINCIPAL>\n${fullResult.primaryDocumentText}\n</DOCUMENTO_PRINCIPAL>`,
        evidenceTexts
    ].filter(Boolean).join('\n\n---\n\n');
};

export const getRagRetrieverPrompt = (query: string, chatHistory: Message[], fullResult: FullAnalysisResult): string => {
    const fullContext = buildFullContextString(fullResult);
    const history = chatHistory.slice(-4).map(m => `${m.speaker === 'user' ? 'Abogado' : 'IA'}: ${m.text}`).join('\n');

    return `
**ROL Y MISIÓN:** Eres un "Archivista Forense IA", un experto en buscar información precisa dentro de un expediente legal. Tu única misión es encontrar los fragmentos de texto (snippets) más relevantes del expediente para responder la pregunta del usuario.

**EXPEDIENTE COMPLETO (TU ÚNICA FUENTE DE BÚSQUEDA):**
---
${fullContext}
---

**HISTORIAL RECIENTE DE LA CONVERSACIÓN:**
---
${history}
---

**PREGUNTA DEL USUARIO A RESPONDER:**
---
"${query}"
---

**TAREA PRINCIPAL:**
1.  **Analiza la Pregunta:** Comprende la intención de la pregunta del usuario en el contexto de la conversación.
2.  **Búsqueda Híbrida:** Realiza una búsqueda en el expediente. Primero, busca frases y palabras clave exactas de la pregunta del usuario. Segundo, busca conceptos e ideas semánticamente relacionados.
3.  **Extrae Snippets Relevantes:** Extrae entre 5 y 10 de los fragmentos de texto más relevantes y diversos que, en conjunto, proporcionen la información necesaria para responder completamente a la pregunta. Los snippets deben ser literales.
4.  **Identifica la Fuente:** Para cada snippet, indica claramente de qué documento proviene ('INFORME_ANALISIS', 'DOCUMENTO_PRINCIPAL' o el \`NOMBRE_ARCHIVO\` de una \`<PRUEBA>\`).
5.  **Devuelve el Resultado en JSON:** Tu única salida debe ser un único objeto JSON que se ajuste al esquema proporcionado. No incluyas texto fuera del JSON.
`;
};


export function getRagGeneratorSystemInstruction(
    activeMode: AiMode,
    fullResult: FullAnalysisResult,
    selectedPersonality: JudgePersonality,
    modeConfig: any 
): string {
    const getPromptFunction = {
        'STRATEGIC_COLLABORATOR': getVoiceCollaboratorPrompt,
        'STRATEGIC_ADVERSARY': getVoiceAdversaryPrompt,
        'JUDGE': getSimulatedJudgePrompt,
        'WITNESS': getWitnessPrepPrompt,
    }[activeMode];

    const fullPrompt = getPromptFunction(fullResult, selectedPersonality as any); // Type assertion as personality is only for judge
    
    const separators = [
        "**EXPEDIENTE VIRTUAL COMPLETO (TU ÚNICA FUENTE DE VERDAD):**",
        "**EXPEDIENTE VIRTUAL COMPLETO (TU ARSENAL):**",
        "**EXPEDIENTE VIRTUAL COMPLETO (TUS NOTAS DEL CASO):**",
        "**EXPEDIENTE VIRTUAL COMPLETO (TU EXPEDIENTE):**"
    ];

    let personalityPrompt = fullPrompt;
    for (const separator of separators) {
        if (fullPrompt.includes(separator)) {
            personalityPrompt = fullPrompt.split(separator)[0];
            break;
        }
    }

    // Añade la nueva directiva de contexto para el sistema RAG.
    return `${personalityPrompt}
**NUEVA DIRECTIVA DE CONTEXTO (MANDATORIO):**
Tu conocimiento del caso ahora está limitado a los "FRAGMENTOS DEL EXPEDIENTE" que se te proporcionarán con cada pregunta. Basa tu respuesta **ÚNICA Y EXCLUSIVAMENTE** en esos fragmentos y en el historial de la conversación. Si la respuesta no está en los fragmentos, indícalo claramente (ej: "No encuentro información sobre eso en los fragmentos proporcionados."). Cuando uses información de un fragmento, cita su fuente si es relevante (ej: "Según el documento X...", "La prueba Y menciona que...").
`;
}