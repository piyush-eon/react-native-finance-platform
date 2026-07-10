import { PillGroup } from "@/components/PillGroup";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/constants/categories";
import { useSupabase } from "@/hooks/useSupabase";
import { Account, getAccounts } from "@/lib/services/accounts";
import {
  TransactionFormValues,
  transactionSchema,
} from "@/lib/schemas/transaction";
import { createTransaction, RecurringInterval } from "@/lib/services/transactions";
import { CalendarPicker } from "@/components/CalendarPicker";
import { useUser } from "@clerk/expo";
import { Feather } from "@expo/vector-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { addDays, addMonths, addWeeks, addYears, format } from "date-fns";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const RECURRING_INTERVALS: { key: RecurringInterval; label: string }[] = [
  { key: "DAILY", label: "Daily" },
  { key: "WEEKLY", label: "Weekly" },
  { key: "MONTHLY", label: "Monthly" },
  { key: "YEARLY", label: "Yearly" },
];

const TYPE_OPTIONS = [
  { key: "EXPENSE" as const, label: "Expense" },
  { key: "INCOME" as const, label: "Income" },
];

function nextRecurringDate(from: Date, interval: RecurringInterval) {
  if (interval === "DAILY") return addDays(from, 1);
  if (interval === "WEEKLY") return addWeeks(from, 1);
  if (interval === "MONTHLY") return addMonths(from, 1);
  return addYears(from, 1);
}

const DEFAULT_VALUES = (accounts: Account[]): TransactionFormValues => ({
  type: "EXPENSE",
  amount: "",
  category: "food",
  accountId: accounts[0]?.id ?? "",
  description: "",
  date: new Date(),
  isRecurring: false,
  recurringInterval: "MONTHLY",
});

export default function AddTransactionScreen() {
  const { user } = useUser();
  const supabase = useSupabase();
  const router = useRouter();
  const params = useLocalSearchParams<{ action?: string }>();

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset: resetForm,
    formState: { errors },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    mode: "onBlur",
    defaultValues: DEFAULT_VALUES([]),
  });

  const type = watch("type");
  const category = watch("category");
  const accountId = watch("accountId");
  const date = watch("date");
  const isRecurring = watch("isRecurring");
  const recurringInterval = watch("recurringInterval");

  const categories = type === "INCOME" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const loadAccounts = useCallback(async () => {
    if (!user) return;
    setLoadingAccounts(true);
    try {
      const data = await getAccounts(supabase, user.id);
      setAccounts(data);
      resetForm(DEFAULT_VALUES(data));
    } catch {
      Alert.alert("Error", "Couldn't load your accounts.");
    } finally {
      setLoadingAccounts(false);
    }
  }, [supabase, user, resetForm]);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  useEffect(() => {
    if (params.action === "scan") {
      Alert.alert("Coming soon", "Receipt scan is coming soon.");
      router.setParams({ action: undefined });
    } else if (params.action === "voice") {
      Alert.alert("Coming soon", "Voice log is coming soon.");
      router.setParams({ action: undefined });
    }
  }, [params.action, router]);

  const onSubmit = async (values: TransactionFormValues) => {
    if (!user) return;

    setSaving(true);
    setError("");

    const parsed = parseFloat(values.amount.replace(/,/g, ""));

    const { error: createError } = await createTransaction(supabase, {
      user_id: user.id,
      account_id: values.accountId,
      type: values.type,
      amount: parsed,
      category: values.category,
      description: values.description?.trim() || null,
      date: values.date.toISOString(),
      input_method: "MANUAL",
      is_recurring: values.isRecurring,
      recurring_interval: values.isRecurring ? values.recurringInterval : null,
      next_recurring_date: values.isRecurring
        ? nextRecurringDate(values.date, values.recurringInterval).toISOString()
        : null,
    });

    setSaving(false);

    if (createError) {
      setError("Something went wrong. Please try again.");
      return;
    }

    resetForm(DEFAULT_VALUES(accounts));
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(root)/(tabs)/transactions");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-brand-body" edges={["top"]}>
      <View className="px-5 pt-3 pb-2">
        <Text className="text-brand-bg text-xl font-semibold">
          Add transaction
        </Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        {loadingAccounts ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color="#4A9EFF" />
          </View>
        ) : accounts.length === 0 ? (
          <View className="flex-1 items-center justify-center px-10">
            <Feather name="alert-circle" size={32} color="#FF6B4A" />
            <Text className="text-brand-text-muted text-sm mt-3 text-center">
              You need an account before adding a transaction.
            </Text>
          </View>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
          >
            {/* Type toggle */}
            <View className="flex-row bg-white rounded-xl border border-[#E8E6DF] p-1 mb-4">
              {TYPE_OPTIONS.map((t) => (
                <TouchableOpacity
                  key={t.key}
                  onPress={() => {
                    setValue("type", t.key);
                    setValue(
                      "category",
                      t.key === "INCOME"
                        ? INCOME_CATEGORIES[0].key
                        : EXPENSE_CATEGORIES[0].key
                    );
                  }}
                  className={`flex-1 py-2 rounded-lg items-center ${
                    type === t.key ? "bg-brand-bg" : ""
                  }`}
                >
                  <Text
                    className={`text-xs font-medium ${
                      type === t.key ? "text-white" : "text-brand-text-secondary"
                    }`}
                  >
                    {t.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Amount */}
            <Text className="text-brand-bg text-xs font-medium mb-1.5">
              Amount
            </Text>
            <Controller
              control={control}
              name="amount"
              render={({ field: { value, onChange, onBlur } }) => (
                <TextInput
                  value={value}
                  onChangeText={(v) => {
                    setError("");
                    onChange(v);
                  }}
                  onBlur={onBlur}
                  placeholder="0"
                  placeholderTextColor="#8A8D96"
                  keyboardType="numeric"
                  className="bg-white border border-[#E8E6DF] rounded-xl px-4 py-3.5 text-sm text-brand-bg"
                />
              )}
            />
            {errors.amount && (
              <Text className="text-brand-coral text-xs mt-1.5">
                {errors.amount.message}
              </Text>
            )}
            <View className="mb-4" />

            {/* Category */}
            <Text className="text-brand-bg text-xs font-medium mb-1.5">
              Category
            </Text>
            <View className="mb-4">
              <PillGroup
                options={categories.map((c) => ({
                  key: c.key,
                  label: c.label,
                  icon: c.icon,
                }))}
                value={category}
                onChange={(key) => setValue("category", key)}
              />
            </View>

            {/* Account */}
            <Text className="text-brand-bg text-xs font-medium mb-1.5">
              Account
            </Text>
            <View className="mb-1">
              <PillGroup
                options={accounts.map((a) => ({ key: a.id, label: a.name }))}
                value={accountId}
                onChange={(key) => setValue("accountId", key)}
              />
            </View>
            {errors.accountId && (
              <Text className="text-brand-coral text-xs mb-3">
                {errors.accountId.message}
              </Text>
            )}
            <View className="mb-3" />

            {/* Date */}
            <Text className="text-brand-bg text-xs font-medium mb-1.5">
              Date
            </Text>
            <TouchableOpacity
              onPress={() => setDatePickerOpen((v) => !v)}
              className="flex-row items-center justify-between bg-white border border-[#E8E6DF] rounded-xl px-4 py-3.5 mb-1"
            >
              <Text className="text-sm text-brand-bg">
                {format(date, "d MMM yyyy")}
              </Text>
              <Feather name="calendar" size={16} color="#5C5F68" />
            </TouchableOpacity>

            {datePickerOpen && (
              <View className="bg-white border border-[#E8E6DF] rounded-xl mb-4 overflow-hidden">
                <CalendarPicker
                  value={date}
                  maximumDate={new Date()}
                  onChange={(selectedDate) => {
                    setValue("date", selectedDate);
                    setDatePickerOpen(false);
                  }}
                />
              </View>
            )}
            {!datePickerOpen && <View className="mb-4" />}

            {/* Recurring */}
            <TouchableOpacity
              onPress={() => setValue("isRecurring", !isRecurring)}
              className="flex-row items-center justify-between bg-white border border-[#E8E6DF] rounded-xl px-4 py-3.5 mb-4"
            >
              <View className="flex-row items-center gap-2">
                <Feather name="repeat" size={15} color="#4A9EFF" />
                <Text className="text-sm text-brand-bg">
                  Repeat this transaction
                </Text>
              </View>
              <View
                className={`w-10 h-6 rounded-full justify-center px-0.5 ${
                  isRecurring ? "bg-brand-bg items-end" : "bg-[#E8E6DF] items-start"
                }`}
              >
                <View className="w-5 h-5 rounded-full bg-white" />
              </View>
            </TouchableOpacity>

            {isRecurring && (
              <>
                <Text className="text-brand-bg text-xs font-medium mb-1.5">
                  Repeats
                </Text>
                <View className="mb-4">
                  <PillGroup
                    options={RECURRING_INTERVALS}
                    value={recurringInterval}
                    onChange={(key) => setValue("recurringInterval", key)}
                  />
                </View>
              </>
            )}

            {/* Description */}
            <Text className="text-brand-bg text-xs font-medium mb-1.5">
              Description (optional)
            </Text>
            <Controller
              control={control}
              name="description"
              render={({ field: { value, onChange, onBlur } }) => (
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="e.g. Swiggy order"
                  placeholderTextColor="#8A8D96"
                  className="bg-white border border-[#E8E6DF] rounded-xl px-4 py-3.5 mb-4 text-sm text-brand-bg"
                />
              )}
            />

            {error ? (
              <Text className="text-brand-coral text-xs mb-4">{error}</Text>
            ) : null}

            <TouchableOpacity
              onPress={handleSubmit(onSubmit)}
              disabled={saving}
              className="bg-brand-bg rounded-xl py-4 items-center mb-2"
              activeOpacity={0.85}
            >
              <Text className="text-white text-sm font-semibold">
                {saving ? "Saving…" : "Save transaction"}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
