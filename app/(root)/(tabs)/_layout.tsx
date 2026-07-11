import { Icon, Label, NativeTabs } from "expo-router/unstable-native-tabs";

export default function TabsLayout() {
  return (
    <NativeTabs
      backgroundColor="#0B0E14"
      tintColor="#4A9EFF"
      iconColor={{ default: "#5C5F68", selected: "#4A9EFF" }}
      labelStyle={{
        default: { color: "#5C5F68" },
        selected: { color: "#4A9EFF" },
      }}
    >
      <NativeTabs.Trigger name="index">
        <Icon sf="house.fill" />
        <Label>Home</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="transactions">
        <Icon sf="list.bullet" />
        <Label>Transactions</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="add-transaction">
        <Icon sf="plus.circle.fill" />
        <Label>Add</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="assistant">
        {/* <Icon sf="cpu.fill" /> */}
        <Icon sf="brain.head.profile" />
        <Label>Assistant</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile">
        <Icon sf="person.fill" />
        <Label>Profile</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
