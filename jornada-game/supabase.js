import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const fallback = {
  APP_MODE: "local",
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",
};

async function loadConfig() {
  try {
    const module = await import("./config.js");
    return { ...fallback, ...module.default };
  } catch {
    return fallback;
  }
}

export const appConfig = await loadConfig();
export const mode =
  appConfig.APP_MODE === "supabase" &&
  appConfig.SUPABASE_URL &&
  appConfig.SUPABASE_ANON_KEY
    ? "supabase"
    : "local";

export const supabase =
  mode === "supabase"
    ? createClient(appConfig.SUPABASE_URL, appConfig.SUPABASE_ANON_KEY)
    : null;
