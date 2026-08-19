import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const secretKey = process.env.SUPABASE_SECRET_KEY!;

// Este cliente usa la Secret key y solo debe importarse dentro de
// código que corre en el servidor (rutas de app/api/*), nunca en
// un componente "use client".
export const supabaseAdmin = createClient(supabaseUrl, secretKey);
