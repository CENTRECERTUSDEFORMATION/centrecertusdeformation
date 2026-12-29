// frontend/src/supabaseClient.js
import { createClient } from '@supabase/supabase-js';

// ============================================
// CONFIGURATION SUPABASE
// ============================================
// ✅ Utilise les variables d'environnement si disponibles
// (recommandé pour la propreté + éviter les valeurs en dur)
// ⚠️ Fallback sur les valeurs en dur si les env ne sont pas définies
// ============================================
const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  'https://rdttnpdjeuteeuwvggai.supabase.co';

const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJkdHRucGRqZXV0ZWV1d3ZnZ2FpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA4OTI3ODMsImV4cCI6MjA4NjQ2ODc4M30.XG3YD4SOkjddvS76KaJS2dHHNdXcXSdVR765E-G_7g4';

// ============================================
// 🔒 CLIENT SUPABASE PRINCIPAL
// ============================================
// Ce client utilise la clé anon et bénéficie de la session utilisateur.
// RLS s'applique : chaque utilisateur ne voit que ce qui l'autorise.
// ============================================
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storageKey: 'supabase-auth-token',
    storage: localStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    flowType: 'pkce'
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
});

// ============================================
// ⚠️ DEBUG - SUPPRIMÉ POUR LA PRODUCTION
// ============================================
// Le bloc `window.supabase = supabase` a été retiré pour la sécurité.
// Il permettait de manipuler supabase depuis la console DevTools.
//
// ⚠️ NE PAS RÉACTIVER EN PRODUCTION
// ============================================

// ============================================
// ⚠️ REMARQUE DE SÉCURITÉ
// ============================================
// La clé `service_role` a été RETIRÉE de ce fichier pour des raisons de sécurité.
//
// ❌ La clé `service_role` ne doit JAMAIS être exposée dans le navigateur.
// ❌ Elle donne un accès total à la base, en contournant RLS.
//
// Pour les opérations qui nécessitent cette clé (création/suppression
// d'utilisateurs Auth, par exemple), il faut utiliser :
//
//   1. Une EDGE FUNCTION Supabase (recommandé)
//      → Le code s'exécute côté serveur, la clé reste secrète
//
//   2. Un BACKEND dédié (Node.js, Express, etc.)
//      → Le frontend appelle une API, le backend utilise la clé
//
// ============================================

console.log('✅ Supabase initialisé avec succès');
console.log('🔗 URL:', supabaseUrl);