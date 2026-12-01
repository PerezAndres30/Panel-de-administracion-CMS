import React, { useState } from 'react';
import {
  Sparkles,
  Layout,
  Terminal,
  BarChart3,
  Quote,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  X,
  PlusCircle,
  FileCode2,
  Columns3
} from 'lucide-react';

interface TemplateItem {
  id: string;
  name: string;
  category: 'destacados' | 'alertas' | 'columnas' | 'codigo' | 'metricas';
  icon: React.ReactNode;
  description: string;
  previewTitle: string;
  html: string;
}

const TEMPLATES: TemplateItem[] = [
  {
    id: 'hero-banner',
    name: 'Banner Destacado (Hero CTA)',
    category: 'destacados',
    icon: <Sparkles size={18} color="#ff7a59" />,
    description: 'Tarjeta con gradiente oscuro, insignia destacada, título grande y botón de llamada a la acción.',
    previewTitle: 'Llamada a la acción visual',
    html: `<div style="background: linear-gradient(135deg, #2a2437 0%, #3d344f 100%); border-radius: 1.5rem; padding: 2.5rem 2rem; color: #ffffff; margin: 2rem 0; box-shadow: 0 15px 35px -10px rgba(42, 36, 55, 0.2); position: relative; overflow: hidden;">
  <div style="display: inline-block; background: rgba(255, 122, 89, 0.2); border: 1px solid #ff7a59; color: #ff7a59; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; padding: 0.25rem 0.75rem; border-radius: 9999px; margin-bottom: 1rem;">
    ✨ Destacado Especial
  </div>
  <h2 style="color: #ffffff; font-size: 1.85rem; font-weight: 800; margin: 0 0 0.75rem; letter-spacing: -0.02em;">
    Título Impactante del Recurso o Tema
  </h2>
  <p style="color: #e2dbe8; font-size: 1.05rem; line-height: 1.6; margin: 0 0 1.5rem; max-width: 620px;">
    Describe aquí la idea central, el lanzamiento o la guía clave que quieres que tus lectores recuerden y exploren.
  </p>
  <a href="https://github.com/PerezAndres30" target="_blank" rel="noopener" style="display: inline-flex; align-items: center; gap: 0.5rem; background: #ff7a59; color: #ffffff; font-weight: 700; text-decoration: none; padding: 0.75rem 1.5rem; border-radius: 0.75rem; box-shadow: 0 4px 14px rgba(255, 122, 89, 0.4); font-size: 0.95rem;">
    Explorar Proyecto en GitHub ↗
  </a>
</div>`,
  },
  {
    id: 'callout-tip',
    name: 'Caja de Consejo / Tip',
    category: 'alertas',
    icon: <Lightbulb size={18} color="#b8400f" />,
    description: 'Fondo melocotón cálido con icono de bombilla para trucos y recomendaciones profesionales.',
    previewTitle: 'Consejo profesional',
    html: `<div style="background: #fdebd8; border: 1.5px solid #fed7aa; border-radius: 1rem; padding: 1.25rem 1.5rem; margin: 1.75rem 0; display: flex; gap: 1rem; align-items: flex-start;">
  <span style="font-size: 1.6rem; line-height: 1; flex-shrink: 0;">💡</span>
  <div>
    <div style="font-weight: 800; color: #b8400f; font-size: 1rem; margin-bottom: 0.35rem;">
      Consejo Profesional
    </div>
    <div style="color: #2a2437; font-size: 0.95rem; line-height: 1.6;">
      Escribe aquí tu recomendación o truco práctico. Este tipo de resaltados rompen la monotonía de la lectura y capturan la atención.
    </div>
  </div>
</div>`,
  },
  {
    id: 'callout-success',
    name: 'Buena Práctica / Éxito',
    category: 'alertas',
    icon: <CheckCircle2 size={18} color="#0f6b60" />,
    description: 'Fondo menta suave con check verde para resaltar estándares recomendados y soluciones válidas.',
    previewTitle: 'Práctica recomendada',
    html: `<div style="background: #dcf3ee; border: 1.5px solid #b7e8de; border-radius: 1rem; padding: 1.25rem 1.5rem; margin: 1.75rem 0; display: flex; gap: 1rem; align-items: flex-start;">
  <span style="font-size: 1.6rem; line-height: 1; flex-shrink: 0;">✅</span>
  <div>
    <div style="font-weight: 800; color: #0f6b60; font-size: 1rem; margin-bottom: 0.35rem;">
      Buena Práctica Recomendada
    </div>
    <div style="color: #2a2437; font-size: 0.95rem; line-height: 1.6;">
      Utiliza siempre variables de entorno para las credenciales sensibles en lugar de escribirlas directamente en el código.
    </div>
  </div>
</div>`,
  },
  {
    id: 'callout-warning',
    name: 'Advertencia / Atención',
    category: 'alertas',
    icon: <AlertTriangle size={18} color="#92400e" />,
    description: 'Fondo ámbar cálido para advertir al lector sobre errores comunes, precauciones o puntos críticos.',
    previewTitle: 'Punto crítico',
    html: `<div style="background: #fef3c7; border: 1.5px solid #fde68a; border-radius: 1rem; padding: 1.25rem 1.5rem; margin: 1.75rem 0; display: flex; gap: 1rem; align-items: flex-start;">
  <span style="font-size: 1.6rem; line-height: 1; flex-shrink: 0;">⚠️</span>
  <div>
    <div style="font-weight: 800; color: #92400e; font-size: 1rem; margin-bottom: 0.35rem;">
      Atención / Punto Crítico
    </div>
    <div style="color: #2a2437; font-size: 0.95rem; line-height: 1.6;">
      Antes de ejecutar esta migración en producción, asegúrate de haber realizado un respaldo completo de la base de datos.
    </div>
  </div>
</div>`,
  },
  {
    id: 'grid-comparison',
    name: 'Comparativa de 2 Tarjetas',
    category: 'columnas',
    icon: <Columns3 size={18} color="#ff7a59" />,
    description: 'Dos columnas lado a lado para comparar tecnologías, arquitecturas o pros y contras.',
    previewTitle: 'Comparativa lado a lado',
    html: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem; margin: 2rem 0;">
  <div style="background: #ffffff; border: 1.5px solid #b7e8de; border-radius: 1.25rem; padding: 1.5rem; box-shadow: 0 4px 15px rgba(42, 36, 55, 0.04);">
    <div style="display: inline-block; background: #dcf3ee; color: #0f6b60; font-weight: 800; font-size: 0.75rem; text-transform: uppercase; padding: 0.2rem 0.65rem; border-radius: 9999px; margin-bottom: 0.75rem;">
      Opción A · Ventajas
    </div>
    <h3 style="color: #2a2437; font-size: 1.25rem; font-weight: 800; margin: 0 0 0.5rem;">Arquitectura Serverless</h3>
    <p style="color: #5e566e; font-size: 0.9rem; line-height: 1.5; margin: 0 0 1rem;">Escala automáticamente sin costo fijo de servidores o procesos inactivos.</p>
    <ul style="padding-left: 1.2rem; margin: 0; color: #2a2437; font-size: 0.9rem; line-height: 1.6;">
      <li>Costo cero en reposo</li>
      <li>Mantenimiento cero de SO</li>
      <li>Despliegues inmediatos</li>
    </ul>
  </div>

  <div style="background: #ffffff; border: 1.5px solid #fed7aa; border-radius: 1.25rem; padding: 1.5rem; box-shadow: 0 4px 15px rgba(42, 36, 55, 0.04);">
    <div style="display: inline-block; background: #fdebd8; color: #b8400f; font-weight: 800; font-size: 0.75rem; text-transform: uppercase; padding: 0.2rem 0.65rem; border-radius: 9999px; margin-bottom: 0.75rem;">
      Opción B · Ventajas
    </div>
    <h3 style="color: #2a2437; font-size: 1.25rem; font-weight: 800; margin: 0 0 0.5rem;">Servidor VPS Dedicado</h3>
    <p style="color: #5e566e; font-size: 0.9rem; line-height: 1.5; margin: 0 0 1rem;">Control absoluto sobre kernel, memoria RAM y procesos en background persistentes.</p>
    <ul style="padding-left: 1.2rem; margin: 0; color: #2a2437; font-size: 0.9rem; line-height: 1.6;">
      <li>Sin tiempos de arranque en frío (Cold starts)</li>
      <li>Control granular del hardware</li>
      <li>Coste predecible a alto tráfico</li>
    </ul>
  </div>
</div>`,
  },
  {
    id: 'timeline-steps',
    name: 'Guía Paso a Paso (Línea de Tiempo)',
    category: 'destacados',
    icon: <Layout size={18} color="#2a2437" />,
    description: 'Pasos numerados (1, 2, 3) con círculos de colores y conector vertical para tutoriales claros.',
    previewTitle: 'Proceso secuencial',
    html: `<div style="margin: 2rem 0; padding-left: 1rem; border-left: 3px solid #ff7a59;">
  <div style="position: relative; margin-bottom: 2rem;">
    <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
      <span style="background: #ff7a59; color: #ffffff; font-weight: 800; font-size: 0.85rem; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">1</span>
      <h3 style="margin: 0; color: #2a2437; font-size: 1.2rem; font-weight: 800;">Configurar el Entorno Inicial</h3>
    </div>
    <div style="padding-left: 2.2rem; color: #5e566e; font-size: 0.95rem; line-height: 1.6;">
      Clona el repositorio oficial y asegúrate de contar con Node.js 20+ y Docker instalados en tu máquina local.
    </div>
  </div>

  <div style="position: relative; margin-bottom: 2rem;">
    <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
      <span style="background: #2a2437; color: #ffffff; font-weight: 800; font-size: 0.85rem; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">2</span>
      <h3 style="margin: 0; color: #2a2437; font-size: 1.2rem; font-weight: 800;">Construir y Levantar Contenedores</h3>
    </div>
    <div style="padding-left: 2.2rem; color: #5e566e; font-size: 0.95rem; line-height: 1.6;">
      Ejecuta <code>docker compose up -d</code> para inicializar la base de datos PostgreSQL, MongoDB y los microservicios.
    </div>
  </div>

  <div style="position: relative;">
    <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
      <span style="background: #0f6b60; color: #ffffff; font-weight: 800; font-size: 0.85rem; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">3</span>
      <h3 style="margin: 0; color: #2a2437; font-size: 1.2rem; font-weight: 800;">Validación y Pruebas en Vivo</h3>
    </div>
    <div style="padding-left: 2.2rem; color: #5e566e; font-size: 0.95rem; line-height: 1.6;">
      Visita <code>http://localhost:8000/docs</code> para verificar que los endpoints de la API respondan con código HTTP 200.
    </div>
  </div>
</div>`,
  },
  {
    id: 'terminal-mac',
    name: 'Ventana de Terminal Estilo Mac',
    category: 'codigo',
    icon: <Terminal size={18} color="#2a2437" />,
    description: 'Bloque de código oscuro con los 3 botones circulares de macOS y cabecera de archivo.',
    previewTitle: 'Ventana de consola macOS',
    html: `<div style="background: #2a2437; border-radius: 1rem; overflow: hidden; margin: 2rem 0; box-shadow: 0 15px 35px -10px rgba(42, 36, 55, 0.3); border: 1px solid rgba(255, 255, 255, 0.1);">
  <div style="background: rgba(255, 255, 255, 0.05); padding: 0.65rem 1rem; display: flex; align-items: center; border-bottom: 1px solid rgba(255, 255, 255, 0.08);">
    <div style="display: flex; gap: 0.45rem;">
      <span style="width: 11px; height: 11px; border-radius: 50%; background: #ff5f56; display: inline-block;"></span>
      <span style="width: 11px; height: 11px; border-radius: 50%; background: #ffbd2e; display: inline-block;"></span>
      <span style="width: 11px; height: 11px; border-radius: 50%; background: #27c93f; display: inline-block;"></span>
    </div>
    <div style="margin: 0 auto; color: #c4bccc; font-size: 0.75rem; font-family: monospace; font-weight: 600;">
      terminal — deploy-prod.sh
    </div>
  </div>
  <pre style="margin: 0; padding: 1.25rem; background: transparent; color: #fff7ed; font-family: monospace; font-size: 0.9rem; line-height: 1.6; overflow-x: auto;"><code><span style="color: #ff7a59;">$</span> git checkout main
<span style="color: #ff7a59;">$</span> docker compose build --no-cache
<span style="color: #ff7a59;">$</span> docker compose up -d
<span style="color: #34d399;">✔ [1/3] Container database started</span>
<span style="color: #34d399;">✔ [2/3] Container api-gateway started</span>
<span style="color: #34d399;">✔ [3/3] Deployment complete! (0.84s)</span></code></pre>
</div>`,
  },
  {
    id: 'stats-block',
    name: 'Bloque de Grandes Números (Métricas)',
    category: 'metricas',
    icon: <BarChart3 size={18} color="#ff7a59" />,
    description: 'Tres tarjetas de impacto numérico para mostrar rendimiento, uptime, o resultados de pruebas.',
    previewTitle: 'Indicadores clave',
    html: `<div style="background: #ffffff; border: 1.5px solid #f0dcc8; border-radius: 1.25rem; padding: 2rem 1.5rem; margin: 2rem 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1.5rem; text-align: center; box-shadow: 0 4px 20px rgba(42, 36, 55, 0.04);">
  <div>
    <div style="font-size: 2.75rem; font-weight: 800; color: #ff7a59; line-height: 1;">99.9%</div>
    <div style="font-weight: 700; color: #2a2437; font-size: 0.95rem; margin-top: 0.4rem;">Disponibilidad (SLA)</div>
    <div style="color: #5e566e; font-size: 0.78rem;">En producción 24/7</div>
  </div>
  <div>
    <div style="font-size: 2.75rem; font-weight: 800; color: #0f6b60; line-height: 1;">&lt;45ms</div>
    <div style="font-weight: 700; color: #2a2437; font-size: 0.95rem; margin-top: 0.4rem;">Tiempo de Respuesta</div>
    <div style="color: #5e566e; font-size: 0.78rem;">Latencia promedio global</div>
  </div>
  <div>
    <div style="font-size: 2.75rem; font-weight: 800; color: #2a2437; line-height: 1;">10x</div>
    <div style="font-weight: 700; color: #2a2437; font-size: 0.95rem; margin-top: 0.4rem;">Mayor Eficiencia</div>
    <div style="color: #5e566e; font-size: 0.78rem;">Reducción de consumo CPU</div>
  </div>
</div>`,
  },
  {
    id: 'pull-quote',
    name: 'Cita Editorial con Autor',
    category: 'destacados',
    icon: <Quote size={18} color="#b8400f" />,
    description: 'Cita con comillas gigantes, texto estilizado, avatar del autor y subtítulo profesional.',
    previewTitle: 'Cita de impacto editorial',
    html: `<div style="background: #fdebd8; border: 1px solid #fed7aa; border-radius: 1.25rem; padding: 2rem; margin: 2.5rem 0; position: relative;">
  <span style="font-size: 4rem; line-height: 1; color: #ff7a59; position: absolute; top: -10px; left: 20px; font-family: serif; opacity: 0.4;">“</span>
  <p style="font-size: 1.2rem; font-style: italic; color: #2a2437; line-height: 1.6; margin: 0 0 1.25rem; font-weight: 500; padding-left: 0.5rem;">
    La simplicidad no es la falta de características, sino la claridad con la que resuelves el problema fundamental.
  </p>
  <div style="display: flex; align-items: center; gap: 0.85rem; padding-left: 0.5rem;">
    <div style="width: 42px; height: 42px; border-radius: 50%; background: #2a2437; color: #ffffff; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.9rem; border: 2px solid #ff7a59; flex-shrink: 0;">
      AP
    </div>
    <div>
      <div style="font-weight: 700; color: #2a2437; font-size: 0.95rem;">Andrés Pérez</div>
      <div style="color: #b8400f; font-size: 0.78rem; font-weight: 600;">Ingeniero de Software & Creador de AnData</div>
    </div>
  </div>
</div>`,
  },
  {
    id: 'checklist-summary',
    name: 'Tarjeta de Conclusión / Checklist',
    category: 'destacados',
    icon: <CheckCircle2 size={18} color="#0f6b60" />,
    description: 'Resumen final con viñetas de verificación para consolidar los aprendizajes del post.',
    previewTitle: 'Resumen y conclusiones',
    html: `<div style="background: #ffffff; border: 2px solid #f0dcc8; border-radius: 1.25rem; padding: 1.75rem; margin: 2rem 0; box-shadow: 0 4px 20px rgba(42, 36, 55, 0.04);">
  <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem;">
    <span style="font-size: 1.3rem;">🎯</span>
    <h3 style="margin: 0; color: #2a2437; font-size: 1.25rem; font-weight: 800;">Puntos Clave para Llevar a Casa</h3>
  </div>
  <div style="display: flex; flex-direction: column; gap: 0.75rem;">
    <div style="display: flex; gap: 0.6rem; align-items: flex-start; color: #2a2437; font-size: 0.95rem; line-height: 1.5;">
      <span style="color: #0f6b60; font-weight: 800;">✔</span>
      <span><strong>Arquitectura desacoplada:</strong> Separar el CMS del frontend estático genera velocidad extrema y máxima seguridad.</span>
    </div>
    <div style="display: flex; gap: 0.6rem; align-items: flex-start; color: #2a2437; font-size: 0.95rem; line-height: 1.5;">
      <span style="color: #0f6b60; font-weight: 800;">✔</span>
      <span><strong>Métricas en tiempo real:</strong> Mongo + GraphQL permite registrar sesiones sin saturar la base relacional principal.</span>
    </div>
    <div style="display: flex; gap: 0.6rem; align-items: flex-start; color: #2a2437; font-size: 0.95rem; line-height: 1.5;">
      <span style="color: #0f6b60; font-weight: 800;">✔</span>
      <span><strong>Identidad unificada:</strong> Usar la misma paleta cálida (crema, ciruela y coral) refuerza la marca personal en todos los puntos de contacto.</span>
    </div>
  </div>
</div>`,
  },
  {
    id: 'full-article',
    name: 'Plantilla de Artículo Completo',
    category: 'destacados',
    icon: <FileCode2 size={18} color="#ff7a59" />,
    description: 'Estructura editorial completa lista para redactar: Banner, introducción, pasos, código Mac y conclusión.',
    previewTitle: 'Post estructurado completo',
    html: `<div style="background: linear-gradient(135deg, #2a2437 0%, #3d344f 100%); border-radius: 1.5rem; padding: 2.25rem 2rem; color: #ffffff; margin-bottom: 2rem;">
  <div style="display: inline-block; background: rgba(255, 122, 89, 0.2); border: 1px solid #ff7a59; color: #ff7a59; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; padding: 0.2rem 0.65rem; border-radius: 9999px; margin-bottom: 0.85rem;">
    Guía Práctica · Arquitectura
  </div>
  <h2 style="color: #ffffff; font-size: 1.85rem; font-weight: 800; margin: 0 0 0.5rem;">
    Cómo Diseñar Sistemas Modernos de Alta Velocidad
  </h2>
  <p style="color: #e2dbe8; font-size: 1rem; line-height: 1.6; margin: 0;">
    Una aproximación práctica para desplegar microservicios eficientes manteniendo una experiencia visual cálida y profesional.
  </p>
</div>

<p>En este artículo exploraremos las decisiones clave para construir un sistema moderno y robusto. La clave reside en desacoplar las responsabilidades.</p>

<div style="background: #fdebd8; border: 1.5px solid #fed7aa; border-radius: 1rem; padding: 1.25rem 1.5rem; margin: 1.75rem 0; display: flex; gap: 1rem; align-items: flex-start;">
  <span style="font-size: 1.6rem; line-height: 1; flex-shrink: 0;">💡</span>
  <div>
    <div style="font-weight: 800; color: #b8400f; font-size: 1rem; margin-bottom: 0.35rem;">Prerrequisito Esencial</div>
    <div style="color: #2a2437; font-size: 0.95rem; line-height: 1.6;">Asegúrate de contar con tus contenedores de Docker activos y tus variables de entorno configuradas antes de iniciar.</div>
  </div>
</div>

<h2>Paso a Paso del Despliegue</h2>

<div style="margin: 2rem 0; padding-left: 1rem; border-left: 3px solid #ff7a59;">
  <div style="position: relative; margin-bottom: 1.75rem;">
    <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.4rem;">
      <span style="background: #ff7a59; color: #ffffff; font-weight: 800; font-size: 0.85rem; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">1</span>
      <h3 style="margin: 0; color: #2a2437; font-size: 1.15rem; font-weight: 800;">Inicializar el Servicio</h3>
    </div>
    <div style="padding-left: 2.2rem; color: #5e566e; font-size: 0.95rem;">Compila la imagen y arranca los procesos principales.</div>
  </div>
  <div style="position: relative;">
    <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.4rem;">
      <span style="background: #0f6b60; color: #ffffff; font-weight: 800; font-size: 0.85rem; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">2</span>
      <h3 style="margin: 0; color: #2a2437; font-size: 1.15rem; font-weight: 800;">Verificar Métricas y Tráfico</h3>
    </div>
    <div style="padding-left: 2.2rem; color: #5e566e; font-size: 0.95rem;">Monitorea los registros de visitas en tiempo real.</div>
  </div>
</div>

<div style="background: #ffffff; border: 2px solid #f0dcc8; border-radius: 1.25rem; padding: 1.75rem; margin: 2rem 0;">
  <div style="font-weight: 800; color: #2a2437; font-size: 1.15rem; margin-bottom: 0.75rem;">🎯 Conclusiones</div>
  <p style="color: #5e566e; margin: 0; line-height: 1.6;">La combinación de herramientas modernas nos permite alcanzar velocidad, elegancia y escalabilidad sin complicaciones.</p>
</div>`,
  },
];

interface Props {
  onInsert: (snippet: string) => void;
  onClose: () => void;
}

export const TemplatesModal: React.FC<Props> = ({ onInsert, onClose }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('todas');
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateItem>(TEMPLATES[0]);

  const filtered = selectedCategory === 'todas'
    ? TEMPLATES
    : TEMPLATES.filter((t) => t.category === selectedCategory);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(42, 36, 55, 0.7)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1100,
        padding: '1.25rem',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #f0dcc8',
          borderRadius: '1.5rem',
          width: '100%',
          maxWidth: '920px',
          height: '85vh',
          maxHeight: '740px',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 60px -15px rgba(42, 36, 55, 0.25)',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '1.25rem 1.75rem',
            borderBottom: '1px solid #f0dcc8',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#fffbf7',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '0.65rem',
                background: '#fdebd8',
                color: '#b8400f',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sparkles size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#2a2437' }}>
                Plantillas Visuales y Formas Especiales
              </h3>
              <p style={{ margin: '0.15rem 0 0', fontSize: '0.825rem', color: '#5e566e' }}>
                Inserta bloques con diseños que el editor de texto estándar no puede crear por sí solo
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: '#fdebd8',
              border: '1px solid #fed7aa',
              borderRadius: '0.5rem',
              color: '#2a2437',
              cursor: 'pointer',
              padding: '0.45rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div
          style={{
            padding: '0.75rem 1.75rem',
            borderBottom: '1px solid #f0dcc8',
            display: 'flex',
            gap: '0.5rem',
            background: '#ffffff',
            flexWrap: 'wrap',
          }}
        >
          {[
            { id: 'todas', label: 'Todas las plantillas' },
            { id: 'destacados', label: '🌟 Destacados & CTA' },
            { id: 'alertas', label: '💡 Cajas de Aviso' },
            { id: 'columnas', label: '🃏 Comparativas & Grids' },
            { id: 'codigo', label: '💻 Ventanas de Terminal' },
            { id: 'metricas', label: '📊 Grandes Números' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              style={{
                background: selectedCategory === cat.id ? '#ff7a59' : '#fffbf7',
                color: selectedCategory === cat.id ? '#ffffff' : '#5e566e',
                border: selectedCategory === cat.id ? '1px solid #ff7a59' : '1px solid #f0dcc8',
                borderRadius: '0.5rem',
                padding: '0.4rem 0.8rem',
                fontSize: '0.825rem',
                fontWeight: selectedCategory === cat.id ? 700 : 500,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Modal Body: Left List + Right Live Preview */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Left Column: Template Cards List */}
          <div
            style={{
              width: '340px',
              borderRight: '1px solid #f0dcc8',
              overflowY: 'auto',
              padding: '1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.6rem',
              background: '#fffbf7',
              flexShrink: 0,
            }}
          >
            {filtered.map((tpl) => {
              const isSelected = selectedTemplate.id === tpl.id;
              return (
                <div
                  key={tpl.id}
                  onClick={() => setSelectedTemplate(tpl)}
                  style={{
                    background: isSelected ? '#ffffff' : '#fffbf7',
                    border: isSelected ? '2px solid #ff7a59' : '1px solid #f0dcc8',
                    borderRadius: '0.85rem',
                    padding: '0.85rem 1rem',
                    cursor: 'pointer',
                    boxShadow: isSelected ? '0 4px 14px rgba(255, 122, 89, 0.15)' : 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                    {tpl.icon}
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: isSelected ? '#2a2437' : '#2a2437' }}>
                      {tpl.name}
                    </div>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.78rem', color: '#5e566e', lineHeight: 1.4 }}>
                    {tpl.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Right Column: Live Interactive Preview */}
          <div
            style={{
              flex: 1,
              padding: '1.75rem',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              background: '#ffffff',
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 800, color: '#ff7a59', letterSpacing: '0.06em' }}>
                  Previsualización en vivo
                </span>
                <span style={{ fontSize: '0.8rem', color: '#5e566e' }}>
                  Renderiza idéntico en el blog público
                </span>
              </div>

              {/* Rendered HTML Preview Box */}
              <div
                style={{
                  background: '#fff7ed',
                  border: '1px solid #f0dcc8',
                  borderRadius: '1rem',
                  padding: '1.5rem',
                  maxHeight: '380px',
                  overflowY: 'auto',
                }}
                dangerouslySetInnerHTML={{ __html: selectedTemplate.html }}
              />
            </div>

            {/* Bottom Insert Action */}
            <div
              style={{
                marginTop: '1.5rem',
                paddingTop: '1rem',
                borderTop: '1px solid #f0dcc8',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ fontSize: '0.85rem', color: '#5e566e' }}>
                Inserta esta forma en la posición del cursor en tu artículo.
              </div>
              <button
                type="button"
                onClick={() => {
                  onInsert(selectedTemplate.html);
                  onClose();
                }}
                style={{
                  background: 'linear-gradient(135deg, #ff7a59 0%, #ff6440 100%)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '0.75rem',
                  padding: '0.75rem 1.5rem',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  boxShadow: '0 4px 14px rgba(255, 122, 89, 0.35)',
                }}
              >
                <PlusCircle size={18} /> Insertar en el artículo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
