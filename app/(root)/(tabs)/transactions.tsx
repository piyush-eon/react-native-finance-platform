import { CategoryKey, getCategoryConfig } from "@/constants/categories";
import { formatPrice } from "@/lib/utils";
import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { FlatList, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type TxRow = {
  id: string;
  type: "INCOME" | "EXPENSE";
  amount: number;
  category: CategoryKey;
  description: string | null;
  date: string;
  input_method: "MANUAL" | "RECEIPT_SCAN" | "VOICE" | "PDF_IMPORT";
  is_flagged: boolean;
  flag_reason: string | null;
};

// placeholder rows until wired to Supabase
const MOCK_TRANSACTIONS: TxRow[] = [
  {
    id: "1",
    type: "EXPENSE",
    amount: 450,
    category: "food",
    description: "Swiggy order",
    date: new Date().toISOString(),
    input_method: "RECEIPT_SCAN",
    is_flagged: false,
    flag_reason: null,
  },
  {
    id: "2",
    type: "INCOME",
    amount: 42000,
    category: "salary",
    description: "Monthly salary",
    date: new Date().toISOString(),
    input_method: "MANUAL",
    is_flagged: false,
    flag_reason: null,
  },
  {
    id: "3",
    type: "EXPENSE",
    amount: 1200,
    category: "shopping",
    description: "Duplicate charge?",
    date: new Date().toISOString(),
    input_method: "VOICE",
    is_flagged: true,
    flag_reason: "Possible duplicate of a transaction from yesterday",
  },
];

const INPUT_METHOD_ICON: Record<
  TxRow["input_method"],
  keyof typeof Feather.glyphMap
> = {
  MANUAL: "edit-3",
  RECEIPT_SCAN: "camera",
  VOICE: "mic",
  PDF_IMPORT: "file-text",
};

const FILTERS = ["All", "Income", "Expense"] as const;

function TransactionRow({ tx }: { tx: TxRow }) {
  const config = getCategoryConfig(tx.category);
  const isIncome = tx.type === "INCOME";

  return (
    <TouchableOpacity className="flex-row items-center bg-white rounded-2xl border border-[#E8E6DF] px-3.5 py-4 mb-2.5">
      <View
        className="w-10 h-10 rounded-full items-center justify-center mr-3"
        style={{ backgroundColor: `${config.color}22` }}
      >
        <Text className="text-lg">{config.icon}</Text>
      </View>

      <View className="flex-1">
        <Text className="text-brand-bg text-sm font-medium" numberOfLines={1}>
          {tx.description || config.label}
        </Text>
        <View className="flex-row items-center gap-1.5 mt-0.5">
          <Feather
            name={INPUT_METHOD_ICON[tx.input_method]}
            size={11}
            color="#8A8D96"
          />
          <Text className="text-brand-text-muted text-[11px]">
            {config.label}
          </Text>
          {tx.is_flagged && (
            <View className="flex-row items-center gap-1 ml-1">
              <Feather name="alert-triangle" size={11} color="#FF6B4A" />
              <Text className="text-brand-coral text-[11px]">Flagged</Text>
            </View>
          )}
        </View>
      </View>

      <Text
        className={`text-sm font-medium ${
          isIncome ? "text-brand-success" : "text-brand-coral"
        }`}
      >
        {isIncome ? "+" : "-"}
        {formatPrice(tx.amount)}
      </Text>
    </TouchableOpacity>
  );
}

export default function TransactionsScreen() {
  const [activeFilter, setActiveFilter] =
    useState<(typeof FILTERS)[number]>("All");

  const filtered = MOCK_TRANSACTIONS.filter((tx) => {
    if (activeFilter === "All") return true;
    if (activeFilter === "Income") return tx.type === "INCOME";
    return tx.type === "EXPENSE";
  });

  return (
    <SafeAreaView className="flex-1 bg-brand-body" edges={["top"]}>
      <View className="px-5 pt-3 pb-2">
        <Text className="text-brand-bg text-xl font-semibold mb-3">
          Transactions
        </Text>

        <View className="flex-row gap-2">
          {FILTERS.map((filter) => (
            <TouchableOpacity
              key={filter}
              onPress={() => setActiveFilter(filter)}
              className={`px-3.5 py-1.5 rounded-full border ${
                activeFilter === filter
                  ? "bg-brand-bg border-brand-bg"
                  : "bg-white border-[#E8E6DF]"
              }`}
            >
              <Text
                className={`text-xs ${
                  activeFilter === filter
                    ? "text-white"
                    : "text-brand-text-secondary"
                }`}
              >
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TransactionRow tx={item} />}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: 100,
        }}
        ListEmptyComponent={
          <View className="items-center justify-center py-20">
            <Feather name="inbox" size={32} color="#BDC3C7" />
            <Text className="text-brand-text-muted text-sm mt-3">
              No transactions yet
            </Text>
          </View>
        }
      />

      {/* Add transaction FAB - will open bottom sheet (manual / scan / voice) */}
      <TouchableOpacity
        className="absolute right-5 w-14 h-14 rounded-full bg-brand-bg items-center justify-center shadow-lg"
        style={{ bottom: 90 }}
        activeOpacity={0.85}
      >
        <Feather name="plus" size={24} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}
