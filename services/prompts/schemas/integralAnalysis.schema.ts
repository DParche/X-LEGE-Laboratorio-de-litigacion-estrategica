import { Type } from "@google/genai";

const CRITICAL_POINTS_SCHEMA_DEFINITION = {
    type: Type.ARRAY,
    description: "Una lista forense y exhaustiva de CADA vulnerabilidad, error o inconsistencia identificada en el documento. No se debe omitir ningún hallazgo, por sutil que parezca. El 'type' debe ser una de las categorías del catálogo de vicios provisto en las instrucciones.",
    items: {
        type: Type.OBJECT,
        properties: {
            type: { type: Type.STRING, description: "Tipo de vicio o error judicial, CLASIFICADO ESTRICTAMENTE según el catálogo provisto (ej: 'Vicios Procesales: Violación del debido proceso', 'Vicios de la Sentencia: Incongruencia de la sentencia')." },
            excerpt: { type: Type.STRING, description: "La cita LITERAL y EXACTA del fallo que evidencia el error." },
            analysis: { type: Type.STRING, description: "Análisis técnico-jurídico profundo de la vulnerabilidad, explicando por qué constituye un error 'in judicando' o 'in procedendo'." },
            suggestedArgument: { type: Type.STRING, description: "El cargo o argumento central para la apelación, sólido y bien fundamentado, para atacar esta vulnerabilidad." },
            jurisprudenceReinforcement: { type: Type.STRING, description: "Citas de jurisprudencia REAL y relevante de altas cortes colombianas y una explicación de su aplicabilidad directa. Si no se encuentra, indicar 'No se encontró jurisprudencia directa aplicable'." },
            rhetoricalPolish: { type: Type.STRING, description: "El argumento pulido, enmarcado en una narrativa de injusticia y con figuras retóricas para máxima persuasión ante el tribunal superior." },
            interrogationLines: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Preguntas retóricas incisivas para incluir en el escrito de apelación, diseñadas para cuestionar el razonamiento del juez a quo." },
            contextualResearch: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Líneas de investigación o solicitudes de pruebas adicionales sugeridas para fortalecer este cargo de la apelación." }
        },
            required: ["type", "excerpt", "analysis", "suggestedArgument", "jurisprudenceReinforcement", "rhetoricalPolish", "interrogationLines", "contextualResearch"]
    }
};

export const INTEGRAL_ANALYSIS_SCHEMA = {
    type: Type.OBJECT,
    properties: {
        caseOverview: {
            type: Type.STRING,
            description: "Una introducción estratégica y concisa para un recurso de apelación, resumiendo el problema central del fallo y la conclusión principal del análisis."
        },
        narrativeAnalysis: {
            type: Type.OBJECT,
            properties: {
                inferredStory: { type: Type.STRING, description: "Análisis profundo de la narrativa del fallo: la historia que cuenta, los valores que invoca y el marco que establece para justificar la decisión." },
                decisionMakerProfile: { type: Type.STRING, description: "Perfil psicológico y jurídico inferido del juez a quo, identificando posibles sesgos cognitivos (ej. Sesgo de anclaje) o inclinaciones (garantista, formalista, etc.) que pudieron influir en la decisión." },
                stakeholderAnalysis: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            actor: { type: Type.STRING, description: "Nombre del actor o entidad." },
                            role: { type: Type.STRING, description: "Rol que juega en la narrativa del fallo." },
                            visibleInterests: { type: Type.STRING, description: "Los intereses explícitos o aparentes del actor." },
                            hiddenInterests: { type: Type.STRING, description: "Los posibles intereses ocultos, motivaciones o agendas del actor (ej. Evitar un fallo complejo, proteger una institución)." }
                        },
                        required: ["actor", "role", "visibleInterests", "hiddenInterests"]
                    }
                }
            },
            required: ["inferredStory", "decisionMakerProfile", "stakeholderAnalysis"]
        },
        alternativeTheories: {
            type: Type.ARRAY,
            description: "2 o 3 teorías del caso alternativas y creativas para presentar en la apelación.",
            items: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING, description: "Un título evocador para la teoría de apelación." },
                    description: { type: Type.STRING, description: "Una descripción detallada de la nueva narrativa y cómo reinterpreta los hechos y las pruebas de cara al tribunal superior." },
                    strength: { type: Type.STRING, enum: ["High", "Medium", "Low"], description: "La fuerza o viabilidad estimada de la teoría para tener éxito en la apelación." }
                },
                required: ["title", "description", "strength"]
            }
        },
        criticalPoints: {
            ...CRITICAL_POINTS_SCHEMA_DEFINITION,
            description: "Una lista forense de las 5 a 7 vulnerabilidades MÁS IMPORTANTES Y EVIDENTES identificadas. Prioriza los errores más graves que tengan mayor potencial de éxito en una apelación. Hallazgos adicionales se solicitarán después. El 'type' debe ser una de las categorías del catálogo de vicios provisto en las instrucciones."
        },
        hasMoreCriticalPoints: {
            type: Type.BOOLEAN,
            description: "Indica si existen más puntos críticos por analizar más allá de los devueltos en esta respuesta. Responde 'true' si crees que hay más por encontrar, 'false' en caso contrario."
        }
    },
    required: ["caseOverview", "narrativeAnalysis", "alternativeTheories", "criticalPoints", "hasMoreCriticalPoints"]
};
