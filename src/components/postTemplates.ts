/**
 * Definiciones y utilidades para plantillas visuales con formas especiales.
 * Permite crear y editar bloques complejos mediante un formulario intuitivo
 * sin que el autor tenga que tocar HTML en el editor Markdown.
 */

export interface TemplateField {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'url';
  placeholder?: string;
}

export interface PostTemplateDef {
  id: string;
  name: string;
  description: string;
  badge: string;
  selector: string;
  fields: TemplateField[];
  defaults: Record<string, string>;
  render: (v: Record<string, string>) => string;
  extract: (el: Element) => Record<string, string>;
}

const esc = (str: string) =>
  (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const txt = (el: Element | null) => (el?.textContent || '').trim();
const attr = (el: Element | null, name: string) => (el?.getAttribute(name) || '').trim();

export const POST_TEMPLATES: PostTemplateDef[] = [
  {
    id: 'hero',
    name: 'Hero / Portada destacada',
    description: 'Banner oscuro redondeado con insignia, título grande y botón.',
    badge: 'Portada',
    selector: '.tpl-hero',
    fields: [
      { key: 'badge', label: 'Insignia superior', type: 'text', placeholder: 'Guía destacada' },
      { key: 'title', label: 'Título principal', type: 'text', placeholder: 'Título impactante de la sección' },
      { key: 'description', label: 'Descripción', type: 'textarea', placeholder: 'Resumen breve o propuesta de valor...' },
      { key: 'ctaLabel', label: 'Texto del botón', type: 'text', placeholder: 'Explorar contenido →' },
      { key: 'ctaUrl', label: 'Enlace del botón (URL)', type: 'url', placeholder: '#inicio o https://...' },
    ],
    defaults: {
      badge: 'Guía destacada',
      title: 'Título impactante de la sección',
      description: 'Resumen breve o propuesta de valor para atrapar al lector desde el primer vistazo.',
      ctaLabel: 'Explorar contenido →',
      ctaUrl: '#inicio',
    },
    render: (v) => `<div class="tpl-hero">
  <span class="tpl-hero-badge">${esc(v.badge)}</span>
  <h2>${esc(v.title)}</h2>
  <p>${esc(v.description)}</p>
  <a class="tpl-hero-cta" href="${esc(v.ctaUrl || '#')}">${esc(v.ctaLabel)}</a>
</div>`,
    extract: (el) => ({
      badge: txt(el.querySelector('.tpl-hero-badge')),
      title: txt(el.querySelector('h2')),
      description: txt(el.querySelector('p')),
      ctaLabel: txt(el.querySelector('.tpl-hero-cta')),
      ctaUrl: attr(el.querySelector('.tpl-hero-cta'), 'href'),
    }),
  },
  {
    id: 'two-col',
    name: 'Dos columnas (Comparativa)',
    description: 'Tarjetas lado a lado ideales para pros/contras o dos conceptos.',
    badge: '2 Col',
    selector: '.tpl-two-col',
    fields: [
      { key: 'leftTitle', label: 'Título columna izquierda', type: 'text' },
      { key: 'leftText', label: 'Texto columna izquierda', type: 'textarea' },
      { key: 'rightTitle', label: 'Título columna derecha (acentuada)', type: 'text' },
      { key: 'rightText', label: 'Texto columna derecha', type: 'textarea' },
    ],
    defaults: {
      leftTitle: 'Ventajas / Opción A',
      leftText: 'Describe aquí el primer bloque, sus puntos fuertes o características clave.',
      rightTitle: 'Consideraciones / Opción B',
      rightText: 'Describe aquí el segundo bloque para contrastar o complementar la idea.',
    },
    render: (v) => `<div class="tpl-two-col">
  <div class="tpl-col-card">
    <h3>${esc(v.leftTitle)}</h3>
    <p>${esc(v.leftText)}</p>
  </div>
  <div class="tpl-col-card tpl-col-card--accent">
    <h3>${esc(v.rightTitle)}</h3>
    <p>${esc(v.rightText)}</p>
  </div>
</div>`,
    extract: (el) => {
      const cards = el.querySelectorAll('.tpl-col-card');
      return {
        leftTitle: txt(cards[0]?.querySelector('h3') || null),
        leftText: txt(cards[0]?.querySelector('p') || null),
        rightTitle: txt(cards[1]?.querySelector('h3') || null),
        rightText: txt(cards[1]?.querySelector('p') || null),
      };
    },
  },
  {
    id: 'stats',
    name: 'Tarjetas de métricas (KPIs)',
    description: '3 tarjetas con cifras grandes para destacar resultados o datos.',
    badge: 'KPIs',
    selector: '.tpl-stats',
    fields: [
      { key: 'v1', label: 'Cifra 1', type: 'text', placeholder: '+140%' },
      { key: 'l1', label: 'Etiqueta 1', type: 'text', placeholder: 'Rendimiento' },
      { key: 'v2', label: 'Cifra 2', type: 'text', placeholder: '3.2x' },
      { key: 'l2', label: 'Etiqueta 2', type: 'text', placeholder: 'Velocidad de carga' },
      { key: 'v3', label: 'Cifra 3', type: 'text', placeholder: '99.9%' },
      { key: 'l3', label: 'Etiqueta 3', type: 'text', placeholder: 'Disponibilidad' },
    ],
    defaults: {
      v1: '+140%',
      l1: 'Rendimiento',
      v2: '3.2x',
      l2: 'Velocidad de carga',
      v3: '99.9%',
      l3: 'Disponibilidad',
    },
    render: (v) => `<div class="tpl-stats">
  <div class="tpl-stat-card">
    <span class="tpl-stat-value">${esc(v.v1)}</span>
    <span class="tpl-stat-label">${esc(v.l1)}</span>
  </div>
  <div class="tpl-stat-card">
    <span class="tpl-stat-value">${esc(v.v2)}</span>
    <span class="tpl-stat-label">${esc(v.l2)}</span>
  </div>
  <div class="tpl-stat-card">
    <span class="tpl-stat-value">${esc(v.v3)}</span>
    <span class="tpl-stat-label">${esc(v.l3)}</span>
  </div>
</div>`,
    extract: (el) => {
      const cards = el.querySelectorAll('.tpl-stat-card');
      return {
        v1: txt(cards[0]?.querySelector('.tpl-stat-value') || null),
        l1: txt(cards[0]?.querySelector('.tpl-stat-label') || null),
        v2: txt(cards[1]?.querySelector('.tpl-stat-value') || null),
        l2: txt(cards[1]?.querySelector('.tpl-stat-label') || null),
        v3: txt(cards[2]?.querySelector('.tpl-stat-value') || null),
        l3: txt(cards[2]?.querySelector('.tpl-stat-label') || null),
      };
    },
  },
  {
    id: 'callout',
    name: 'Aviso / Callout destacado',
    description: 'Caja redondeada con borde lateral e icono para notas o tips.',
    badge: 'Aviso',
    selector: '.tpl-callout',
    fields: [
      { key: 'title', label: 'Título del aviso', type: 'text', placeholder: '💡 Consejo clave' },
      { key: 'body', label: 'Mensaje', type: 'textarea', placeholder: 'Escribe aquí una recomendación importante...' },
    ],
    defaults: {
      title: '💡 Consejo clave',
      body: 'Escribe aquí una recomendación importante, advertencia o dato que no deba pasar desapercibido.',
    },
    render: (v) => `<div class="tpl-callout">
  <div class="tpl-callout-title">${esc(v.title)}</div>
  <p>${esc(v.body)}</p>
</div>`,
    extract: (el) => ({
      title: txt(el.querySelector('.tpl-callout-title')),
      body: txt(el.querySelector('p')),
    }),
  },
  {
    id: 'timeline',
    name: 'Pasos / Línea de tiempo',
    description: 'Secuencia vertical numerada para tutoriales o procesos.',
    badge: 'Pasos',
    selector: '.tpl-timeline',
    fields: [
      { key: 's1Title', label: 'Paso 1 · Título', type: 'text' },
      { key: 's1Text', label: 'Paso 1 · Descripción', type: 'textarea' },
      { key: 's2Title', label: 'Paso 2 · Título', type: 'text' },
      { key: 's2Text', label: 'Paso 2 · Descripción', type: 'textarea' },
      { key: 's3Title', label: 'Paso 3 · Título', type: 'text' },
      { key: 's3Text', label: 'Paso 3 · Descripción', type: 'textarea' },
    ],
    defaults: {
      s1Title: 'Primer paso del proceso',
      s1Text: 'Explica qué debe hacer el lector en esta etapa inicial.',
      s2Title: 'Segundo paso',
      s2Text: 'Detalla la configuración o acción intermedia necesaria.',
      s3Title: 'Resultado final',
      s3Text: 'Cierra con la verificación o beneficio obtenido al completar los pasos.',
    },
    render: (v) => `<div class="tpl-timeline">
  <div class="tpl-step">
    <span class="tpl-step-num">1</span>
    <div class="tpl-step-body">
      <h4>${esc(v.s1Title)}</h4>
      <p>${esc(v.s1Text)}</p>
    </div>
  </div>
  <div class="tpl-step">
    <span class="tpl-step-num">2</span>
    <div class="tpl-step-body">
      <h4>${esc(v.s2Title)}</h4>
      <p>${esc(v.s2Text)}</p>
    </div>
  </div>
  <div class="tpl-step">
    <span class="tpl-step-num">3</span>
    <div class="tpl-step-body">
      <h4>${esc(v.s3Title)}</h4>
      <p>${esc(v.s3Text)}</p>
    </div>
  </div>
</div>`,
    extract: (el) => {
      const steps = el.querySelectorAll('.tpl-step');
      return {
        s1Title: txt(steps[0]?.querySelector('h4') || null),
        s1Text: txt(steps[0]?.querySelector('p') || null),
        s2Title: txt(steps[1]?.querySelector('h4') || null),
        s2Text: txt(steps[1]?.querySelector('p') || null),
        s3Title: txt(steps[2]?.querySelector('h4') || null),
        s3Text: txt(steps[2]?.querySelector('p') || null),
      };
    },
  },
  {
    id: 'quote',
    name: 'Cita editorial (Pull Quote)',
    description: 'Tarjeta estilizada con comillas grandes y autor.',
    badge: 'Cita',
    selector: '.tpl-quote-card',
    fields: [
      { key: 'quote', label: 'Texto de la cita', type: 'textarea' },
      { key: 'author', label: 'Autor o fuente', type: 'text' },
    ],
    defaults: {
      quote: 'Los buenos datos no solo responden preguntas: cambian la forma en que tomamos decisiones todos los días.',
      author: '— Equipo AnData',
    },
    render: (v) => `<div class="tpl-quote-card">
  <span class="tpl-quote-mark">“</span>
  <p class="tpl-quote-text">${esc(v.quote)}</p>
  <div class="tpl-quote-author">${esc(v.author)}</div>
</div>`,
    extract: (el) => ({
      quote: txt(el.querySelector('.tpl-quote-text')),
      author: txt(el.querySelector('.tpl-quote-author')),
    }),
  },
  {
    id: 'media-split',
    name: 'Imagen + Texto (Split)',
    description: 'Tarjeta dividida con imagen a la izquierda y texto a la derecha.',
    badge: 'Media',
    selector: '.tpl-media-split',
    fields: [
      { key: 'imageUrl', label: 'URL de la imagen', type: 'url', placeholder: 'https://...' },
      { key: 'imageAlt', label: 'Descripción de la imagen', type: 'text' },
      { key: 'tag', label: 'Etiqueta superior', type: 'text' },
      { key: 'title', label: 'Título del bloque', type: 'text' },
      { key: 'text', label: 'Descripción', type: 'textarea' },
    ],
    defaults: {
      imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80',
      imageAlt: 'Visualización de datos',
      tag: 'Caso práctico',
      title: 'Título del bloque visual',
      text: 'Combina una captura o fotografía con una explicación clara y estructurada sin romper el flujo del artículo.',
    },
    render: (v) => `<div class="tpl-media-split">
  <img src="${esc(v.imageUrl)}" alt="${esc(v.imageAlt)}" />
  <div class="tpl-media-content">
    <span class="tpl-media-tag">${esc(v.tag)}</span>
    <h3>${esc(v.title)}</h3>
    <p>${esc(v.text)}</p>
  </div>
</div>`,
    extract: (el) => ({
      imageUrl: attr(el.querySelector('img'), 'src'),
      imageAlt: attr(el.querySelector('img'), 'alt'),
      tag: txt(el.querySelector('.tpl-media-tag')),
      title: txt(el.querySelector('h3')),
      text: txt(el.querySelector('p')),
    }),
  },
  {
    id: 'cta',
    name: 'Tarjeta CTA / Cierre',
    description: 'Bloque de llamado a la acción con degradado cálido y botón.',
    badge: 'CTA',
    selector: '.tpl-cta-box',
    fields: [
      { key: 'title', label: 'Título del llamado a la acción', type: 'text' },
      { key: 'description', label: 'Texto de apoyo', type: 'textarea' },
      { key: 'btnLabel', label: 'Texto del botón', type: 'text' },
      { key: 'btnUrl', label: 'Enlace del botón (URL)', type: 'url' },
    ],
    defaults: {
      title: '¿Listo para llevar esto a producción?',
      description: 'Descarga la guía completa o explora más recursos en nuestro portafolio.',
      btnLabel: 'Ver más →',
      btnUrl: 'https://ejemplo.com',
    },
    render: (v) => `<div class="tpl-cta-box">
  <div class="tpl-cta-copy">
    <h3>${esc(v.title)}</h3>
    <p>${esc(v.description)}</p>
  </div>
  <a class="tpl-cta-btn" href="${esc(v.btnUrl || '#')}">${esc(v.btnLabel)}</a>
</div>`,
    extract: (el) => ({
      title: txt(el.querySelector('h3')),
      description: txt(el.querySelector('p')),
      btnLabel: txt(el.querySelector('.tpl-cta-btn')),
      btnUrl: attr(el.querySelector('.tpl-cta-btn'), 'href'),
    }),
  },
];

export const getTemplateById = (id: string) => POST_TEMPLATES.find((t) => t.id === id);

/** Selectores de texto editables directamente en el previsualizador (contentEditable). */
export const EDITABLE_TEXT_SELECTOR = [
  '.tpl-hero-badge',
  '.tpl-hero h2',
  '.tpl-hero p',
  '.tpl-hero-cta',
  '.tpl-col-card h3',
  '.tpl-col-card p',
  '.tpl-stat-value',
  '.tpl-stat-label',
  '.tpl-callout-title',
  '.tpl-callout p',
  '.tpl-step-body h4',
  '.tpl-step-body p',
  '.tpl-quote-text',
  '.tpl-quote-author',
  '.tpl-media-tag',
  '.tpl-media-content h3',
  '.tpl-media-content p',
  '.tpl-cta-copy h3',
  '.tpl-cta-copy p',
  '.tpl-cta-btn',
].join(', ');

/**
 * Encuentra el bloque HTML en `markdown` correspondiente al n-ésimo elemento de una plantilla
 * (por clase raíz, ej. `tpl-hero`) para poder editarlo o eliminarlo al hacer clic en el preview.
 */
export function replaceOrRemoveTemplateOccurrence(
  markdown: string,
  templateId: string,
  occurrenceIndex: number,
  replacementHtml: string | null
): string {
  const tpl = getTemplateById(templateId);
  if (!tpl) return markdown;

  const className = tpl.selector.replace(/^\./, '');
  const regex = new RegExp(`<div\\s+class="${className}"[^>]*>`, 'g');
  let match: RegExpExecArray | null;
  let count = 0;

  while ((match = regex.exec(markdown)) !== null) {
    if (count === occurrenceIndex) {
      const startIdx = match.index;
      let depth = 0;
      const tagRegex = /<\/?div\b[^>]*>/gi;
      tagRegex.lastIndex = startIdx;
      let tagMatch: RegExpExecArray | null;
      let endIdx = -1;

      while ((tagMatch = tagRegex.exec(markdown)) !== null) {
        if (tagMatch[0].toLowerCase().startsWith('</div')) {
          depth--;
          if (depth === 0) {
            endIdx = tagMatch.index + tagMatch[0].length;
            break;
          }
        } else {
          depth++;
        }
      }

      if (endIdx === -1) return markdown;

      if (replacementHtml === null) {
        const before = markdown.slice(0, startIdx).replace(/\n+$/, '');
        const after = markdown.slice(endIdx).replace(/^\n+/, '');
        return before && after ? `${before}\n\n${after}` : `${before}${after}`;
      }

      return `${markdown.slice(0, startIdx)}${replacementHtml}${markdown.slice(endIdx)}`;
    }
    count++;
  }

  return markdown;
}

function inlineToMd(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent || '';
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return '';
  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();
  if (tag === 'br') return '\n';
  if (tag === 'img') {
    const src = el.getAttribute('src') || '';
    const alt = el.getAttribute('alt') || 'imagen';
    return `![${alt}](${src})`;
  }
  const inner = Array.from(el.childNodes).map(inlineToMd).join('');
  if (tag === 'strong' || tag === 'b') return inner ? `**${inner}**` : '';
  if (tag === 'em' || tag === 'i') return inner ? `*${inner}*` : '';
  if (tag === 'code') return inner ? `\`${inner}\`` : '';
  if (tag === 'a') {
    const href = el.getAttribute('href') || '#';
    return `[${inner}](${href})`;
  }
  return inner;
}

/**
 * Serializa el contenido del previsualizador editable (WYSIWYG) a Markdown + bloques HTML limpios.
 */
export function domToMarkdown(container: HTMLElement): string {
  const blocks: string[] = [];

  for (const child of Array.from(container.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE) {
      const t = (child.textContent || '').trim();
      if (t) blocks.push(t);
      continue;
    }
    if (child.nodeType !== Node.ELEMENT_NODE) continue;

    const el = child as HTMLElement;
    const matchedTpl = POST_TEMPLATES.find((t) => el.matches(t.selector));
    if (matchedTpl) {
      blocks.push(matchedTpl.render({ ...matchedTpl.defaults, ...matchedTpl.extract(el) }));
      continue;
    }

    const tag = el.tagName.toLowerCase();
    if (tag === 'h1') {
      const text = inlineToMd(el).trim();
      if (text) blocks.push(`# ${text}`);
    } else if (tag === 'h2') {
      const text = inlineToMd(el).trim();
      if (text) blocks.push(`## ${text}`);
    } else if (tag === 'h3') {
      const text = inlineToMd(el).trim();
      if (text) blocks.push(`### ${text}`);
    } else if (tag === 'h4') {
      const text = inlineToMd(el).trim();
      if (text) blocks.push(`#### ${text}`);
    } else if (tag === 'blockquote') {
      const text = inlineToMd(el).trim();
      if (text) blocks.push(text.split('\n').map((l) => `> ${l}`).join('\n'));
    } else if (tag === 'pre') {
      const code = el.textContent || '';
      blocks.push(`\`\`\`\n${code.replace(/\n+$/, '')}\n\`\`\``);
    } else if (tag === 'ul') {
      const items = Array.from(el.querySelectorAll(':scope > li'))
        .map((li) => `- ${inlineToMd(li).trim()}`)
        .filter((s) => s !== '-');
      if (items.length) blocks.push(items.join('\n'));
    } else if (tag === 'ol') {
      const items = Array.from(el.querySelectorAll(':scope > li'))
        .map((li, i) => `${i + 1}. ${inlineToMd(li).trim()}`);
      if (items.length) blocks.push(items.join('\n'));
    } else if (tag === 'hr') {
      blocks.push('---');
    } else if (tag === 'img') {
      blocks.push(inlineToMd(el));
    } else {
      const text = inlineToMd(el).trim();
      if (text) blocks.push(text);
    }
  }

  return blocks.join('\n\n');
}

export const ANY_ELEMENT_SELECTOR = POST_TEMPLATES.map((t) => t.selector).join(', ');

export interface FullArticleTemplate {
  id: string;
  name: string;
  description: string;
  badge: string;
  content: string;
}

const byId = (id: string, overrides?: Record<string, string>) => {
  const t = getTemplateById(id)!;
  return t.render({ ...t.defaults, ...overrides });
};

/**
 * Plantillas completas predefinidas: combinan varios elementos distribuidos
 * con estructura lista para rellenar en el editor visual.
 */
export const FULL_TEMPLATES: FullArticleTemplate[] = [
  {
    id: 'tutorial-completo',
    name: 'Tutorial paso a paso',
    description: 'Portada Hero + introducción + 3 pasos + aviso clave + cierre CTA.',
    badge: 'Guía',
    content: [
      byId('hero', {
        badge: 'Tutorial práctico',
        title: 'Cómo implementar [tema] desde cero',
        description: 'Aprende paso a paso la configuración, buenas prácticas y puesta en producción.',
        ctaLabel: 'Empezar ahora →',
        ctaUrl: '#pasos',
      }),
      '## ¿Por qué importa esto?\n\nEscribe aquí una breve introducción explicando el problema que resuelve esta guía y qué aprenderá el lector.',
      byId('timeline', {
        s1Title: 'Preparar el entorno',
        s1Text: 'Indica los requisitos previos, dependencias o variables iniciales.',
        s2Title: 'Configurar e integrar',
        s2Text: 'Explica el núcleo de la implementación o los comandos clave.',
        s3Title: 'Probar y desplegar',
        s3Text: 'Muestra cómo verificar que todo funciona correctamente en producción.',
      }),
      byId('callout', {
        title: '💡 Tip de producción',
        body: 'Agrega aquí una recomendación importante o error común que conviene evitar.',
      }),
      byId('cta', {
        title: '¿Te sirvió esta guía?',
        description: 'Explora el repositorio completo o revisa otros artículos técnicos en el blog.',
        btnLabel: 'Ver repositorio →',
        btnUrl: 'https://github.com/PerezAndres30',
      }),
    ].join('\n\n'),
  },
  {
    id: 'caso-exito',
    name: 'Caso de éxito y métricas',
    description: 'Hero + 3 tarjetas KPI + bloque imagen/texto + cita editorial + CTA.',
    badge: 'Resultados',
    content: [
      byId('hero', {
        badge: 'Caso de estudio',
        title: 'Cómo mejoramos [proyecto] con resultados medibles',
        description: 'Resumen del reto técnico, la arquitectura aplicada y el impacto obtenido.',
        ctaLabel: 'Ver métricas →',
        ctaUrl: '#metricas',
      }),
      byId('stats', {
        v1: '+140%',
        l1: 'Velocidad de respuesta',
        v2: '-45%',
        l2: 'Tiempo de despliegue',
        v3: '99.9%',
        l3: 'Disponibilidad',
      }),
      byId('media-split', {
        tag: 'Arquitectura',
        title: 'La solución implementada',
        text: 'Explica aquí cómo se diseñó la solución, qué tecnologías se eligieron y por qué funcionó.',
      }),
      byId('quote', {
        quote: 'Medir el impacto real desde el primer día nos permitió iterar con confianza y reducir cuellos de botella.',
        author: '— Andrés Pérez',
      }),
      byId('cta', {
        title: '¿Quieres aplicar algo similar en tu proyecto?',
        description: 'Contáctame o revisa más proyectos en mi portafolio.',
        btnLabel: 'Hablemos →',
        btnUrl: 'https://perezandres30.github.io/Landing_Presentation/',
      }),
    ].join('\n\n'),
  },
  {
    id: 'comparativa',
    name: 'Comparativa / Análisis',
    description: 'Introducción + dos columnas lado a lado + aviso + cita de cierre.',
    badge: 'Análisis',
    content: [
      '## Contexto de la comparativa\n\nDescribe brevemente qué dos herramientas, enfoques o arquitecturas vas a contrastar en este artículo.',
      byId('two-col', {
        leftTitle: 'Opción A · Ventajas',
        leftText: 'Resume los puntos fuertes, casos ideales y facilidad de adopción de la primera alternativa.',
        rightTitle: 'Opción B · Ventajas',
        rightText: 'Resume en qué destaca la segunda alternativa y cuándo conviene elegirla.',
      }),
      byId('callout', {
        title: '⚖️ Veredicto rápido',
        body: 'Elige la Opción A si priorizas rapidez de entrega; elige la Opción B si necesitas mayor control a largo plazo.',
      }),
      byId('quote', {
        quote: 'La mejor herramienta no es la más popular, sino la que resuelve tu problema con menor fricción.',
        author: '— Equipo AnData',
      }),
    ].join('\n\n'),
  },
  {
    id: 'lanzamiento',
    name: 'Anuncio / Lanzamiento',
    description: 'Portada Hero + imagen destacada + métricas clave + botón de acción.',
    badge: 'Nuevo',
    content: [
      byId('hero', {
        badge: 'Nuevo lanzamiento',
        title: 'Presentamos [nombre del proyecto]',
        description: 'Conoce las novedades principales, el diseño y cómo empezar a usarlo hoy mismo.',
        ctaLabel: 'Probar ahora →',
        ctaUrl: '#novedades',
      }),
      byId('media-split', {
        tag: 'Vista general',
        title: 'Diseñado para ser rápido e intuitivo',
        text: 'Destaca aquí la característica principal del lanzamiento acompañada de una captura.',
      }),
      byId('stats', {
        v1: '100%',
        l1: 'Open Source',
        v2: '<1s',
        l2: 'Tiempo de carga',
        v3: 'v1.0',
        l3: 'Versión estable',
      }),
      byId('cta', {
        title: 'Pruébalo y cuéntanos qué te parece',
        description: 'Accede a la demo en vivo o revisa el código fuente completo.',
        btnLabel: 'Explorar proyecto →',
        btnUrl: 'https://github.com/PerezAndres30',
      }),
    ].join('\n\n'),
  },
];

export type FormBlock =
  | { kind: 'element'; template: PostTemplateDef; values: Record<string, string> }
  | { kind: 'text'; text: string };

/**
 * Divide `bodyMd` en bloques de formulario (elementos visuales y párrafos de texto)
 * para editarlos de forma amigable sin mostrar una consola oscura de código.
 */
export function splitMarkdownIntoFormBlocks(markdown: string): FormBlock[] {
  if (!markdown.trim()) return [];
  const blocks: FormBlock[] = [];
  const openRegex = /<div\s+class="(tpl-[^"]+)"[^>]*>/gi;
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = openRegex.exec(markdown)) !== null) {
    const startIdx = match.index;
    const tplClass = match[1].split(/\s+/)[0];
    const tpl = POST_TEMPLATES.find((t) => t.selector === `.${tplClass}`);
    if (!tpl) continue;

    // Find matching closing </div>
    let depth = 0;
    const tagRegex = /<\/?div\b[^>]*>/gi;
    tagRegex.lastIndex = startIdx;
    let tagMatch: RegExpExecArray | null;
    let endIdx = -1;
    while ((tagMatch = tagRegex.exec(markdown)) !== null) {
      if (tagMatch[0].toLowerCase().startsWith('</div')) {
        depth--;
        if (depth === 0) {
          endIdx = tagMatch.index + tagMatch[0].length;
          break;
        }
      } else {
        depth++;
      }
    }
    if (endIdx === -1) continue;

    const beforeText = markdown.slice(cursor, startIdx).trim();
    if (beforeText) {
      blocks.push({ kind: 'text', text: beforeText });
    }

    const rawHtml = markdown.slice(startIdx, endIdx);
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, 'text/html');
    const el = doc.body.firstElementChild;
    const values = el ? { ...tpl.defaults, ...tpl.extract(el) } : { ...tpl.defaults };
    blocks.push({ kind: 'element', template: tpl, values });

    cursor = endIdx;
    openRegex.lastIndex = endIdx;
  }

  const tail = markdown.slice(cursor).trim();
  if (tail) {
    blocks.push({ kind: 'text', text: tail });
  }
  return blocks;
}

export function joinFormBlocksToMarkdown(blocks: FormBlock[]): string {
  return blocks
    .map((b) => (b.kind === 'element' ? b.template.render(b.values) : b.text.trim()))
    .filter(Boolean)
    .join('\n\n');
}
