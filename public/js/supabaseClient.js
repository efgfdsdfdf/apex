// Global supabase client variable
export let supabase = null;
let initPromise = null;

/**
 * Initialize the Supabase client
 */
async function initClient() {
  // If already initialized, return it
  if (supabase) return supabase;
  
  // If already initializing, wait for it
  if (initPromise) return initPromise;

  // Create the initialization promise
  initPromise = (async () => {
    console.log('🔄 Initializing Supabase client...');
    console.log('🌐 Origin:', window.location.origin);

    const createClient = window.supabase?.createClient;
    if (!createClient) {
      console.error('❌ Supabase library not found on window.supabase');
      initPromise = null;
      return null;
    }

    let url = window.ENV?.VITE_SUPABASE_URL;
    let key = window.ENV?.VITE_SUPABASE_ANON_KEY;

    // Always fetch config from server to ensure we have latest (especially for ADMIN_EMAIL)
    if (!window.ENV) {
      console.log('📡 Fetching latest config from /api/env...');
      try {
        const resp = await fetch(`/api/env?t=${Date.now()}`);
        if (resp.ok) {
          window.ENV = await resp.json();
          url = window.ENV.VITE_SUPABASE_URL;
          key = window.ENV.VITE_SUPABASE_ANON_KEY;
          console.log('✅ Config loaded from server');
        }
      } catch (e) {
        console.warn('⚠️ Could not fetch config:', e);
      }
    } else {
      url = window.ENV.VITE_SUPABASE_URL;
      key = window.ENV.VITE_SUPABASE_ANON_KEY;
    }

    if (url && key && !url.includes('YOUR_SUPABASE')) {
      try {
        supabase = createClient(url, key);
        window.supabaseClient = supabase;
        console.log('✅ Supabase client ready');
        return supabase;
      } catch (e) {
        console.error('❌ Error creating client:', e);
      }
    }

    console.warn('⚠️ Supabase client not initialized. URL/Key might be missing.');
    initPromise = null;
    return null;
  })();

  return initPromise;
}

// Auto-init
initClient();

export { initClient };

