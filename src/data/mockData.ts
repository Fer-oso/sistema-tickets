import { Ticket, User } from "@/types";

// Mock users data
export const users: User[] = [
  {
    id: "user-1",
    name: "Juan Pérez",
    email: "juan@example.com",
    role: "admin",
    avatar: "https://ui-avatars.com/api/?name=Juan+Perez",
    department: "Tecnología",
    position: "Administrador de Sistemas"
  },
  {
    id: "user-2",
    name: "María López",
    email: "maria@example.com",
    role: "leader",
    avatar: "https://ui-avatars.com/api/?name=Maria+Lopez",
    department: "Desarrollo",
    position: "Líder de Equipo"
  },
  {
    id: "user-3",
    name: "Carlos Gómez",
    email: "carlos@example.com",
    role: "agent",
    avatar: "https://ui-avatars.com/api/?name=Carlos+Gomez",
    department: "Soporte",
    position: "Agente Senior"
  },
  {
    id: "user-4",
    name: "Ana Martínez",
    email: "ana@example.com",
    role: "agent",
    avatar: "https://ui-avatars.com/api/?name=Ana+Martinez",
    department: "QA",
    position: "Analista de Calidad"
  },
  {
    id: "user-5",
    name: "Roberto Sánchez",
    email: "roberto@example.com",
    role: "agent",
    avatar: "https://ui-avatars.com/api/?name=Roberto+Sanchez",
    department: "Desarrollo",
    position: "Desarrollador Frontend"
  },
  {
    id: "user-6",
    name: "Laura Díaz",
    email: "laura@example.com",
    role: "leader",
    avatar: "https://ui-avatars.com/api/?name=Laura+Diaz",
    department: "Diseño",
    position: "Líder UX/UI"
  },
];

// Mock tickets data
export const tickets: Ticket[] = [
  // General Task
  {
    id: "ticket-1",
    title: "Proyecto de Rediseño de la Plataforma",
    description: "Rediseño completo de la plataforma web para mejorar la experiencia del usuario y aumentar las conversiones. Incluye cambios en la arquitectura de información y diseño visual.",
    status: "in-progress",
    priority: "high",
    ticketType: "general",
    createdAt: new Date(2023, 6, 1).toISOString(),
    updatedAt: new Date(2023, 6, 10).toISOString(),
    createdBy: users[0], // Juan (admin)
    assignedTo: users[1], // María (leader)
    children: ["ticket-2", "ticket-3"],
    comments: [
      {
        id: "comment-1",
        content: "Iniciamos el proyecto con equipos de UX/UI y desarrollo.",
        createdAt: new Date(2023, 6, 1, 10, 0).toISOString(),
        user: users[0],
      },
    ],
    tags: ["redesign", "ux", "frontend"],
    estimatedTime: "120 horas",
    category: "Diseño"
  },
  // Subtasks (of General Task)
  {
    id: "ticket-2",
    title: "Rediseño Frontend",
    description: "Implementar nuevo diseño para la interfaz de usuario siguiendo el Design System actualizado.",
    status: "in-progress",
    priority: "high",
    ticketType: "subtask",
    parentId: "ticket-1",
    createdAt: new Date(2023, 6, 2).toISOString(),
    updatedAt: new Date(2023, 6, 9).toISOString(),
    createdBy: users[1], // María (leader)
    assignedTo: users[2], // Carlos (agent)
    children: ["ticket-5", "ticket-6"],
    comments: [
      {
        id: "comment-2",
        content: "Empezaremos con la página de inicio y el panel de control.",
        createdAt: new Date(2023, 6, 2, 14, 30).toISOString(),
        user: users[2],
      },
    ],
    tags: ["frontend", "ui", "react"],
    estimatedTime: "60 horas",
    category: "Frontend"
  },
  {
    id: "ticket-3",
    title: "Optimización Backend",
    description: "Optimizar el rendimiento y las consultas de la base de datos para mejorar los tiempos de respuesta.",
    status: "open",
    priority: "medium",
    ticketType: "subtask",
    parentId: "ticket-1",
    createdAt: new Date(2023, 6, 3).toISOString(),
    updatedAt: new Date(2023, 6, 3).toISOString(),
    createdBy: users[1], // María (leader)
    assignedTo: users[3], // Ana (agent)
    children: ["ticket-7", "ticket-8"],
    tags: ["backend", "performance", "database"],
    estimatedTime: "40 horas",
    category: "Backend"
  },
  // Another General Task
  {
    id: "ticket-4",
    title: "Implementación de Autenticación Biométrica",
    description: "Añadir opciones de autenticación por huella y reconocimiento facial para aumentar la seguridad y mejorar la experiencia de usuario.",
    status: "open",
    priority: "critical",
    ticketType: "general",
    createdAt: new Date(2023, 6, 11).toISOString(),
    updatedAt: new Date(2023, 6, 11).toISOString(),
    createdBy: users[0], // Juan (admin)
    assignedTo: undefined, // No asignado aún
    tags: ["security", "authentication", "biometrics"],
    estimatedTime: "80 horas",
    category: "Seguridad"
  },
  // Individual Tasks (of Subtask)
  {
    id: "ticket-5",
    title: "Diseño de Componentes UI",
    description: "Crear biblioteca de componentes reutilizables para la nueva interfaz siguiendo los patrones de Atomic Design.",
    status: "in-progress",
    priority: "medium",
    ticketType: "task",
    parentId: "ticket-2",
    createdAt: new Date(2023, 6, 5).toISOString(),
    updatedAt: new Date(2023, 6, 8).toISOString(),
    createdBy: users[2], // Carlos (agent)
    assignedTo: users[2], // Carlos (agent)
    tags: ["components", "design-system", "react"],
    estimatedTime: "30 horas",
    category: "Frontend"
  },
  {
    id: "ticket-6",
    title: "Implementación de Responsive Design",
    description: "Asegurar que la interfaz funcione en todos los tamaños de pantalla, desde móviles hasta escritorio.",
    status: "open",
    priority: "high",
    ticketType: "task",
    parentId: "ticket-2",
    createdAt: new Date(2023, 6, 6).toISOString(),
    updatedAt: new Date(2023, 6, 6).toISOString(),
    createdBy: users[2], // Carlos (agent)
    assignedTo: users[2], // Carlos (agent)
    tags: ["responsive", "mobile", "css"],
    estimatedTime: "25 horas",
    category: "Frontend"
  },
  {
    id: "ticket-7",
    title: "Optimización de Consultas SQL",
    description: "Mejorar el rendimiento de las consultas en el módulo de reportes para reducir tiempos de carga.",
    status: "resolved",
    priority: "high",
    ticketType: "task",
    parentId: "ticket-3",
    createdAt: new Date(2023, 6, 5).toISOString(),
    updatedAt: new Date(2023, 6, 7).toISOString(),
    createdBy: users[3], // Ana (agent)
    assignedTo: users[3], // Ana (agent)
    comments: [
      {
        id: "comment-3",
        content: "He identificado varias consultas que pueden ser optimizadas con índices adicionales.",
        createdAt: new Date(2023, 6, 5, 16, 45).toISOString(),
        user: users[3],
      },
      {
        id: "comment-4",
        content: "Se ha implementado la solución, favor de verificar. Hemos reducido el tiempo de respuesta en un 60%.",
        createdAt: new Date(2023, 6, 7, 11, 20).toISOString(),
        user: users[3],
      },
    ],
    tags: ["sql", "optimization", "indices"],
    estimatedTime: "20 horas",
    category: "Backend"
  },
  {
    id: "ticket-8",
    title: "Implementación de Caché",
    description: "Añadir capa de caché para mejorar los tiempos de respuesta en consultas frecuentes.",
    status: "closed",
    priority: "low",
    ticketType: "task",
    parentId: "ticket-3",
    createdAt: new Date(2023, 5, 28).toISOString(),
    updatedAt: new Date(2023, 6, 2).toISOString(),
    createdBy: users[3], // Ana (agent)
    assignedTo: users[3], // Ana (agent)
    tags: ["cache", "redis", "performance"],
    estimatedTime: "15 horas",
    category: "Backend"
  },
  // Nuevos tickets
  {
    id: "ticket-9",
    title: "Módulo de Estadísticas Avanzadas",
    description: "Desarrollo de un nuevo módulo para visualización de estadísticas avanzadas con gráficos interactivos.",
    status: "open",
    priority: "medium",
    ticketType: "general",
    createdAt: new Date(2023, 7, 1).toISOString(),
    updatedAt: new Date(2023, 7, 1).toISOString(),
    createdBy: users[0], // Juan (admin)
    assignedTo: users[5], // Roberto (agent)
    tags: ["analytics", "charts", "dashboard"],
    estimatedTime: "50 horas",
    category: "Frontend"
  },
  {
    id: "ticket-10",
    title: "Actualización de API REST",
    description: "Actualizar la API REST a la versión 2.0 con nuevos endpoints y documentación actualizada.",
    status: "in-progress",
    priority: "high",
    ticketType: "general",
    createdAt: new Date(2023, 6, 25).toISOString(),
    updatedAt: new Date(2023, 7, 2).toISOString(),
    createdBy: users[1], // María (leader)
    assignedTo: users[5], // Laura (leader)
    tags: ["api", "rest", "documentation"],
    estimatedTime: "70 horas",
    category: "Backend"
  },
  {
    id: "ticket-11",
    title: "Integración con Pasarela de Pago",
    description: "Implementar integración con nueva pasarela de pago para procesar transacciones internacionales.",
    status: "open",
    priority: "critical",
    ticketType: "general",
    createdAt: new Date(2023, 7, 3).toISOString(),
    updatedAt: new Date(2023, 7, 3).toISOString(),
    createdBy: users[0], // Juan (admin)
    assignedTo: users[4], // Roberto (agent)
    tags: ["payment", "integration", "api"],
    estimatedTime: "40 horas",
    category: "Integración"
  },
  {
    id: "ticket-12",
    title: "Optimización de Imágenes",
    description: "Implementar sistema de optimización automática de imágenes para mejorar tiempos de carga.",
    status: "open",
    priority: "medium",
    ticketType: "general",
    createdAt: new Date(2023, 7, 4).toISOString(),
    updatedAt: new Date(2023, 7, 4).toISOString(),
    createdBy: users[5], // Laura (leader)
    assignedTo: users[4], // Roberto (agent)
    tags: ["images", "performance", "optimization"],
    estimatedTime: "25 horas",
    category: "Frontend"
  }
];