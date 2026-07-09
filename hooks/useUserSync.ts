import { useSupabase } from "@/hooks/useSupabase";
import { useUserStore } from "@/store/userStore";
import { useUser } from "@clerk/expo";
import { useEffect } from "react";

export const useUserSync = () => {
  const { user } = useUser();
  const setCurrency = useUserStore((state) => state.setCurrency);
  const authSupabase = useSupabase();

  useEffect(() => {
    if (!user) return;
    syncUser();
  }, [user]);

  const syncUser = async () => {
    const { data: existingUser, error: fetchError } = await authSupabase
      .from("users")
      .select("clerk_id, currency")
      .eq("clerk_id", user!.id)
      .single();

    if (fetchError && fetchError.code !== "PGRST116") {
      // PGRST116 = no rows found, which is expected for a new user
      console.error("Error fetching user:", fetchError);
    }

    if (existingUser) {
      setCurrency(existingUser.currency ?? "INR");
      return;
    }

    const { data: newUser, error: insertError } = await authSupabase
      .from("users")
      .insert({
        clerk_id: user!.id,
        email: user!.emailAddresses[0].emailAddress,
        name: `${user!.firstName ?? ""} ${user!.lastName ?? ""}`.trim(),
        image_url: user!.imageUrl,
      })
      .select("currency")
      .single();

    if (insertError) {
      console.error("Error inserting user:", insertError);
      return;
    }

    setCurrency(newUser?.currency ?? "INR");

    const { error: accountError } = await authSupabase.from("accounts").insert({
      user_id: user!.id,
      name: "Cash",
      type: "CASH",
      balance: 0,
      is_default: true,
    });

    if (accountError) {
      console.error("Error creating default account:", accountError);
    }
  };
};
