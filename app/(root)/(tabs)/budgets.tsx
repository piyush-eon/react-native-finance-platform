import { CategoryKey, getCategoryConfig } from "@/constants/categories";
import { formatPrice } from "@/lib/utils";
import { Feather } from "@expo/vector-icons";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { BarChart, LineChart } from "react-native-gifted-charts";
import { SafeAreaView } from "react-native-safe-area-context";

type BudgetRow = {
  id: string;
  category: CategoryKey;
  amount: number; // monthly limit
  spent: number; // computed from transactions, placeholder for now
  alert_threshold: number;
};

// placeholder rows until wired to Supabase (amount from budgets, spent joined from transactions)
const MOCK_BUDGETS: BudgetRow[] = [
  { id: "1", category: "food", amount: 8000, spent: 6200, alert_threshold: 80 },
  {
    id: "2",
    category: "transport",
    amount: 3000,
    spent: 3100,
    alert_threshold: 80,
  },
  {
    id: "3",
    category: "shopping",
    amount: 5000,
    spent: 1800,
    alert_threshold: 80,
  },
  {
    id: "4",
    category: "entertainment",
    amount: 2000,
    spent: 1500,
    alert_threshold: 80,
  },
];

const SPEND_TREND = [
  { value: 12400, label: "Feb", dataPointColor: "#4A9EFF" },
  { value: 15800, label: "Mar", dataPointColor: "#4A9EFF" },
  { value: 11200, label: "Apr", dataPointColor: "#4A9EFF" },
  { value: 17600, label: "May", dataPointColor: "#4A9EFF" },
  { value: 14300, label: "Jun", dataPointColor: "#4A9EFF" },
  { value: 18540, label: "Jul", dataPointColor: "#4A9EFF" },
];

const INCOME_VS_EXPENSE = [
  { value: 38000, label: "May", frontColor: "#3DDC84" },
  { value: 14300, frontColor: "#FF6B4A" },
  { value: 42000, label: "Jun", frontColor: "#3DDC84" },
  { value: 16200, frontColor: "#FF6B4A" },
  { value: 42000, label: "Jul", frontColor: "#3DDC84" },
  { value: 18540, frontColor: "#FF6B4A" },
];

function getBarColor(pct: number) {
  if (pct >= 100) return "#FF6B4A"; // over limit
  if (pct >= 80) return "#F7DC6F"; // near threshold
  return "#3DDC84"; // healthy
}

function BudgetCard({ budget }: { budget: BudgetRow }) {
  const config = getCategoryConfig(budget.category);
  const pct = Math.min(Math.round((budget.spent / budget.amount) * 100), 999);
  const barWidth = Math.min(pct, 100);
  const barColor = getBarColor(pct);

  return (
    <View className="bg-white rounded-2xl border border-[#E8E6DF] p-4 mb-3">
      <View className="flex-row items-center justify-between mb-2.5">
        <View className="flex-row items-center gap-2">
          <Text className="text-base">{config.icon}</Text>
          <Text className="text-brand-bg text-sm font-medium">
            {config.label}
          </Text>
        </View>
        <Text className="text-brand-text-secondary text-xs">
          {formatPrice(budget.spent)} / {formatPrice(budget.amount)}
        </Text>
      </View>

      <View className="h-2 rounded-full bg-[#F0EEE7] overflow-hidden">
        <View
          className="h-2 rounded-full"
          style={{ width: `${barWidth}%`, backgroundColor: barColor }}
        />
      </View>

      <View className="flex-row items-center justify-between mt-1.5">
        <Text className="text-[11px]" style={{ color: barColor }}>
          {pct}% used
        </Text>
        {pct >= budget.alert_threshold && (
          <View className="flex-row items-center gap-1">
            <Feather name="alert-triangle" size={11} color={barColor} />
            <Text className="text-[11px]" style={{ color: barColor }}>
              {pct >= 100 ? "Over budget" : "Near limit"}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

export default function BudgetsScreen() {
  return (
    <SafeAreaView className="flex-1 bg-brand-body" edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 12,
        }}
      >
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-brand-bg text-xl font-semibold">Budgets</Text>
          <TouchableOpacity className="w-9 h-9 rounded-full bg-brand-bg items-center justify-center">
            <Feather name="plus" size={16} color="#fff" />
          </TouchableOpacity>
        </View>

        <View className="bg-white rounded-2xl border border-[#E8E6DF] p-4 mb-3">
          <Text className="text-brand-bg text-xs font-medium mb-3">
            Monthly spend trend
          </Text>
          <LineChart
            data={SPEND_TREND}
            width={280}
            height={120}
            color="#4A9EFF"
            thickness={2}
            dataPointsColor="#4A9EFF"
            dataPointsRadius={4}
            startFillColor="#4A9EFF"
            endFillColor="#4A9EFF"
            startOpacity={0.2}
            endOpacity={0}
            areaChart
            curved
            hideYAxisText
            xAxisColor="#E8E6DF"
            yAxisColor="transparent"
            rulesColor="#F0EEE7"
            xAxisLabelTextStyle={{ color: "#8A8D96", fontSize: 10 }}
            noOfSections={3}
          />
        </View>

        <View className="bg-white rounded-2xl border border-[#E8E6DF] p-4 mb-5">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-brand-bg text-xs font-medium">
              Income vs expense
            </Text>
            <View className="flex-row gap-3">
              <View className="flex-row items-center gap-1">
                <View className="w-2 h-2 rounded-full bg-brand-success" />
                <Text className="text-[10px] text-brand-text-secondary">
                  Income
                </Text>
              </View>
              <View className="flex-row items-center gap-1">
                <View className="w-2 h-2 rounded-full bg-brand-coral" />
                <Text className="text-[10px] text-brand-text-secondary">
                  Expense
                </Text>
              </View>
            </View>
          </View>
          <BarChart
            data={INCOME_VS_EXPENSE}
            width={280}
            height={120}
            barWidth={22}
            spacing={8}
            hideYAxisText
            xAxisColor="#E8E6DF"
            yAxisColor="transparent"
            rulesColor="#F0EEE7"
            noOfSections={3}
            xAxisLabelTextStyle={{ color: "#8A8D96", fontSize: 10 }}
            isThreeD={false}
            roundedTop
          />
        </View>

        <Text className="text-brand-bg text-sm font-medium mb-3">
          This month
        </Text>

        {MOCK_BUDGETS.map((budget) => (
          <BudgetCard key={budget.id} budget={budget} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
