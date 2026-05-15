// Configuración de Supabase
const SUPABASE_URL = 'https://yfovninobicfyrzhomjo.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlmb3ZuaW5vYmljZnlyemhvbWpvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg4NTUxMjQsImV4cCI6MjA5NDQzMTEyNH0.R7Kgj02AqqOoJS3yw-7Zj-YT6FGOmCepybfxNBPRCEE';

// Inicializamos el cliente (llamamos a la variable 'db' para evitar conflictos con la librería)
const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

