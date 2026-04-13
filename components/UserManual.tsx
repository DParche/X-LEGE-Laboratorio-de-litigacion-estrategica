import React from 'react';

interface UserManualProps {
  onClose: () => void;
}

const H1: React.FC<{children: React.ReactNode}> = ({children}) => <h1 className="text-3xl font-extrabold text-blue-700 border-b-2 border-blue-200 pb-2 mb-6">{children}</h1>
const H2: React.FC<{children: React.ReactNode}> = ({children}) => <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">{children}</h2>
const H3: React.FC<{children: React.ReactNode}> = ({children}) => <h3 className="text-xl font-semibold text-slate-800 mt-6 mb-3">{children}</h3>

const UserManual: React.FC<UserManualProps> = ({ onClose }) => {
  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100]" onClick={onClose} aria-hidden="true"></div>
      <div 
        className="fixed inset-y-0 right-0 w-full max-w-3xl bg-slate-50 shadow-2xl z-[101] flex flex-col animate-slide-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="manual-title"
      >
        <style>{`
            @keyframes slide-in {
                from { transform: translateX(100%); }
                to { transform: translateX(0); }
            }
            .animate-slide-in { animation: slide-in 0.3s ease-out forwards; }
        `}</style>
        <header className="flex justify-between items-center p-4 sm:p-6 border-b border-slate-200 flex-shrink-0 sticky top-0 bg-slate-50">
          <h2 id="manual-title" className="text-xl sm:text-2xl font-bold text-slate-900">Manual de Usuario: EX LEGE AI</h2>
          <button 
            onClick={onClose} 
            className="p-2 rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-colors"
            aria-label="Cerrar manual"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </header>
        <div className="p-6 sm:p-8 overflow-y-auto flex-grow">
          <div className="prose prose-sm sm:prose-base max-w-none prose-h1:text-blue-700 prose-h2:border-b prose-h2:border-blue-200 prose-h2:pb-2 prose-strong:text-slate-800 prose-ul:list-disc prose-li:my-1">
            <H1>Introducción</H1>
            <H2>¿Qué es EX LEGE AI?</H2>
            <p><strong>EX LEGE AI</strong> es un Laboratorio de Litigación Estratégica diseñado exclusivamente para profesionales del derecho en Colombia. Su propósito es actuar como un socio estratégico de inteligencia artificial, capaz de analizar documentos legales complejos para descubrir vulnerabilidades o de diseñar rutas de acción legal a partir de una simple narración de hechos.</p>
            
            <H2>Beneficios Principales</H2>
            <ul>
              <li><strong>Ventaja Estratégica:</strong> Descubra ángulos, inconsistencias y vulnerabilidades que a simple vista podrían pasar desapercibidos.</li>
              <li><strong>Conocimiento Actualizado:</strong> Antes de cada análisis, un agente de IA realiza una investigación web automática para encontrar la jurisprudencia y doctrina más reciente, superando la limitación de conocimiento estático de otros modelos.</li>
              <li><strong>Eficiencia Aumentada:</strong> Automatice el análisis preliminar y la redacción de borradores, liberando tiempo valioso para la estrategia de alto nivel.</li>
              <li><strong>Seguridad por Diseño:</strong> Sus documentos son procesados directamente en su navegador. La confidencialidad de su caso está garantizada, ya que sus archivos nunca abandonan su equipo.</li>
              <li><strong>Memoria Estratégica:</strong> La aplicación recuerda análisis previos, permitiéndole acceder a resultados pasados de forma instantánea sin incurrir en nuevos costos de procesamiento.</li>
            </ul>

            <H1>Primeros Pasos</H1>
            <p>EX LEGE AI es una aplicación web, por lo que no requiere instalación. Solo necesita un navegador web moderno.</p>
            <H2>La Pantalla de Inicio: Su Centro de Comando</H2>
            <p>Al acceder a la aplicación, tiene dos rutas principales a elegir:</p>
            <ol>
                <li><strong>Diseñar Estrategia desde Cero:</strong> Ideal para cuando un caso es nuevo y necesita explorar las posibles acciones legales. Usted proporciona los hechos y la IA le sugiere las estrategias.</li>
                <li><strong>Analizar un Documento Existente:</strong> La funcionalidad principal. Se utiliza cuando ya tiene un documento clave del caso (una demanda, una contestación, un fallo) y necesita realizarle una "autopsia forense" para encontrar sus debilidades.</li>
            </ol>

            <H1>Funcionalidades Principales</H1>
            <H2>Flujo 1: Analizar un Documento Existente</H2>
            <p>Este es el corazón de la aplicación y se divide en la pantalla de Configuración, la de Análisis y la del Informe.</p>

            <H3>El Consorcio de IA: Su Equipo de Análisis Estratégico</H3>
            <p>EX LEGE AI no utiliza una única inteligencia artificial, sino un <strong>"Consorcio de Deconstrucción Judicial"</strong> que opera en sinergia. Este equipo de especialistas trabaja simultáneamente en su caso, sin que usted necesite configurarlos:</p>
            <ul className="space-y-2">
              <li><strong>El Investigador Web IA:</strong> Es el primer agente en actuar. Lee el documento, identifica temas clave y busca en la web la jurisprudencia y doctrina más reciente para dársela como contexto al resto del equipo.</li>
              <li><strong>El Analista Forense Técnico:</strong> Realiza una búsqueda clínica y exhaustiva de errores técnicos (<em>in procedendo</em> e <em>in judicando</em>). Su misión es crear un inventario completo de cada fallo.</li>
              <li><strong>El Contradictor de la Alta Corte:</strong> Actúa como un magistrado que somete a "stress-testing" la lógica del documento, atacando el razonamiento, la fundamentación y buscando debilidades argumentativas.</li>
              <li><strong>El Arquitecto de la Apelación Persuasiva:</strong> Enmarca todos los hallazgos en una narrativa de injusticia, diseñando argumentos pulidos con retórica para máxima persuasión.</li>
            </ul>
            <p>Este enfoque multifacético garantiza que cada análisis sea a la vez técnicamente riguroso, lógicamente sólido y estratégicamente persuasivo, todo en un único paso.</p>

            <H3>El Investigador Web IA: Su Ventaja en Tiempo Real</H3>
            <p>A diferencia de otros sistemas, EX LEGE AI no está limitado a su conocimiento de entrenamiento. Antes de que el consorcio principal inicie su análisis, un <strong>agente investigador especializado</strong> lee su documento, identifica los temas jurídicos clave y realiza una serie de búsquedas en la web para encontrar la jurisprudencia y doctrina más reciente. Los resultados de esta investigación se incorporan automáticamente al expediente, dándole al consorcio acceso a la información más actualizada posible para fortalecer su caso.</p>


            <H3>Paso 1: Configuración del Análisis</H3>
            <p>En esta pantalla, debe cargar los documentos necesarios para que la IA realice su trabajo:</p>
            <p><strong>Sección 1: Fallo, Sentencia o Providencia a Deconstruir (Obligatorio)</strong><br/>
            Haga clic para cargar el archivo (.pdf, .docx, .txt) que será el foco del análisis. El sistema está optimizado para la deconstrucción de decisiones judiciales.</p>
            <p><strong>Sección 2: Material Probatorio y Contexto (Opcional pero Recomendado)</strong><br/>
            Cargue archivos de evidencia, imágenes, o realice una investigación web para darle a la IA más contexto. Esto enriquece el análisis y permite encontrar inconsistencias entre los hechos y las pruebas.</p>
            <p className="mt-4">Haga clic en <strong>"Iniciar Autopsia Judicial"</strong> para comenzar.</p>

            <H3>Paso 2: La Pantalla de Análisis</H3>
            <p>Mientras la IA trabaja, verá una pantalla con un "Consorcio de Agentes de IA". Podrá ver el estado de cada agente en tiempo real y una bitácora detallada de las acciones que la IA está realizando. Este proceso puede tardar de 1 a 3 minutos.</p>

            <H3>Paso 3: El Informe y Centro de Mando Estratégico</H3>
            <p>Una vez finalizado, llegará al informe interactivo. Aquí encontrará un dashboard con métricas clave, las fuentes web consultadas por la IA, el análisis narrativo, teorías alternativas y el "Inventario Forense Exhaustivo". Cada hallazgo detalla una vulnerabilidad y le proporciona el argumento estratégico para atacarla. En la pestaña "Asistente de Redacción", puede generar un borrador completo del escrito legal correspondiente.</p>
            
            <H2>Flujo 2: Diseñar Estrategia desde Cero</H2>
            <p>Este flujo es para las etapas iniciales de un caso.</p>
            <ol>
              <li><strong>Narración de Hechos:</strong> Describa los hechos del caso en detalle.</li>
              <li><strong>Propuesta de Estrategias:</strong> La IA le presentará 2 o 3 acciones legales viables con sus pros y contras.</li>
              <li><strong>Selección y Continuación:</strong> Elija una estrategia y la aplicación le llevará al flujo de análisis de documentos, con su narración ya cargada como documento principal.</li>
            </ol>

            <H1>Habilidades Ocultas y Consejos Avanzados</H1>
            <ul>
              <li><strong>Stress-Test con el Chat Adversario:</strong> En el chat del informe, active el "Modo Adversario". La IA asumirá el rol de su contraparte e intentará demoler sus argumentos. Es el sparring legal perfecto.</li>
              <li><strong>Del Chat al Borrador:</strong> Cuando la IA le dé una idea brillante en el chat, use el botón "Promover a Refinamiento" para crear una moción de enmienda precisa en el borrador.</li>
              <li><strong>Repetir Análisis con Más Evidencia:</strong> Use el botón "Nuevo Análisis" para regresar a la pantalla de carga. Esto es útil si olvidó incluir una prueba o desea ver cómo nueva evidencia impacta el resultado del caso.</li>
            </ul>

            <H3>El Chat Inteligente: Acceso Total al Expediente</H3>
            <p>Una de las funciones más potentes es que el "Consultor IA" <strong>no está limitado al informe de análisis resumido</strong>. Al iniciar el chat, la aplicación crea un "expediente virtual" en la memoria de la IA que incluye:</p>
            <ul>
              <li>El informe de análisis que usted ve en pantalla.</li>
              <li>El <strong>texto completo</strong> del documento principal que subió.</li>
              <li>El <strong>texto completo de CADA una de las pruebas</strong> que adjuntó.</li>
            </ul>
            <p>Esto significa que puede hacer preguntas muy específicas sobre detalles que podrían no estar en el informe. Por ejemplo, si pregunta <em>"¿el juez tuvo en cuenta las comorbilidades del paciente y estas reposan en la historia clínica subida como prueba?"</em>, la IA puede:</p>
            <ol>
              <li>Buscar la mención de "comorbilidades" en el texto del fallo.</li>
              <li>Simultáneamente, verificar que esa información SÍ existe en el texto de la prueba "historia_clinica.pdf".</li>
              <li>Darle una respuesta precisa como: "No encuentro mención de las comorbilidades en el fallo, pero confirmo que la información sí está presente en la historia clínica. Esto podría ser una omisión de valoración probatoria."</li>
            </ol>
            <p>Utilice el chat para explorar a fondo los detalles de sus pruebas y encontrar conexiones que el análisis inicial pudo haber pasado por alto.</p>


            <H1>Preguntas Frecuentes (FAQ)</H1>
            <p><strong>¿Por qué el botón "Iniciar Autopsia Judicial" está desactivado?</strong><br/>
            Asegúrese de que ha cargado un Documento Principal y que su estado es "Listo". El análisis no puede comenzar si hay archivos procesándose.</p>
            <p><strong>¿Están seguros mis documentos?</strong><br/>
            Sí. Todo el procesamiento de archivos se realiza en su propio navegador. Sus archivos nunca se suben a ningún servidor.</p>

            <H1>Arquitectura y Escalabilidad (Notas para Producción)</H1>
            <p>EX LEGE AI está diseñado para prototipado rápido en Google AI Studio. Para llevar la aplicación a un entorno de producción robusto y escalable, se recomiendan las siguientes optimizaciones de arquitectura:</p>
            <H2>1. Implementación de un "Bundler" (Vite)</H2>
            <p><strong>Problema Actual:</strong> La aplicación carga sus dependencias (React, etc.) directamente desde un CDN mediante "import maps". Esto es lento para la carga inicial y depende de servicios de terceros.</p>
            <p><strong>Solución Recomendada:</strong> Utilizar una herramienta de construcción moderna como <strong>Vite</strong>. Un "bundler" agrupa todo el código en archivos optimizados, resultando en tiempos de carga drásticamente más rápidos, mayor robustez y una aplicación de grado profesional.</p>
            <H2>2. Escalabilidad RAG con Base de Datos Vectorial</H2>
            <p><strong>Arquitectura Actual:</strong> La función de chat utiliza un modelo de IA (LLM) para la fase de "recuperación" (buscar fragmentos relevantes en el expediente). Esto es funcional pero puede ser lento y costoso a gran escala.</p>
            <p><strong>Solución Recomendada:</strong> Implementar una <strong>Base de Datos Vectorial</strong> (ej. Pinecone, ChromaDB). El flujo sería:</p>
            <ol>
                <li>Al cargar los documentos, dividirlos en trozos ("chunks").</li>
                <li>Convertir cada trozo en una representación numérica ("embedding").</li>
                <li>Almacenar estos "embeddings" en la base de datos vectorial.</li>
                <li>Al hacer una pregunta, la búsqueda de los fragmentos más relevantes se realiza de forma casi instantánea y a bajo costo contra esta base de datos, antes de pasar a la fase de generación.</li>
            </ol>
            <p>Esta arquitectura es el estándar de la industria para sistemas RAG de alto rendimiento y escalabilidad.</p>
            
            <H1>Conclusión y Soporte</H1>
            <p>Recuerde que esta herramienta es un poderoso asistente, pero el juicio final y la responsabilidad estratégica recaen siempre en usted, el profesional del derecho.</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserManual;