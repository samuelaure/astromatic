import OpenAI from "openai";
import logger from "../shared/logger.ts";

// Prompts extracted verbatim from the Make.com blueprint
// (AUTOCONTENT - Idea → Contenido v1.blueprint.json)

const PROMPT_T1 = (hook: string) =>
  `Genera el contenido para un reel compuesto por 4 textos para el video + 1 caption a partir de este concepto: "${hook}" \r\n\r\nEstructura obligatoria y longitudes:\r\n\r\n1. Texto 1 (HOOK)\r\n   * 6–10 palabras.\r\n   * Frase única y directa.\r\n   * No explicar ni contextualizar.\r\n\r\n2. Texto 2 (PROBLEMA)\r\n   * 8–14 palabras.\r\n   * Describe una situación concreta o experiencia reconocible.\r\n   * Una sola idea.\r\n\r\n3. Texto 3 (SOLUCIÓN)\r\n   * 8–14 palabras.\r\n   * Introduce comprensión, enfoque o marco interpretativo.\r\n   * No mencionar servicios ni CTA explícitos.\r\n\r\n4. Texto 4 (ACCIÓN)\r\n   * 5–9 palabras.\r\n   * Llamado suave a reflexionar, entender o profundizar.\r\n   * No venta directa.\r\n\r\n5. CAPTION\r\n   * Complementa el mensaje del video (no repetir frases).\r\n   * Añade contexto o profundidad.\r\n   * Usa líneas vacías para separar los párrafos.\n   * Puedes usar emojis moderadamente para facilitar la lectura.\n\r\nFormato de salida (estricto, sin excepciones):\r\n* Separar cada bloque usando exactamente \`---\` como delimitador, en el siguiente orden fijo:\r\n\r\n{TEXTO_1}\r\n---\r\n{TEXTO_2}\r\n---\r\n{TEXTO_3}\r\n---\r\n{TEXTO_4}\r\n---\r\n{CAPTION}`;

const PROMPT_T2 = (hook: string) =>
  `Genera el contenido para un reel compuesto por 2 textos para el video + 1 caption a partir de este concepto: "${hook}" \r\n\r\nEstructura obligatoria y longitudes:\r\n\r\n1. TEXTO_1 (HOOK)\r\n   * <11 palabras.\r\n\r\n2. TEXTO_2 (MENSAJE)\r\n   * 100-200 Letras.\n   * Escribe lo que te gustaría decirle a una mamá\n   * Usa párrafos separados por líneas vacías para textos largos\r\n\n3. CAPTION\r\n   * Complementa el mensaje del video (no repetir frases).\r\n   * Añade contexto, profundidad o ejemplos.\r\n   * Usa líneas vacías para separar los párrafos.\n   * Puedes usar emojis moderadamente para facilitar la lectura.\n\r\nFormato de salida (estricto, sin excepciones):\r\n* Separar cada bloque usando exactamente \`---\` como delimitador, en el siguiente orden fijo:\r\n\r\n{TEXTO_1}\r\n---\r\n{TEXTO_2}\r\n---\r\n{CAPTION}`;

const PROMPT_HOOKS = `Genera 10 conceptos/ideas de contenido.\n\nLos vas a redactar en formato de Hook; concisos, potentes, eficientes y claros.\n\nA cada Hook le vas a asignar una intención variada como prefijo según AIDA (Awareness, Interest, Desire, Action).\n\nEl resultado se debe ver algo así:\nIntención: Crear conciencia de marca (AIDA). Hook: {Hook}\n---\nIntención: Causar interés (AIDA). Hook: {Hook}\n---\nIntención: Despertar deseo (AIDA). Hook: {Hook}\n---\n...\n\nNo incluyas nada más en tu respuesta, sólo las ideas, una por línea, sin enumerar y separadas por '---'.`;

export interface GeneratedContentT1 {
  text1Hook: string;
  text2Problem: string;
  text3Solution: string;
  text4Action: string;
  caption: string;
}

export interface GeneratedContentT2 {
  text1Hook: string;
  text2Message: string;
  caption: string;
}

// ---------------------------------------------------------------------------

const client = new OpenAI({
  apiKey: process.env["OPENAI_API_KEY"] ?? "",
});

async function sendMessage(
  userMessage: string,
  assistantId: string,
): Promise<string> {
  // Create a fresh thread per call (stateless, same as Make.com behaviour)
  const thread = await client.beta.threads.create();

  await client.beta.threads.messages.create(thread.id, {
    role: "user",
    content: userMessage,
  });

  const run = await client.beta.threads.runs.createAndPoll(thread.id, {
    assistant_id: assistantId,
  });

  if (run.status !== "completed") {
    throw new Error(
      `OpenAI run did not complete. Status: ${run.status}. Last error: ${JSON.stringify(run.last_error)}`,
    );
  }

  const messages = await client.beta.threads.messages.list(thread.id, {
    order: "desc",
    limit: 1,
  });

  const first = messages.data[0];
  if (!first || first.role !== "assistant") {
    throw new Error("No assistant message found in thread.");
  }

  const content = first.content[0];
  if (content.type !== "text") {
    throw new Error(`Unexpected content type: ${content.type}`);
  }

  return content.text.value;
}

/**
 * Sends the PROMPT_T1 to the assistant and parses the 5-block response.
 */
export async function generateContentT1(
  hookText: string,
  assistantId: string,
): Promise<GeneratedContentT1> {
  logger.info("[openai] Generating T1 content...");
  const raw = await sendMessage(PROMPT_T1(hookText), assistantId);

  // Split on "---" separator (same as Make.com split/get logic)
  const parts = raw.split("---").map((s) => s.trim());

  if (parts.length < 5) {
    throw new Error(
      `T1 response parsing: expected 5 blocks, got ${parts.length}. Raw: ${raw.slice(0, 300)}`,
    );
  }

  return {
    text1Hook: parts[0],
    text2Problem: parts[1],
    text3Solution: parts[2],
    text4Action: parts[3],
    caption: parts[4],
  };
}

/**
 * Sends the PROMPT_T2 to the assistant and parses the 3-block response.
 */
export async function generateContentT2(
  hookText: string,
  assistantId: string,
): Promise<GeneratedContentT2> {
  logger.info("[openai] Generating T2 content...");
  const raw = await sendMessage(PROMPT_T2(hookText), assistantId);

  const parts = raw.split("---").map((s) => s.trim());

  if (parts.length < 3) {
    throw new Error(
      `T2 response parsing: expected 3 blocks, got ${parts.length}. Raw: ${raw.slice(0, 300)}`,
    );
  }

  return {
    text1Hook: parts[0],
    text2Message: parts[1],
    caption: parts[2],
  };
}

/**
 * Sends the PROMPT_HOOKS to the assistant and returns an array of 10 idea strings.
 */
export async function generateHooks(assistantId: string): Promise<string[]> {
  logger.info("[openai] Generating new hooks...");
  const raw = await sendMessage(PROMPT_HOOKS, assistantId);

  const ideas = raw
    .split("---")
    .map((s) => s.trim())
    .filter(Boolean);

  logger.info({ count: ideas.length }, "[openai] Hooks generated.");
  return ideas;
}
