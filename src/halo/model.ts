export type Entry = {
  id: string;
  question: string;
  answer: string;
  aliases: string;
  icon: string;
};
export type Language = "en" | "el" | "es";
export type Profile = {
  greeting: string;
  fallback: string;
  entries: Entry[];
  starters: string[];
};
export type Project = {
  id: string;
  business: string;
  name: string;
  avatar: string;
  color: string;
  rounded: boolean;
  position: "left" | "right";
  branding: boolean;
  language: Language;
  profiles: Record<Language, Profile>;
  saveHistory: boolean;
};
export type Exchange = {
  q: string;
  a: string;
  topic: string;
  matched: boolean;
  time: number;
};
export type Thread = { id: string; language: Language; turns: Exchange[] };
export type Workspace = {
  project: Project;
  threads: Thread[];
  exported: boolean;
};
export type StudioData = { active: string; spaces: Workspace[] };
export const languages = { en: "English", el: "Ελληνικά", es: "Español" };
export const colors = [
  "#6746ec",
  "#215dd9",
  "#0d796e",
  "#b53a74",
  "#c54821",
  "#202536",
];
export const iconNames = [
  "package",
  "truck",
  "return",
  "message",
  "calendar",
  "clock",
  "card",
];
export const templates = {
  shop: "Online store",
  services: "Professional services",
  software: "Software",
  blank: "Start from scratch",
};
export type Kind = keyof typeof templates;
export const uid = () => crypto.randomUUID();
const intro = {
  en: [
    "Hi there! 👋 How can I help you today?",
    "I don’t have an answer for that yet. Try another question or contact our team directly.",
  ],
  el: [
    "Γεια σου! 👋 Πώς μπορώ να βοηθήσω σήμερα;",
    "Δεν έχω ακόμα απάντηση για αυτό. Δοκίμασε άλλη ερώτηση ή επικοινώνησε με την ομάδα μας.",
  ],
  es: [
    "¡Hola! 👋 ¿Cómo puedo ayudarte hoy?",
    "Aún no tengo una respuesta para eso. Prueba otra pregunta o contacta con nuestro equipo.",
  ],
};
const sample: Record<Exclude<Kind, "blank">, Record<Language, string[][]>> = {
  shop: {
    en: [
      [
        "package",
        "Track my order",
        "Open the tracking link in your shipping confirmation email. It can take up to 24 hours for the first update to appear.",
        "where is my order,order status,track package,where is my parcel,tracking number,order tracking,where is my package",
      ],
      [
        "truck",
        "Shipping & delivery",
        "Standard delivery takes 3–5 business days. Express delivery takes 1–2 business days. You’ll see the cost at checkout.",
        "how long does shipping take,when will my parcel arrive,when will my package arrive,delivery time,shipping cost,how fast,shipping options,when will my order arrive,how much is delivery,shipping",
      ],
      [
        "return",
        "Returns & exchanges",
        "Unused items in their original packaging can be returned or exchanged within 30 days of delivery. Reply to your order email to start a return.",
        "return an item,return my order,refund,exchange,return policy,can I send it back,returns,how do I get my money back",
      ],
      [
        "message",
        "How can I contact support?",
        "Reply to your order confirmation email and the support team will get back to you within one business day.",
        "human,customer service,speak to someone,help desk,contact,agent,talk to a person",
      ],
      [
        "card",
        "Which payment methods do you accept?",
        "You can pay by credit or debit card at checkout.",
        "pay,payment options,payments,credit cards",
      ],
    ],
    el: [
      [
        "package",
        "Πού είναι η παραγγελία μου;",
        "Άνοιξε τον σύνδεσμο στο email επιβεβαίωσης αποστολής. Η πρώτη ενημέρωση μπορεί να χρειαστεί έως 24 ώρες.",
        "εντοπισμός,παρακολούθηση παραγγελίας,δέμα,αριθμός αποστολής",
      ],
      [
        "truck",
        "Αποστολή και παράδοση",
        "Η απλή αποστολή διαρκεί 3–5 εργάσιμες ημέρες και η γρήγορη 1–2. Το κόστος εμφανίζεται στο ταμείο.",
        "μεταφορικά,κόστος αποστολής,πότε θα παραλάβω,πόσες μέρες,χρόνος παράδοσης,αποστολή",
      ],
      [
        "return",
        "Επιστροφές και αλλαγές",
        "Μπορείς να επιστρέψεις ή να αλλάξεις αχρησιμοποίητα προϊόντα στην αρχική συσκευασία εντός 30 ημερών. Απάντησε στο email παραγγελίας για να ξεκινήσεις.",
        "πολιτική επιστροφών,επιστροφή χρημάτων,αλλαγή,επιστροφή,επιστροφές",
      ],
      [
        "message",
        "Πώς επικοινωνώ με την υποστήριξη;",
        "Απάντησε στο email επιβεβαίωσης της παραγγελίας σου. Η ομάδα θα απαντήσει εντός μίας εργάσιμης ημέρας.",
        "εκπρόσωπος,επικοινωνία,εξυπηρέτηση,άνθρωπος",
      ],
      [
        "card",
        "Πώς μπορώ να πληρώσω;",
        "Μπορείς να πληρώσεις με χρεωστική ή πιστωτική κάρτα στο ταμείο.",
        "πληρωμές,τρόποι πληρωμής,κάρτα",
      ],
    ],
    es: [
      [
        "package",
        "Rastrear mi pedido",
        "Abre el enlace de seguimiento del correo de confirmación de envío. La primera actualización puede tardar hasta 24 horas.",
        "dónde está mi pedido,estado del pedido,seguimiento,paquete",
      ],
      [
        "truck",
        "Envíos y entregas",
        "La entrega estándar tarda de 3 a 5 días laborables y la exprés de 1 a 2. El precio aparece al pagar.",
        "cuánto tarda el envío,gastos de envío,entrega,envío",
      ],
      [
        "return",
        "Cambios y devoluciones",
        "Aceptamos cambios y devoluciones de artículos sin usar durante 30 días. Responde al correo de tu pedido para empezar.",
        "devolver un producto,reembolso,devolución,cambio",
      ],
      [
        "message",
        "¿Cómo contacto con soporte?",
        "Responde al correo de tu pedido. El equipo contestará en un día laborable.",
        "ayuda,contacto,humano,agente",
      ],
      [
        "card",
        "¿Cómo puedo pagar?",
        "Aceptamos tarjetas de crédito y débito.",
        "tarjeta,pagos,métodos de pago",
      ],
    ],
  },
  services: {
    en: [
      [
        "calendar",
        "Book a consultation",
        "Send your preferred day and time through the booking form on our website. We’ll confirm by email.",
        "appointment,book a call,schedule a meeting,booking,book",
      ],
      [
        "clock",
        "What are your hours?",
        "We’re available Monday to Friday, 9 am to 5 pm local time.",
        "when are you open,opening times,business hours,open,weekends",
      ],
      [
        "card",
        "Request a quote",
        "Share the scope of your project and your ideal start date in our contact form. We’ll reply with an estimate.",
        "pricing,cost,price,estimate,how much",
      ],
    ],
    el: [
      [
        "calendar",
        "Κλείσιμο ραντεβού",
        "Στείλε την ημέρα και την ώρα που προτιμάς μέσω της φόρμας κράτησης. Θα επιβεβαιώσουμε με email.",
        "κράτηση,ραντεβού,συνάντηση",
      ],
      [
        "clock",
        "Ποιο είναι το ωράριο;",
        "Είμαστε διαθέσιμοι Δευτέρα με Παρασκευή, 9 π.μ. με 5 μ.μ. τοπική ώρα.",
        "πότε ανοίγετε,ώρες λειτουργίας,ωράριο",
      ],
      [
        "card",
        "Ζήτησε προσφορά",
        "Στείλε την περιγραφή του έργου και την προτεινόμενη ημερομηνία έναρξης μέσω της φόρμας επικοινωνίας.",
        "κόστος,τιμή,προσφορά",
      ],
    ],
    es: [
      [
        "calendar",
        "Reservar una consulta",
        "Indica tu día y hora en el formulario de reservas y te enviaremos una confirmación por correo.",
        "cita,reserva,reunión",
      ],
      [
        "clock",
        "¿Cuál es vuestro horario?",
        "Estamos disponibles de lunes a viernes de 9 a 17 h, hora local.",
        "abierto,horas,horario",
      ],
      [
        "card",
        "Solicitar presupuesto",
        "Envíanos los detalles del proyecto y la fecha de inicio mediante el formulario de contacto.",
        "precio,coste,tarifa",
      ],
    ],
  },
  software: {
    en: [
      [
        "message",
        "How do I get started?",
        "Create a workspace and choose a starter template. Invite your team from the Members tab.",
        "setup,onboarding,getting started,invite team,create workspace",
      ],
      [
        "clock",
        "Is there a free trial?",
        "The trial lasts 14 days. You can explore all features without a credit card.",
        "trial period,try for free,trial,free",
      ],
      [
        "card",
        "Manage my subscription",
        "Open Settings, then Billing to change your plan, download an invoice or cancel your subscription.",
        "cancel,upgrade,billing,invoices,subscribe,downgrade",
      ],
    ],
    el: [
      [
        "message",
        "Πώς ξεκινάω;",
        "Δημιούργησε χώρο εργασίας και διάλεξε πρότυπο. Κάλεσε την ομάδα σου από τα Μέλη.",
        "ομάδα,ξεκινήσω,πρόσκληση",
      ],
      [
        "clock",
        "Υπάρχει δωρεάν δοκιμή;",
        "Η δοκιμή διαρκεί 14 ημέρες και δεν χρειάζεται κάρτα.",
        "δοκιμή,δωρεάν",
      ],
      [
        "card",
        "Διαχείριση συνδρομής",
        "Άνοιξε τις Ρυθμίσεις και μετά τη Χρέωση για αλλαγή, ακύρωση ή λήψη τιμολογίου.",
        "ακύρωση,χρέωση,τιμολόγιο,συνδρομή",
      ],
    ],
    es: [
      [
        "message",
        "¿Cómo empiezo?",
        "Crea un espacio de trabajo y selecciona una plantilla. Invita a tu equipo desde Miembros.",
        "empezar,configurar,invitar",
      ],
      [
        "clock",
        "¿Hay una prueba gratuita?",
        "La prueba dura 14 días. No necesitas tarjeta de crédito.",
        "prueba,gratis",
      ],
      [
        "card",
        "Gestionar mi suscripción",
        "En Configuración, abre Facturación para cambiar de plan, descargar facturas o cancelar la suscripción.",
        "facturación,cancelar,facturas,suscripción",
      ],
    ],
  },
};
export function makeSpace(
  business = "Nova Goods",
  kind: Kind = "shop",
  id = "demo",
): Workspace {
  function profile(language: Language) {
    const rows = kind === "blank" ? [] : sample[kind][language];
    const entries = rows.map(([icon, question, answer, aliases], i) => ({
      id: language + i,
      icon,
      question,
      answer,
      aliases,
    }));
    return {
      greeting: intro[language][0],
      fallback: intro[language][1],
      entries,
      starters: entries.slice(0, 3).map((e) => e.id),
    };
  }
  return {
    project: {
      id,
      business,
      name: "Milo",
      avatar: "",
      color: colors[0],
      rounded: true,
      position: "right",
      branding: true,
      language: "en",
      profiles: { en: profile("en"), el: profile("el"), es: profile("es") },
      saveHistory: true,
    },
    threads: [],
    exported: false,
  };
}
export function initialData(): StudioData {
  return { active: "demo", spaces: [makeSpace()] };
}
export const storageKey = "halo-studio-v1";
export function readWorkspace(): StudioData {
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const d: StudioData = JSON.parse(raw);
      if (
        d.spaces?.length &&
        d.spaces.some((s) => s.project.id === d.active) &&
        d.spaces.every(
          (s) =>
            s.project.profiles[s.project.language]?.entries &&
            Array.isArray(s.threads),
        )
      )
        return d;
    }
  } catch {
    /* Restricted browser storage: use an in-memory copy. */
  }
  return initialData();
}
export function publicConfig(project: Project, avatar: string) {
  const profile = project.profiles[project.language];
  const { name, language, color, rounded, position, branding } = project;
  return {
    ...profile,
    language,
    color,
    rounded,
    position,
    branding,
    name: name.trim() || "Assistant",
    greeting: profile.greeting.trim() || intro[language][0],
    fallback: profile.fallback.trim() || intro[language][1],
    avatar: project.avatar || avatar,
  };
}
export type PublicConfig = ReturnType<typeof publicConfig>;
