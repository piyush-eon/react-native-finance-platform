import { formatPrice } from "@/lib/utils";
import { useUser } from "@clerk/expo";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

const QUICK_ACTIONS = [
  { icon: "camera", label: "AI Recipt Scan" },
  { icon: "mic", label: "Voice Entry" },
  { icon: "plus", label: "Add Manually" },
] as const;

export default function HomeScreen() {
  const { user } = useUser();
  const router = useRouter();

  // placeholders until wired to Supabase
  const totalBalance = 84320;
  const monthIncome = 42000;
  const monthExpense = 18540;

  return (
    <SafeAreaView className="flex-1 bg-brand-bg" edges={["top"]}>
      <ScrollView
        className="flex-1 bg-brand-body"
        showsVerticalScrollIndicator={false}
      >
        {/* Dark hero header */}
        <View className="bg-brand-bg rounded-b-[28px] px-5 pt-5 pb-[22px]">
          <View className="flex-row justify-between items-center mb-[22px]">
            <View>
              <Text className="text-brand-text-secondary text-xs">
                {getGreeting()}
              </Text>
              <Text className="text-brand-text-primary text-base font-medium">
                {user?.firstName ?? "there"}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push("/(root)/(tabs)/profile")}
              className="w-[38px] h-[38px] rounded-full bg-[#1A1D26] items-center justify-center"
            >
              <Feather name="user" size={18} color="#8A8D96" />
            </TouchableOpacity>
          </View>

          <View className="mb-[22px]">
            <Text className="text-brand-text-secondary text-xs mb-1.5">
              Total balance
            </Text>
            <Text className="text-brand-text-primary text-[38px] font-medium tracking-tight">
              {formatPrice(totalBalance)}
            </Text>
            <View className="flex-row gap-3.5 mt-2.5">
              <View className="flex-row items-center gap-1.5">
                <Feather name="arrow-up-right" size={14} color="#3DDC84" />
                <Text className="text-brand-success text-[13px]">
                  {formatPrice(monthIncome)}
                </Text>
              </View>
              <View className="flex-row items-center gap-1.5">
                <Feather name="arrow-down-right" size={14} color="#FF6B4A" />
                <Text className="text-brand-coral text-[13px]">
                  {formatPrice(monthExpense)}
                </Text>
              </View>
            </View>
          </View>

          <View className="flex-row gap-2.5">
            {QUICK_ACTIONS.map((action) => (
              <TouchableOpacity
                key={action.label}
                className="flex-1 bg-brand-surface rounded-2xl border border-brand-surface-border py-3.5 items-center gap-1.5"
              >
                <Feather
                  name={action.icon}
                  size={20}
                  color={action.icon === "plus" ? "#F2EFE9" : "#FF6B4A"}
                />
                <Text className="text-[#B8BAC2] text-[11px]">
                  {action.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Light body */}
        <View className="px-5 pt-[18px] pb-5">
          <TouchableOpacity
            onPress={() => router.push("/(root)/(tabs)/assistant")}
            className="bg-white rounded-[18px] border border-[#E8E6DF] p-3.5 flex-row items-center gap-2.5 mb-[18px]"
          >
            <View className="w-[26px] h-[26px] rounded-full bg-[#4A9EFF1A] items-center justify-center">
              <View className="w-[7px] h-[7px] rounded-full bg-brand-blue" />
            </View>
            <Text className="text-brand-text-muted text-[13px] flex-1">
              Ask Welth anything about your money
            </Text>
            <Feather name="arrow-right" size={16} color="#4A9EFF" />
          </TouchableOpacity>

          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-[#1A1D26] text-sm font-medium">
              Recent transactions
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/(root)/(tabs)/transactions")}
            >
              <Text className="text-brand-text-secondary text-xs">See all</Text>
            </TouchableOpacity>
          </View>

          {/* Recent transactions list will render here once wired to Supabase */}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
