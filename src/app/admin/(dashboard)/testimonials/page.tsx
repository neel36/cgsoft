import { createSupabaseServerClient } from "@/lib/supabase/server";
import { TestimonialsManager } from "@/components/admin/TestimonialsManager";
import type { Service, Testimonial } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage() {
  const supabase = await createSupabaseServerClient();
  const [{ data: testimonials }, { data: services }] = await Promise.all([
    supabase
      .from("testimonials")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase.from("services").select("*").order("display_order", { ascending: true }),
  ]);

  return (
    <TestimonialsManager
      initialTestimonials={(testimonials ?? []) as Testimonial[]}
      services={(services ?? []) as Service[]}
    />
  );
}
