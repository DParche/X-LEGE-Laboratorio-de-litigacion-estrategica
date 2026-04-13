import type { IntegralAnalysisResponse, GroundingSource, AnalysisReport, CriticalPoint, CaseDocumentType, AnalysisProgress, FracturePointResponseItem, JurisprudentialShieldingResponseItem, EvidentiaryInconsistencyResponseItem, EvidentiaryInconsistency, TimelineEvent } from '../../types';
import * as Prompts from '../promptManager';
import { generateContentWithRetry, performWebSearch, parseJsonResponse, extractTimelineEvents } from '../geminiService';

const MODEL_FAST = 'gemini-2.5-flash';
const MAX_CRITICAL_POINT_PAGES = 3;

// --- ANALYSIS ORCHESTRATION (SYNERGISTIC CASCADE) ---

/**
 * FASE 0: Realiza investigación web automatizada para obtener contexto actualizado.
 * @internal
 */
const performWebResearch_Phase0 = async (
    primaryDocumentText: string,
    onProgress: (progress: AnalysisProgress) => void
): Promise<{ searchResultsText: string, allSources: GroundingSource[] }> => {
    onProgress({ log: "[Fase 0: Investigación Web] Analizando documento para identificar temas de investigación...", agentId: 'web_research', status: 'TRABAJANDO', phase: 1 });

    const queryGenInstruction = Prompts.getWebSearchQueryGenerationPrompt(primaryDocumentText);
    
    const queryGenResponse = await generateContentWithRetry({
        model: MODEL_FAST,
        contents: "Genera las consultas de búsqueda basadas en las instrucciones.",
        config: {
            systemInstruction: queryGenInstruction,
            temperature: 0.2,
            responseMimeType: "application/json",
            responseSchema: Prompts.WEB_SEARCH_QUERY_GENERATION_SCHEMA,
        }
    }, onProgress, "Planificador de Investigación");

    const { searchQueries } = parseJsonResponse<{ searchQueries: string[] }>(queryGenResponse.text);

    if (!searchQueries || searchQueries.length === 0) {
        onProgress({ log: "[Fase 0: Investigación Web] No se identificaron temas que requieran investigación web. Omitiendo.", agentId: 'web_research', status: 'COMPLETADO', phase: 1 });
        return { searchResultsText: '', allSources: [] };
    }

    onProgress({ log: `[Fase 0: Investigación Web] ${searchQueries.length} consultas identificadas. Ejecutando búsquedas secuencialmente para evitar límites de tasa...`, agentId: 'web_research', status: 'TRABAJANDO', phase: 1 });

    let combinedText = '';
    const allSources: GroundingSource[] = [];

    for (let i = 0; i < searchQueries.length; i++) {
        const query = searchQueries[i];
        onProgress({ log: `[Fase 0: Búsqueda ${i + 1}/${searchQueries.length}] Ejecutando: "${query}"`, agentId: 'web_research', status: 'TRABAJANDO', phase: 1 });

        try {
            const { text, sources } = await performWebSearch(query);
            
            combinedText += `<PRUEBA NOMBRE_ARCHIVO="Investigación Web - ${query.substring(0, 50)}.txt">\n`;
            combinedText += `INFORME DE INVESTIGACIÓN PARA: "${query}"\n\n`;
            combinedText += `RESUMEN:\n${text}\n\n`;
            combinedText += `FUENTES:\n${sources.map(s => `- ${s.title}: ${s.uri}`).join('\n')}\n`;
            combinedText += `</PRUEBA>\n\n`;
            allSources.push(...sources);
            
            onProgress({ log: `[Fase 0: Búsqueda ${i + 1}/${searchQueries.length}] Búsqueda para "${query.substring(0,40)}..." completada.`, agentId: 'web_research', status: 'TRABAJANDO', phase: 1 });
        
        } catch (error) {
             const message = error instanceof Error ? error.message : "Error desconocido";
             onProgress({ log: `[Fase 0: Búsqueda ${i + 1}/${searchQueries.length}] Falló la búsqueda para "${query.substring(0,40)}...": ${message}. Continuando...`, agentId: 'web_research', status: 'TRABAJANDO', phase: 1 });
        }
    }

    onProgress({ log: `[Fase 0: Investigación Web] Investigación completada. ${searchQueries.length} consultas ejecutadas.`, agentId: 'web_research', status: 'COMPLETADO', phase: 1 });

    return { searchResultsText: combinedText, allSources };
};


/**
 * FASE 1: Realiza el análisis forense principal y de alto nivel.
 * @internal
 */
const performConsortiumAnalysis_Phase1 = async (
    combinedContents: string,
    documentType: CaseDocumentType,
    onProgress: (progress: AnalysisProgress) => void
): Promise<IntegralAnalysisResponse> => {
    onProgress({ log: `[Fase 1: Autopsia Forense] Iniciando análisis con el modelo: ${MODEL_FAST}`, phase: 1 });
    const firstPassSystemInstruction = Prompts.getIntegralAnalysisPrompt(documentType);
    const agentIds = ['narrative', 'logic', 'evidence', 'law'];
    
    agentIds.forEach((id, i) => setTimeout(() => onProgress({ log: `Agente [${id}] desplegado.`, agentId: id, status: 'TRABAJANDO', phase: 1 }), i * 100));

    const firstPassResponse = await generateContentWithRetry({
        model: MODEL_FAST,
        contents: combinedContents,
        config: { 
            systemInstruction: firstPassSystemInstruction, 
            temperature: 0.4, 
            responseMimeType: "application/json",
            responseSchema: Prompts.INTEGRAL_ANALYSIS_SCHEMA
        }
    }, onProgress, 'Consorcio de Deconstrucción Legal');

    agentIds.forEach(id => onProgress({ log: `Agente [${id}] ha completado su análisis.`, agentId: id, status: 'COMPLETADO', phase: 1 }));
    
    const initialParsed = parseJsonResponse<IntegralAnalysisResponse>(firstPassResponse.text);
    
    let allCriticalPoints = initialParsed.criticalPoints || [];
    onProgress({ log: `Análisis inicial completado. ${allCriticalPoints.length} hallazgos encontrados.`, findingsCount: allCriticalPoints.length });

    let hasMore = initialParsed.hasMoreCriticalPoints || false;
    let pageCount = 1;
    
    while (hasMore && pageCount < MAX_CRITICAL_POINT_PAGES) {
        pageCount++;
        onProgress({ log: `Análisis Paginado (Lote ${pageCount}/${MAX_CRITICAL_POINT_PAGES}): Obteniendo más puntos críticos...`, agentId: 'iterator', status: 'TRABAJANDO', phase: 1 });

        const continuationInstruction = Prompts.getContinuationAnalysisPrompt(allCriticalPoints);
        
        const continuationResponse = await generateContentWithRetry({
            model: MODEL_FAST,
            contents: combinedContents,
            config: {
                systemInstruction: continuationInstruction,
                temperature: 0.5,
                responseMimeType: "application/json",
                responseSchema: Prompts.CONTINUATION_SCHEMA,
            }
        }, onProgress, `Analista Iterativo (Lote ${pageCount})`);
        
        const continuationParsed = parseJsonResponse<{ criticalPoints: Omit<CriticalPoint, 'id'>[], hasMoreCriticalPoints?: boolean }>(continuationResponse.text);
        
        const newPoints = continuationParsed.criticalPoints || [];
        if (newPoints.length > 0) {
            allCriticalPoints = [...allCriticalPoints, ...newPoints];
            onProgress({ log: `Análisis Paginado (Lote ${pageCount}): ${newPoints.length} nuevos hallazgos integrados. Total: ${allCriticalPoints.length}.`, agentId: 'iterator', status: 'TRABAJANDO', phase: 1, findingsCount: allCriticalPoints.length });
        } else {
            onProgress({ log: `Análisis Paginado (Lote ${pageCount}): No se encontraron nuevos hallazgos. Deteniendo iteración.`, agentId: 'iterator', status: 'COMPLETADO', phase: 1 });
            hasMore = false;
        }
        hasMore = continuationParsed.hasMoreCriticalPoints ?? false;
    }
    
    if (pageCount > 1) {
        onProgress({ log: `Análisis iterativo completado. ${allCriticalPoints.length} puntos críticos totales encontrados.`, agentId: 'iterator', status: 'COMPLETADO', phase: 1, findingsCount: allCriticalPoints.length });
    }

    return { ...initialParsed, criticalPoints: allCriticalPoints };
};

/**
 * FASE 2: Realiza el análisis ofensivo 'Punto de Fractura' en lotes.
 * @internal
 */
const performFracturePointAnalysis_Phase2 = async (
    criticalPoints: CriticalPoint[],
    fullDocumentText: string,
    onProgress: (progress: AnalysisProgress) => void
): Promise<FracturePointResponseItem[]> => {
    if (!criticalPoints || criticalPoints.length === 0) {
        onProgress({ log: "[Fase 2: Punto de Fractura] Omitido: No hay puntos críticos que analizar.", agentId: 'fracture', status: 'COMPLETADO', phase: 2 });
        return [];
    }

    onProgress({ log: "[Fase 2: Punto de Fractura] Iniciando análisis ofensivo en lotes para mayor estabilidad...", agentId: 'fracture', status: 'TRABAJANDO', phase: 2 });
    
    const BATCH_SIZE = 5;
    const allResults: FracturePointResponseItem[] = [];
    const numBatches = Math.ceil(criticalPoints.length / BATCH_SIZE);

    for (let i = 0; i < criticalPoints.length; i += BATCH_SIZE) {
        const batch = criticalPoints.slice(i, i + BATCH_SIZE);
        const batchNumber = (i / BATCH_SIZE) + 1;
        onProgress({ log: `[Fase 2: Punto de Fractura] Procesando lote ${batchNumber}/${numBatches} (${batch.length} puntos).`, agentId: 'fracture', status: 'TRABAJANDO', phase: 2 });

        try {
            const fracturePointInstruction = Prompts.getFracturePointAnalysisPrompt(batch, fullDocumentText); 
            
            const fracturePointResponse = await generateContentWithRetry({
                model: MODEL_FAST,
                contents: "Analiza los puntos críticos para encontrar el 'Punto de Fractura' sistémico basado en las instrucciones.",
                config: {
                    systemInstruction: fracturePointInstruction,
                    temperature: 0.6,
                    responseMimeType: "application/json",
                    responseSchema: Prompts.FRACTURE_POINT_ANALYSIS_SCHEMA,
                }
            }, onProgress, `Analista de Punto de Fractura (Lote ${batchNumber})`);

            const parsed = parseJsonResponse<{fracturePointResponses: FracturePointResponseItem[]}>(fracturePointResponse.text);
            if(parsed.fracturePointResponses){
                allResults.push(...parsed.fracturePointResponses);
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : "Error desconocido";
            onProgress({ log: `[Fase 2: Punto de Fractura] Falló el lote ${batchNumber}/${numBatches}: ${message}. Continuando...`, agentId: 'fracture', status: 'TRABAJANDO', phase: 2 });
        }
    }

    onProgress({ log: `[Fase 2: Punto de Fractura] Análisis ofensivo completado. ${allResults.length} respuestas procesadas.`, agentId: 'fracture', status: 'COMPLETADO', phase: 2 });
    
    return allResults;
};

/**
 * FASE 3: Realiza el análisis defensivo 'Blindaje Jurisprudencial' en lotes.
 * @internal
 */
const performJurisprudentialShielding_Phase3 = async (
    criticalPoints: CriticalPoint[],
    fullDocumentText: string,
    onProgress: (progress: AnalysisProgress) => void
): Promise<JurisprudentialShieldingResponseItem[]> => {
    if (!criticalPoints || criticalPoints.length === 0) {
        onProgress({ log: "[Fase 3: Blindaje Jurisprudencial] Omitido: No hay puntos críticos que analizar.", agentId: 'shielding', status: 'COMPLETADO', phase: 2 });
        return [];
    }

    onProgress({ log: "[Fase 3: Blindaje Jurisprudencial] Iniciando análisis defensivo en lotes...", agentId: 'shielding', status: 'TRABAJANDO', phase: 2 });
    
    const BATCH_SIZE = 5;
    const allResults: JurisprudentialShieldingResponseItem[] = [];
    const numBatches = Math.ceil(criticalPoints.length / BATCH_SIZE);

    for (let i = 0; i < criticalPoints.length; i += BATCH_SIZE) {
        const batch = criticalPoints.slice(i, i + BATCH_SIZE);
        const batchNumber = (i / BATCH_SIZE) + 1;
        onProgress({ log: `[Fase 3: Blindaje Jurisprudencial] Procesando lote ${batchNumber}/${numBatches} (${batch.length} puntos).`, agentId: 'shielding', status: 'TRABAJANDO', phase: 2 });

        try {
            const shieldingInstruction = Prompts.getJurisprudentialShieldingPrompt(batch, fullDocumentText); 
            
            const shieldingResponse = await generateContentWithRetry({
                model: MODEL_FAST,
                contents: "Analiza los puntos críticos para encontrar el 'Blindaje Jurisprudencial' basado en las instrucciones.",
                config: {
                    systemInstruction: shieldingInstruction,
                    temperature: 0.5,
                    responseMimeType: "application/json",
                    responseSchema: Prompts.JURISPRUDENTIAL_SHIELDING_SCHEMA,
                }
            }, onProgress, `Estratega de Blindaje Jurisprudencial (Lote ${batchNumber})`);
            
            const parsed = parseJsonResponse<{jurisprudentialShieldingResponses: JurisprudentialShieldingResponseItem[]}>(shieldingResponse.text);
            if (parsed.jurisprudentialShieldingResponses) {
                allResults.push(...parsed.jurisprudentialShieldingResponses);
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : "Error desconocido";
            onProgress({ log: `[Fase 3: Blindaje Jurisprudencial] Falló el lote ${batchNumber}/${numBatches}: ${message}. Continuando...`, agentId: 'shielding', status: 'TRABAJANDO', phase: 2 });
        }
    }

    onProgress({ log: `[Fase 3: Blindaje Jurisprudencial] Análisis defensivo completado. ${allResults.length} respuestas procesadas.`, agentId: 'shielding', status: 'COMPLETADO', phase: 2 });
    
    return allResults;
};


/**
 * FASE 4: Realiza el análisis de inconsistencias entre el documento principal y las pruebas.
 * @internal
 */
const performEvidentiaryInconsistencyAnalysis_Phase4 = async (
    fullDocumentText: string,
    onProgress: (progress: AnalysisProgress) => void
): Promise<EvidentiaryInconsistencyResponseItem> => {
    if (!fullDocumentText.includes('<PRUEBA')) {
        onProgress({ log: "[Fase 4: Coherencia Probatoria] Omitido: No se aportaron pruebas para contrastar.", agentId: 'coherence', status: 'COMPLETADO', phase: 2 });
        return { inconsistencies: [] };
    }

    onProgress({ log: "[Fase 4: Coherencia Probatoria] Contrastando afirmaciones fácticas con el material probatorio...", agentId: 'coherence', status: 'TRABAJANDO', phase: 2 });

    const inconsistencyInstruction = Prompts.getEvidentiaryInconsistencyPrompt(fullDocumentText);

    const inconsistencyResponse = await generateContentWithRetry({
        model: MODEL_FAST,
        contents: "Analiza el expediente para encontrar inconsistencias probatorias según las instrucciones.",
        config: {
            systemInstruction: inconsistencyInstruction,
            temperature: 0.5,
            responseMimeType: "application/json",
            responseSchema: Prompts.EVIDENTIARY_INCONSISTENCY_SCHEMA,
        }
    }, onProgress, "Agente de Coherencia Probatoria");

    onProgress({ log: "[Fase 4: Coherencia Probatoria] Análisis completado.", agentId: 'coherence', status: 'COMPLETADO', phase: 2 });
    
    return parseJsonResponse<EvidentiaryInconsistencyResponseItem>(inconsistencyResponse.text);
};

/**
 * FASE 5: Extrae la línea de tiempo de los eventos del caso.
 * @internal
 */
const extractTimeline_Phase5 = async (
    fullDocumentText: string,
    onProgress: (progress: AnalysisProgress) => void
): Promise<TimelineEvent[]> => {
    onProgress({ log: "[Fase 5: Línea de Tiempo] Extrayendo eventos cronológicos del expediente...", agentId: 'timeline', status: 'TRABAJANDO', phase: 2 });
    try {
        const result = await extractTimelineEvents(fullDocumentText);
        const events = result.events.map(event => ({ ...event, id: `tl-${Math.random().toString(36).substr(2, 9)}` }));
        onProgress({ log: `[Fase 5: Línea de Tiempo] Extracción completada. ${events.length} eventos encontrados.`, agentId: 'timeline', status: 'COMPLETADO', phase: 2 });
        return events;
    } catch (error) {
        const message = error instanceof Error ? error.message : "Error desconocido";
        onProgress({ log: `[Fase 5: Línea de Tiempo] Falló la extracción: ${message}.`, agentId: 'timeline', status: 'FALLO', phase: 2 });
        return []; // Return empty array on failure to not break the flow
    }
};

/**
 * Orquesta el análisis completo del caso en un proceso de cascada sinérgico de dos fases.
 * @param primaryDocumentText El texto del documento principal a analizar.
 * @param evidenceTexts Una lista de textos de evidencia adicionales.
 * @param documentType El tipo del documento principal.
 * @param onProgress Un callback para reportar el progreso del análisis en tiempo real.
 * @param simpleId Una función para generar IDs únicos para los puntos críticos.
 * @returns Una promesa que se resuelve con el análisis base y el informe final enriquecido.
 */
export const analyzeCaseDocument = async (
    primaryDocumentText: string,
    evidenceTexts: { name: string, text: string }[],
    documentType: CaseDocumentType,
    onProgress: (progress: AnalysisProgress) => void,
    simpleId: () => string
): Promise<{ baseAnalysis: IntegralAnalysisResponse, enrichedAnalysis: AnalysisReport }> => {

  try {
      // --- FASE 0: INVESTIGACIÓN WEB AUTOMÁTICA ---
      const { searchResultsText, allSources } = await performWebResearch_Phase0(
          primaryDocumentText,
          onProgress
      );
      
      const evidenceParts = evidenceTexts.map(evidence => `<PRUEBA NOMBRE_ARCHIVO="${evidence.name}">\n${evidence.text}\n</PRUEBA>`).join('\n\n');
      
      const combinedContents = [
          `<DOCUMENTO_PRINCIPAL TIPO="${documentType}">\n${primaryDocumentText}\n</DOCUMENTO_PRINCIPAL>`,
          evidenceParts,
          searchResultsText
      ].filter(Boolean).join('\n\n');

      // --- FASE 1 ---
      const phase1Result = await performConsortiumAnalysis_Phase1(
          combinedContents,
          documentType,
          onProgress
      );

      const criticalPointsWithIds = phase1Result.criticalPoints.map(cp => ({ ...cp, id: simpleId() }));

      // --- FASES 2, 3, 4, 5 (PARALELIZADAS) ---
      onProgress({ log: "Iniciando fases de enriquecimiento en paralelo..." });
      
      const [
          phase2Result,
          phase3Result,
          phase4Result,
          timelineResult,
      ] = await Promise.all([
          performFracturePointAnalysis_Phase2(criticalPointsWithIds, combinedContents, onProgress),
          performJurisprudentialShielding_Phase3(criticalPointsWithIds, combinedContents, onProgress),
          performEvidentiaryInconsistencyAnalysis_Phase4(combinedContents, onProgress),
          extractTimeline_Phase5(combinedContents, onProgress),
      ]);

      // --- FUSIÓN Y SÍNTESIS ---
      onProgress({ log: "Síntesis del informe final...", agentId: 'synthesizer', status: 'TRABAJANDO' });
      
      const fractureMap = new Map(phase2Result.map(item => [item.criticalPointId, item.fracturePointAnalysis]));
      const shieldingMap = new Map(phase3Result.map(item => [item.criticalPointId, item.jurisprudentialShielding]));
      
      const enrichedCriticalPoints = criticalPointsWithIds.map(cp => {
          const enrichedCp = { ...cp } as CriticalPoint;
          if (fractureMap.has(cp.id)) {
              enrichedCp.fracturePointAnalysis = fractureMap.get(cp.id);
          }
          if (shieldingMap.has(cp.id)) {
              enrichedCp.jurisprudentialShielding = shieldingMap.get(cp.id);
          }
          return enrichedCp;
      });

      const inconsistenciesWithIds = (phase4Result.inconsistencies || []).map(inc => ({...inc, id: simpleId()}));

      const enrichedReport: AnalysisReport = {
          caseOverview: phase1Result.caseOverview,
          narrativeAnalysis: phase1Result.narrativeAnalysis,
          alternativeTheories: phase1Result.alternativeTheories,
          criticalPoints: enrichedCriticalPoints,
          evidentiaryInconsistencies: inconsistenciesWithIds,
          groundingSources: allSources,
          timeline: timelineResult,
      };

      await new Promise(res => setTimeout(res, 500));
      onProgress({ log: "Análisis completo y fusionado.", agentId: 'synthesizer', status: 'COMPLETADO' });

      return { baseAnalysis: phase1Result, enrichedAnalysis: enrichedReport };

  } catch (error) {
      const message = error instanceof Error ? error.message : "Ocurrió un error desconocido durante el análisis.";
      onProgress({ log: `Análisis fallido: ${message}`, error: message, isFinal: true });
      throw new Error(`Análisis fallido: ${message}`);
  }
};