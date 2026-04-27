import { supabase } from "./supabase";

export async function trackCommunityJoinClick(input: {
  communityId: string;
  userId: string;
  source: "community_tab" | "community_detail";
  whatsappLink?: string | null;
}) {
  const { communityId, userId, source, whatsappLink } = input;
  if (!communityId || !userId) return;

  await supabase.from("community_join_clicks").insert({
    community_id: communityId,
    user_id: userId,
    source,
    whatsapp_link: whatsappLink || null,
  });
}
