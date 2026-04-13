import type { Attachment, FullAnalysisResult, CachedAnalysisResult, AIPersonality, CaseDocumentType } from '../types';

const DB_NAME = 'StrategicAnalysisDB';
const STORE_NAME = 'analysisCache';
const DB_VERSION = 1;
const MAX_CACHE_ITEMS = 20; // Set a limit for the number of cached items

let db: IDBDatabase | null = null;

/**
 * Initializes the IndexedDB database.
 * @returns A promise that resolves with the database instance.
 */
function initDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        if (db) {
            return resolve(db);
        }

        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
            const dbInstance = (event.target as IDBOpenDBRequest).result;
            if (!dbInstance.objectStoreNames.contains(STORE_NAME)) {
                dbInstance.createObjectStore(STORE_NAME, { keyPath: 'cacheKey' });
            }
        };

        request.onsuccess = (event) => {
            db = (event.target as IDBOpenDBRequest).result;
            resolve(db);
        };

        request.onerror = (event) => {
            console.error('Error initializing IndexedDB:', (event.target as IDBOpenDBRequest).error);
            reject('Error al inicializar la base de datos de memoria.');
        };
    });
}

/**
 * A utility to promisify an IDBRequest.
 * @param request The IndexedDB request.
 * @returns A promise that resolves or rejects with the request result.
 */
function promisifyRequest<T>(request: IDBRequest<T>): Promise<T> {
    return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

/**
 * A utility to promisify an IDBTransaction.
 * @param tx The IndexedDB transaction.
 * @returns A promise that resolves on completion or rejects on error.
 */
function promisifyTransaction(tx: IDBTransaction): Promise<void> {
     return new Promise((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
    });
}

/**
 * Generates a SHA-256 hash for a given string.
 * @param str The string to hash.
 * @returns A promise that resolves to the hex-encoded hash string.
 */
async function sha256(str: string): Promise<string> {
    const buffer = new TextEncoder().encode(str);
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}


/**
 * Generates a unique cache key (fingerprint) for a given analysis setup.
 * @param primaryFile The main document for analysis.
 * @param evidenceFiles Array of supporting evidence files.
 * @param settings An object with analysis mode, AI personality, and document type.
 * @returns A promise that resolves to a unique SHA-256 hash key.
 */
export async function generateCacheKey(
    primaryFile: Attachment,
    evidenceFiles: Attachment[],
    settings: { aiPersonality: AIPersonality, documentType: CaseDocumentType }
): Promise<string> {
    const primaryFileInfo = `${primaryFile.name}|${primaryFile.size}|${primaryFile.type}`;
    const evidenceInfo = evidenceFiles
        .map(f => `${f.name}|${f.size}|${f.type}`)
        .sort()
        .join(';');
    
    const settingsInfo = `${settings.aiPersonality}|${settings.documentType}`;

    const keyString = `${primaryFileInfo};${evidenceInfo};${settingsInfo}`;

    return sha256(keyString);
}


/**
 * Saves an analysis result to the IndexedDB cache with an LRU eviction policy.
 * @param cacheKey The unique key for the analysis.
 * @param result The full analysis result object to save.
 */
export async function saveResult(cacheKey: string, result: FullAnalysisResult): Promise<void> {
    const dbInstance = await initDB();
    const transaction = dbInstance.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    // LRU Cache eviction logic
    const allItemsReq = store.getAll();
    const allItems = await promisifyRequest<CachedAnalysisResult[]>(allItemsReq);

    if (allItems.length >= MAX_CACHE_ITEMS) {
        allItems.sort((a, b) => a.timestamp - b.timestamp); // Sort by oldest first
        const oldestItem = allItems[0];
        if (oldestItem) {
            console.log(`Cache limit reached. Evicting oldest item: ${oldestItem.cacheKey}`);
            store.delete(oldestItem.cacheKey);
        }
    }

    const dataToStore: CachedAnalysisResult = {
        cacheKey,
        timestamp: Date.now(),
        result,
    };
    store.put(dataToStore);

    return promisifyTransaction(transaction);
}

/**
 * Retrieves an analysis result from the IndexedDB cache and updates its timestamp (making it recently used).
 * @param cacheKey The unique key for the analysis.
 * @returns A promise that resolves with the cached result or null if not found.
 */
export async function getResult(cacheKey: string): Promise<FullAnalysisResult | null> {
    const dbInstance = await initDB();
    const transaction = dbInstance.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    
    const request = store.get(cacheKey);
    const result = await promisifyRequest<CachedAnalysisResult | undefined>(request);

    if (result) {
        // Update timestamp to mark it as recently used
        result.timestamp = Date.now();
        store.put(result);
        await promisifyTransaction(transaction);
        return result.result;
    }
    
    await promisifyTransaction(transaction);
    return null;
}

/**
 * Clears all entries from the analysis cache store (Strategic Memory).
 */
export async function clearCache(): Promise<void> {
    const dbInstance = await initDB();
    const transaction = dbInstance.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.clear();
    await promisifyRequest(request); // Wait for the clear operation to succeed/fail
    return promisifyTransaction(transaction); // Wait for the transaction to complete
}