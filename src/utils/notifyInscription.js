// frontend/src/utils/notifyInscription.js
import emailjs from "@emailjs/browser";

// ============================================
// CONFIGURATION EMAILJS (2 templates)
// ============================================
export const EMAILJS_CONFIG = {
  PUBLIC_KEY: "LNbKohuUxse3qtZjG",
  SERVICE_ID: "service_ixutrbl",
  TEMPLATE_ADMIN: "template_isnrct9", // générique : inscription + contact + devis
  TEMPLATE_USER: "template_u4b2k7m",  // confirmation d'inscription au participant
  ADMIN_EMAIL: "contact.certus@gmail.com"
};

// Initialisation unique
let initialized = false;
const ensureInit = () => {
  if (!initialized) {
    emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);
    initialized = true;
  }
};

const formatDate = () =>
  new Date().toLocaleString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

// ============================================
// 1. NOTIFICATION D'INSCRIPTION (admin + user)
// ============================================
export const notifyInscription = async ({
  fullName,
  email,
  phone,
  userType = "participant",
  formationTitle
}) => {
  ensureInit();

  const typeLabel = userType === "formateur" ? "Formateur" : "Participant";
  const date = formatDate();
  const results = { admin: null, user: null };

  // --- Email à l'admin (template générique) ---
  try {
    await emailjs.send(
      EMAILJS_CONFIG.SERVICE_ID,
      EMAILJS_CONFIG.TEMPLATE_ADMIN,
      {
        to_email: EMAILJS_CONFIG.ADMIN_EMAIL,
        from_name: fullName || "—",
        from_email: email || "—",
        phone: phone || "—",
        user_type: typeLabel,
        formation_title: formationTitle || "—",
        message: "Nouvelle inscription sur le site",
        type_demande: `Nouvelle inscription ${typeLabel}`,
        date
      },
      EMAILJS_CONFIG.PUBLIC_KEY
    );
    results.admin = "ok";
  } catch (err) {
    console.error("❌ Erreur email admin (inscription):", err);
    results.admin = err?.text || err?.message || "error";
  }

  // --- Email de bienvenue au participant ---
  if (email) {
    try {
      await emailjs.send(
        EMAILJS_CONFIG.SERVICE_ID,
        EMAILJS_CONFIG.TEMPLATE_USER,
        {
          to_email: email,
          from_name: fullName || "—",
          user_type: typeLabel,
          formation_title: formationTitle || "",
          date
        },
        EMAILJS_CONFIG.PUBLIC_KEY
      );
      results.user = "ok";
    } catch (err) {
      console.error("❌ Erreur email utilisateur (inscription):", err);
      results.user = err?.text || err?.message || "error";
    }
  }

  return {
    ok: results.admin === "ok" && (results.user === "ok" || !email),
    admin: results.admin,
    user: results.user
  };
};

// ============================================
// 2. NOTIFICATION DE CONTACT (admin uniquement)
// ============================================
export const notifyContact = async ({ name, email, phone, subject, message }) => {
  ensureInit();

  try {
    await emailjs.send(
      EMAILJS_CONFIG.SERVICE_ID,
      EMAILJS_CONFIG.TEMPLATE_ADMIN,
      {
        to_email: EMAILJS_CONFIG.ADMIN_EMAIL,
        from_name: name || "—",
        from_email: email || "—",
        phone: phone || "—",
        user_type: "Contact",
        formation_title: "—",
        message: message || "—",
        type_demande: `Message de contact : ${subject || "Sans sujet"}`,
        date: formatDate()
      },
      EMAILJS_CONFIG.PUBLIC_KEY
    );
    return { ok: true };
  } catch (err) {
    console.error("❌ Erreur email contact:", err);
    return { ok: false, error: err?.text || err?.message || "error" };
  }
};

// ============================================
// 3. NOTIFICATION DE DEVIS (admin uniquement)
// ============================================
export const notifyDevis = async (devisData) => {
  ensureInit();

  const {
    name,
    email,
    telephone,
    city,
    country,
    formation,
    hebergement,
    hebergementType,
    visaAssistance,
    source,
    message
  } = devisData;

  const details = [
    `Ville : ${city || "—"}`,
    `Pays : ${country || "—"}`,
    `Hébergement : ${hebergement || "non"}`,
    hebergementType ? `Type d'hébergement : ${hebergementType}` : null,
    `Assistance visa : ${visaAssistance || "non"}`,
    `Source : ${source || "—"}`,
    "",
    `Message : ${message || "—"}`
  ]
    .filter(Boolean)
    .join("\n");

  try {
    await emailjs.send(
      EMAILJS_CONFIG.SERVICE_ID,
      EMAILJS_CONFIG.TEMPLATE_ADMIN,
      {
        to_email: EMAILJS_CONFIG.ADMIN_EMAIL,
        from_name: name || "—",
        from_email: email || "—",
        phone: telephone || "—",
        user_type: "Devis",
        formation_title: formation || "—",
        message: details,
        type_demande: `Demande de devis : ${formation || "Formation"}`,
        date: formatDate()
      },
      EMAILJS_CONFIG.PUBLIC_KEY
    );
    return { ok: true };
  } catch (err) {
    console.error("❌ Erreur email devis:", err);
    return { ok: false, error: err?.text || err?.message || "error" };
  }
};

export default notifyInscription;