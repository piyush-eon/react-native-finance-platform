import { useUserStore } from "@/store/userStore";
import { useAuth, useUser } from "@clerk/expo";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  ScrollView,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type AccountRow = {
  id: string;
  name: string;
  type: "CASH" | "BANK" | "CREDIT_CARD" | "SAVINGS";
  balance: number;
  is_default: boolean;
};

// placeholder until wired to Supabase accounts table
const MOCK_ACCOUNTS: AccountRow[] = [
  { id: "1", name: "Cash", type: "CASH", balance: 4320, is_default: true },
  {
    id: "2",
    name: "HDFC Savings",
    type: "BANK",
    balance: 80000,
    is_default: false,
  },
];

const ACCOUNT_ICON: Record<AccountRow["type"], keyof typeof Feather.glyphMap> =
  {
    CASH: "dollar-sign",
    BANK: "home",
    CREDIT_CARD: "credit-card",
    SAVINGS: "shield",
  };

function SectionLabel({ children }: { children: string }) {
  return (
    <Text className="text-brand-text-muted text-[11px] uppercase tracking-wide mb-2 mt-6 mx-5">
      {children}
    </Text>
  );
}

function Row({
  icon,
  label,
  value,
  onPress,
  showChevron = true,
  danger = false,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  showChevron?: boolean;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      className="flex-row items-center bg-white px-4 py-3.5 border-b border-[#F0EEE7] last:border-b-0"
    >
      <View className="w-8 h-8 rounded-full bg-[#F5F4F0] items-center justify-center mr-3">
        <Feather name={icon} size={15} color={danger ? "#FF6B4A" : "#5C5F68"} />
      </View>
      <Text
        className={`flex-1 text-sm ${
          danger ? "text-brand-coral" : "text-brand-bg"
        }`}
      >
        {label}
      </Text>
      {value && (
        <Text className="text-brand-text-secondary text-xs mr-2">{value}</Text>
      )}
      {showChevron && onPress && (
        <Feather name="chevron-right" size={16} color="#BDC3C7" />
      )}
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const { user } = useUser();
  const { signOut } = useAuth();
  const router = useRouter();
  const currency = useUserStore((state) => state.currency);
  const [biometricLock, setBiometricLock] = useState(false);

  const handleSignOut = () => {
    Alert.alert("Sign out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/sign-in");
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-brand-body" edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View className="px-5 pt-3 pb-2">
          <Text className="text-brand-bg text-xl font-semibold">Profile</Text>
        </View>

        {/* User card */}
        <View className="mx-5 mt-2 bg-brand-bg rounded-2xl p-4 flex-row items-center gap-3.5">
          <View className="w-14 h-14 rounded-full bg-[#1A1D26] items-center justify-center">
            <Feather name="user" size={22} color="#8A8D96" />
          </View>
          <View className="flex-1">
            <Text className="text-white text-base font-medium">
              {user?.firstName} {user?.lastName}
            </Text>
            <Text
              className="text-brand-text-secondary text-xs mt-0.5"
              numberOfLines={1}
            >
              {user?.emailAddresses?.[0]?.emailAddress}
            </Text>
          </View>
        </View>

        {/* Accounts */}
        <SectionLabel>Accounts</SectionLabel>
        <View className="mx-5 rounded-2xl overflow-hidden border border-[#E8E6DF]">
          {MOCK_ACCOUNTS.map((account) => (
            <Row
              key={account.id}
              icon={ACCOUNT_ICON[account.type]}
              label={account.name + (account.is_default ? " (default)" : "")}
              value={`₹${account.balance.toLocaleString()}`}
              onPress={() => {}}
            />
          ))}
          <Row icon="plus" label="Add account" onPress={() => {}} />
        </View>

        {/* Preferences */}
        <SectionLabel>Preferences</SectionLabel>
        <View className="mx-5 rounded-2xl overflow-hidden border border-[#E8E6DF]">
          <Row
            icon="dollar-sign"
            label="Currency"
            value={currency}
            onPress={() => {}}
          />

          <View className="flex-row items-center bg-white px-4 py-3.5">
            <View className="w-8 h-8 rounded-full bg-[#F5F4F0] items-center justify-center mr-3">
              <Feather name="lock" size={15} color="#5C5F68" />
            </View>
            <Text className="flex-1 text-sm text-brand-bg">Biometric lock</Text>
            <Switch value={biometricLock} onValueChange={setBiometricLock} />
          </View>
        </View>

        {/* Data */}
        <SectionLabel>Data</SectionLabel>
        <View className="mx-5 rounded-2xl overflow-hidden border border-[#E8E6DF]">
          <Row icon="download" label="Export as CSV" onPress={() => {}} />
        </View>

        {/* Account actions */}
        <SectionLabel>Account</SectionLabel>
        <View className="mx-5 rounded-2xl overflow-hidden border border-[#E8E6DF]">
          <Row
            icon="log-out"
            label="Sign out"
            onPress={handleSignOut}
            showChevron={false}
            danger
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
