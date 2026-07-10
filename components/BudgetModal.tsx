import { useSupabase } from "@/hooks/useSupabase";
import { Budget, upsertBudget } from "@/lib/services/budgets";
import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export function BudgetModal({
  visible,
  budget,
  onClose,
  onSaved,
  userId,
  supabase,
}: {
  visible: boolean;
  budget: Budget | null;
  onClose: () => void;
  onSaved: () => void;
  userId: string;
  supabase: ReturnType<typeof useSupabase>;
}) {
  const [amount, setAmount] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (visible) {
      setAmount(budget ? String(budget.amount) : "");
      setError("");
    }
  }, [visible, budget]);

  const handleSave = async () => {
    const parsedAmount = parseFloat(amount.replace(/,/g, ""));

    if (!parsedAmount || parsedAmount <= 0) {
      setError("Enter a valid monthly budget.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await upsertBudget(supabase, userId, parsedAmount);
      onSaved();
    } catch (err) {
      console.error("Error saving budget:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1 justify-end bg-black/40"
      >
        <View className="bg-brand-body rounded-t-2xl px-5 pt-5 pb-8">
          <Text className="text-brand-bg text-base font-semibold mb-4">
            {budget ? "Edit monthly budget" : "Set monthly budget"}
          </Text>

          <Text className="text-brand-bg text-xs font-medium mb-1.5">
            Monthly budget
          </Text>
          <TextInput
            value={amount}
            onChangeText={(v) => {
              setError("");
              setAmount(v);
            }}
            placeholder="e.g. 50000"
            placeholderTextColor="#8A8D96"
            keyboardType="numeric"
            autoFocus
            className="bg-white border border-[#E8E6DF] rounded-xl px-4 py-3.5 mb-5 text-sm text-brand-bg"
          />

          {error ? (
            <Text className="text-brand-coral text-xs mb-3">{error}</Text>
          ) : null}

          <TouchableOpacity
            onPress={handleSave}
            disabled={saving}
            className="bg-brand-bg rounded-xl py-4 items-center mb-3"
            activeOpacity={0.85}
          >
            <Text className="text-white text-sm font-semibold">
              {saving ? "Saving…" : "Save budget"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose} className="py-2 items-center">
            <Text className="text-brand-text-secondary text-sm">Cancel</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
