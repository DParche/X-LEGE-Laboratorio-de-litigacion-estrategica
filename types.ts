import type React from 'react';

export type AppWorkflow = 'upload' | 'design' | 'comparative';
export type AIPersonality = 'BALANCED' | 'SOCRATIC' | 'RHETORICAL';
export type EvidenceType = 'DOCUMENT' | 'IMAGE' | 'WEB_SEARCH';
export type CaseDocumentType = 'RULING' | 'LAWSUIT' | 'ANSWER' | 'OTHER';
export type Jurisdiction = 'CO' | 'GENERIC';
export type ReportSubStep = 'review' | 'lab' | 'draft' | 'stress_test' | 'refine';

/**
 * Representa una anotación hecha por un miembro del equipo en un punto crítico.
 */
export interface Annotation {
  id: string;
  author: string; // e.g., 'Dr. Ana Reyes'
  text: string;
  timestamp: string; // ISO string
}

/**
 * Representa un archivo adjunto cargado por el usuario, con su texto extraído y estado.
 */
export interface Attachment {
  /** Nombre del archivo. */
  name: string;
  /** Tamaño del archivo en bytes. */
  size: number;
  /** Tipo MIME del archivo. */
  type: string;
  /** Indica si es el documento principal del caso. */
  isPrimary: boolean;
  /** El texto extraído del archivo por el procesador de documentos. */
  extractedText?: string;
  /** El estado actual del procesamiento del archivo. */
  status?: 'processing' | 'ready' | 'error';
  /** Mensaje de error si el procesamiento falló. */
  error?: string;
  /** El tipo de evidencia que representa el archivo. */
  evidenceType: EvidenceType;
  /** El texto traducido del archivo, si se realizó la traducción. */
  translatedText?: string;
  /** Etiquetas asignadas por el usuario para la gestión de evidencia. */
  tags?: string[];
}

/**
 * Representa una fuente de información encontrada durante una búsqueda web.
 */
export interface GroundingSource {
  /** El título de la página web. */
  title: string;
  /** La URI (URL) de la fuente. */
  uri: string;
}

/**
 * Análisis ofensivo de un punto crítico para encontrar su vulnerabilidad fundamental.
 */
export interface FracturePointAnalysis {
    /** La tesis central y contundente que puede demoler el argumento o fallo. */
    fracturePointThesis: string;
    /** El principio jurídico fundamental que se viola de forma grave. */
    underlyingPrinciple: string;
    /** La implicación estratégica que causa el colapso de la estructura lógica del oponente. */
    strategicImplication: string;
}

/**
 * Representa el análisis socrático de un punto crítico, enfocado en el contra-argumento.
 */
export interface SocraticAnalysis {
  /** El contra-argumento más fuerte posible contra el punto analizado. */
  counterArgument: string;
  /** La debilidad específica que el contra-argumento explota. */
  identifiedWeakness: string;
  /** Recomendación estratégica para fortalecer el punto original contra este ataque. */
  strategicRecommendation: string;
}

/**
 * Representa un contra-argumento anticipado y su defensa jurisprudencial.
 */
export interface JurisprudentialShieldingItem {
    /** El contra-argumento más probable que la oposición podría usar. */
    anticipatedAttack: string;
    /** El precedente jurisprudencial y la estrategia para neutralizar el ataque. */
    defensivePrecedent: string;
}

/**
 * Representa una vulnerabilidad, error o inconsistencia identificada en un documento.
 */
export interface CriticalPoint {
  /** Un ID único para ser usado en las keys de React. */
  id: string;
  /** El tipo de vicio o error, clasificado según un catálogo predefinido. */
  type: string;
  /** La cita literal del documento que evidencia el error. */
  excerpt: string;
  /** El análisis técnico-jurídico profundo de la vulnerabilidad. */
  analysis: string;
  /** El contra-argumento legal sugerido para atacar este punto débil. */
  suggestedArgument: string;
  /** Citas de jurisprudencia colombiana que refuerzan el argumento. */
  jurisprudenceReinforcement: string;
  /** El argumento reescrito con un enfoque retórico para máxima persuasión. */
  rhetoricalPolish: string;
  /** Preguntas incisivas sugeridas para un interrogatorio o escrito. */
  interrogationLines: string[];
  /** Líneas de investigación o pruebas adicionales sugeridas para fortalecer el punto. */
  contextualResearch: string[];
  /** El análisis ofensivo 'Punto de Fractura' para este hallazgo. */
  fracturePointAnalysis?: FracturePointAnalysis;
  /** El análisis defensivo 'Blindaje Jurisprudencial' para este hallazgo. */
  jurisprudentialShielding?: JurisprudentialShieldingItem[];
  /** Anotaciones colaborativas del equipo legal. */
  annotations?: Annotation[];
}

/**
 * Representa una inconsistencia encontrada entre el documento principal y las pruebas.
 */
export interface EvidentiaryInconsistency {
    /** Un ID único para ser usado en las keys de React. */
    id: string;
    /** La afirmación fáctica realizada en el documento principal. */
    claimInDocument: string;
    /** El extracto de la prueba que contradice o desvirtúa la afirmación. */
    contradictoryEvidenceExcerpt: string;
    /** El nombre del archivo de prueba que contiene el extracto. */
    evidenceFileName: string;
    /** El análisis de la IA explicando la naturaleza de la inconsistencia (contradicción, falta de soporte, etc.). */
    analysis: string;
}

/**
 * Representa un actor clave (stakeholder) en la narrativa del caso.
 */
export interface Stakeholder {
    /** Nombre del actor o entidad. */
    actor: string;
    /** El rol que juega en la narrativa del caso. */
    role: string;
    /** Los intereses explícitos o aparentes del actor. */
    visibleInterests: string;
    /** Hipótesis sobre los intereses ocultos o motivaciones del actor. */
    hiddenInterests: string;
}

/**
 * Contiene el análisis de la narrativa subyacente del caso y sus actores.
 */
export interface NarrativeAnalysis {
  /** La historia que el documento cuenta, sus valores y el marco que establece. */
  inferredStory: string;
  /** El perfil psicológico y jurídico inferido del autor del documento (ej. un juez). */
  decisionMakerProfile: string;
  /** Un análisis de los actores clave involucrados en el caso. */
  stakeholderAnalysis: Stakeholder[];
}

/**
 * Representa una teoría del caso alternativa que reinterpreta los hechos.
 */
export interface AlternativeTheory {
    /** Un título evocador para la teoría. */
    title: string;
    /** Descripción detallada de la nueva narrativa y cómo reinterpreta los hechos. */
    description: string;
    /** La fuerza o viabilidad estimada de la teoría. */
    strength: 'High' | 'Medium' | 'Low';
}

/**
 * Representa el análisis predictivo simulado sobre el caso.
 */
export interface PredictiveAnalysis {
  estimatedSuccessProbability: number; // 0 to 100
  keyFrictionPoints: {
    criticalPointId: string;
    criticalPointType: string;
    reason: string;
  }[];
  strategicRecommendation: string;
}

/**
 * El informe consolidado final que contiene todos los hallazgos del análisis.
 */
export interface AnalysisReport {
  /** Resumen estratégico del caso, ideal para una introducción de un escrito. */
  caseOverview: string;
  /** El análisis de la narrativa y los actores del caso. */
  narrativeAnalysis: NarrativeAnalysis;
  /** Un conjunto de teorías alternativas del caso propuestas por la IA. */
  alternativeTheories: AlternativeTheory[];
  /** La lista completa de puntos críticos (vulnerabilidades) encontrados. */
  criticalPoints: CriticalPoint[];
  /** La lista de contradicciones o faltas de soporte entre el documento y las pruebas. */
  evidentiaryInconsistencies?: EvidentiaryInconsistency[];
  /** Las fuentes web utilizadas si se realizó una búsqueda. */
  groundingSources?: GroundingSource[];
  /** La línea de tiempo de los eventos clave del caso. */
  timeline?: TimelineEvent[];
}

/**
 * La respuesta cruda del modelo de IA para el análisis integral.
 */
export interface IntegralAnalysisResponse {
  caseOverview: string;
  narrativeAnalysis: NarrativeAnalysis;
  alternativeTheories: AlternativeTheory[];
  criticalPoints: Omit<CriticalPoint, 'id' | 'socraticAnalysis' | 'fracturePointAnalysis' | 'jurisprudentialShielding'>[];
  /** Indica si la IA cree que hay más puntos críticos por encontrar en análisis subsecuentes. */
  hasMoreCriticalPoints?: boolean;
}

/**
 * La respuesta de la IA para un análisis de 'Punto de Fractura'.
 */
export interface FracturePointResponseItem {
    /** El ID del punto crítico original al que corresponde este análisis. */
    criticalPointId: string;
    /** El análisis de 'Punto de Fractura' resultante. */
    fracturePointAnalysis: FracturePointAnalysis;
}

/**
 * La respuesta de la IA para un análisis de 'Blindaje Jurisprudencial'.
 */
export interface JurisprudentialShieldingResponseItem {
    /** El ID del punto crítico original al que corresponde este análisis. */
    criticalPointId: string;
    /** El análisis de 'Blindaje Jurisprudencial' resultante. */
    jurisprudentialShielding: JurisprudentialShieldingItem[];
}

/**
 * La respuesta de la IA para un análisis de 'Inconsistencia Probatoria'.
 */
export interface EvidentiaryInconsistencyResponseItem {
    /** El análisis de 'Inconsistencia Probatoria' resultante. */
    inconsistencies: Omit<EvidentiaryInconsistency, 'id'>[];
}


/**
 * Representa un único mensaje dentro de una sesión de chat con la IA.
 */
export interface ChatMessage {
  /** Un ID único para el mensaje. */
  id: string;
  /** El rol que envía el mensaje. */
  speaker: 'user' | 'ia' | 'system';
  /** El contenido de texto del mensaje. */
  text: string;
  /** Indica si el mensaje del modelo todavía se está generando (streaming). */
  isStreaming?: boolean;
}

/**
 * El objeto completo que encapsula todo el resultado de un análisis,
 * incluyendo el informe, los textos originales y la configuración.
 */
export interface FullAnalysisResult {
  /** El informe de análisis final y consolidado. */
  report: AnalysisReport;
  /** El tipo de documento principal analizado. */
  documentType: CaseDocumentType;
  /** El texto completo del documento principal. */
  primaryDocumentText: string;
  /** Una lista de los textos de las evidencias adjuntas. */
  evidenceTexts: { name: string; text: string }[];
  /** La personalidad de IA utilizada para el análisis. */
  aiPersonality: AIPersonality;
  /** La respuesta cruda original del primer análisis de la IA. */
  integralAnalysisResponse: IntegralAnalysisResponse;
  /** Todos los adjuntos originales con sus metadatos, incluyendo etiquetas. */
  allAttachments: Attachment[];
}

// Types for real-time analysis progress
export type AgentStatus = 'PENDIENTE' | 'TRABAJANDO' | 'COMPLETADO' | 'FALLO';

export interface Agent {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
}

/**
 * Métricas de rendimiento del proceso de análisis.
 */
export interface AnalysisMetrics {
  /** Tiempo transcurrido desde el inicio del análisis (formato mm:ss). */
  elapsedTime: string;
  /** Número estimado de páginas de texto procesadas. */
  processedPages: number;
  /** Estimación del tiempo que le tomaría a un humano realizar un análisis similar. */
  humanTimeEstimate: string;
  /** Número de conexiones lógicas que la IA está estableciendo (simulado). */
  logicalConnections: string;
  /** El número total de hallazgos o puntos críticos encontrados. */
  findingsCount: number;
}


export interface AnalysisProgress {
  agentId?: string;
  status?: AgentStatus;
  log: string;
  isFinal?: boolean; // Marks the final update containing the result
  result?: IntegralAnalysisResponse; // Payload on final update
  error?: string; // Payload on error
  phase?: 1 | 2;
  findingsCount?: number;
}

/**
 * Representa un resultado de análisis guardado en la caché (IndexedDB).
 */
export interface CachedAnalysisResult {
    /** La clave de hash única para esta configuración de análisis. */
    cacheKey: string;
    /** La marca de tiempo de cuándo se guardó el resultado. */
    timestamp: number;
    /** El resultado completo del análisis. */
    result: FullAnalysisResult;
}

/**
 * Representa una propuesta de acción legal generada por la IA.
 */
export interface LegalActionProposal {
    /** El título de la acción legal (ej. 'Acción de Tutela'). */
    titulo: string;
    /** Breve descripción de la acción y su aplicabilidad. */
    descripcion: string;
    /** Lista de ventajas estratégicas de esta acción. */
    ventajas: string[];
    /** Lista de posibles riesgos o desafíos. */
    riesgos: string[];
    /** El tipo de documento principal que se necesitaría para esta acción. */
    tipo_documento_sugerido: CaseDocumentType;
}

/**
 * Representa el análisis de un argumento específico proporcionado por el usuario.
 */
export interface ArgumentAnalysis {
    /** Una puntuación de 1 a 10 sobre la solidez del argumento. */
    solidityScore: number;
    /** La justificación de la puntuación de solidez. */
    solidityReasoning: string;
    /** Una lista de posibles contra-argumentos de la oposición. */
    identifiedCounterArguments: {
        counterArgument: string;
        rebuttalStrategy: string;
    }[];
    /** Jurisprudencia que apoya o debilita el argumento. */
    supportiveJurisprudence: string;
    /** Sugerencias para mejorar la persuasión retórica del argumento. */
    rhetoricalSuggestions: string[];
}

/** El estado de la interacción con el juez simulado. */
export type JudgeStatus = 'IDLE' | 'CONNECTING' | 'LISTENING' | 'PROCESSING' | 'SPEAKING' | 'ERROR';

/** Una entrada única en la transcripción de la interacción con el juez simulado. */
export interface JudgeTranscriptEntry {
    id: string;
    speaker: 'user' | 'judge';
    text: string;
    isFinal: boolean;
}

export type JudgePersonality = 'EQUILIBRADO' | 'GARANTISTA' | 'FORMALISTA' | 'PUNITIVISTA';

/**
 * Representa la orden del usuario para refinar una sección del borrador.
 */
export interface RefinementMotion {
  insightText: string;
  linkedCriticalPointId: string;
  refinementInstruction: string;
}

/**
 * Representa la propuesta de la IA para enmendar el borrador.
 */
export interface AmendmentProposal {
  originalText: string;
  proposedText: string;
  justification: string;
}


// --- SPEECH RECOGNITION POLYFILL & TYPES ---
export interface SpeechRecognitionAlternative { transcript: string; confidence: number; }
export interface SpeechRecognitionResult { readonly length: number; item(index: number): SpeechRecognitionAlternative;[index: number]: SpeechRecognitionAlternative; isFinal: boolean; }
export interface SpeechRecognitionResultList { readonly length: number; item(index: number): SpeechRecognitionResult;[index: number]: SpeechRecognitionResult; }
export interface SpeechRecognitionEvent extends Event { readonly resultIndex: number; readonly results: SpeechRecognitionResultList; }
export interface SpeechRecognitionErrorEvent extends Event { readonly error: string; readonly message: string; }
export interface SpeechRecognition extends EventTarget { continuous: boolean; interimResults: boolean; lang: string; start(): void; stop(): void; abort(): void; onresult: (event: SpeechRecognitionEvent) => void; onerror: (event: SpeechRecognitionErrorEvent) => void; onend: (() => void) | null; }
export interface SpeechRecognitionStatic { new(): SpeechRecognition; }

/**
 * Representa un único hallazgo en el análisis comparativo.
 */
export interface ComparativeFinding {
    id: string;
    /** La afirmación o hecho extraído del Documento A. */
    claimInDocA: string;
    /** La afirmación o hecho extraído del Documento B (si aplica). */
    claimInDocB?: string;
    /** El análisis de la IA sobre la coincidencia, discrepancia o falta de respuesta. */
    analysis: string;
}

/**
 * El informe consolidado del análisis comparativo.
 */
export interface ComparativeAnalysisReport {
    /** Hechos en los que ambos documentos coinciden. */
    agreedFacts: Omit<ComparativeFinding, 'id'>[];
    /** Hechos o afirmaciones en las que los documentos discrepan. */
    disputedFacts: Omit<ComparativeFinding, 'id'>[];
    /** Argumentos del Documento A que no fueron abordados en el Documento B. */
    unansweredArguments: Omit<ComparativeFinding, 'id'>[];
}

/**
 * Representa un evento en la línea de tiempo del caso.
 */
export interface TimelineEvent {
    id: string;
    /** Fecha del evento, idealmente en formato YYYY-MM-DD. */
    date: string;
    /** Descripción concisa del evento. */
    description: string;
    /** Nombre del archivo de donde se extrajo el evento. */
    source: string;
}

/**
 * La respuesta de la IA para la extracción de la línea de tiempo.
 */
export interface TimelineExtractionResponse {
    events: Omit<TimelineEvent, 'id'>[];
}