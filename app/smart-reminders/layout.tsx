import ReminderEngine from "./components/ReminderEngine";
import FiredBanner from "./components/FiredBanner";

export default function SmartRemindersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ReminderEngine />
      <FiredBanner />
      {children}
    </>
  );
}
