import DOMPurify from 'dompurify';
import { marked } from 'marked';

/** Convierte Markdown a HTML y elimina scripts, manejadores on*, javascript: y demás vectores de XSS.
 *  Un post con HTML malicioso no debe poder ejecutar código en el panel (donde vive el JWT en localStorage). */
export function renderMarkdown(md: string): string {
  return DOMPurify.sanitize(marked.parse(md || '') as string);
}
