"use server";

import { createRequiredClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { registerSchema, loginSchema } from "@/lib/validations";

const NOT_CONFIGURED_MSG = "Tjenesten er ikke tilgjengelig for øyeblikket. Prøv igjen senere.";

export async function signUp(formData: FormData) {
  const supabase = await createRequiredClient();
  if (!supabase) return { error: NOT_CONFIGURED_MSG };

  const raw = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
    full_name: formData.get("full_name") as string,
    phone: (formData.get("phone") as string) || undefined,
    role: formData.get("role") as string,
  };

  const result = registerSchema.safeParse(raw);
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const { data, error } = await supabase.auth.signUp({
    email: result.data.email,
    password: result.data.password,
    options: {
      data: {
        full_name: result.data.full_name,
        role: result.data.role,
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (data.user) {
    if (result.data.role === "business") {
      redirect("/profil/opprett-bedrift");
    }
    redirect("/dashboard");
  }

  return { success: "Sjekk e-posten din for bekreftelseslenke." };
}

export async function signIn(formData: FormData) {
  const supabase = await createRequiredClient();
  if (!supabase) return { error: NOT_CONFIGURED_MSG };

  const raw = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const result = loginSchema.safeParse(raw);
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: result.data.email,
    password: result.data.password,
  });

  if (error) {
    return { error: error.message };
  }

  redirect("/dashboard");
}

export async function signInWithMagicLink(formData: FormData) {
  const supabase = await createRequiredClient();
  if (!supabase) return { error: NOT_CONFIGURED_MSG };

  const email = formData.get("email") as string;

  if (!email) {
    return { error: "E-postadresse er påkrevd" };
  }

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return { success: "Sjekk e-posten din for innloggingslenke." };
}

export async function signInWithGoogle() {
  const supabase = await createRequiredClient();
  if (!supabase) return { error: NOT_CONFIGURED_MSG };

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  redirect(data.url);
}

export async function signOut() {
  const supabase = await createRequiredClient();
  if (!supabase) redirect("/");

  await supabase.auth.signOut();
  redirect("/");
}

export async function resetPassword(formData: FormData) {
  const supabase = await createRequiredClient();
  if (!supabase) return { error: NOT_CONFIGURED_MSG };

  const email = formData.get("email") as string;

  if (!email) {
    return { error: "E-postadresse er påkrevd" };
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback?next=/oppdater-passord`,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: "Sjekk e-posten din for lenke til å tilbakestille passordet." };
}
