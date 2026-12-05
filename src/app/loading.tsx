import { SeberLoader } from "@/components/SeberLogo";

export default function Loading() {
  return (
    <div className="min-h-[60vh] w-full flex items-center justify-center">
      <SeberLoader
        size={34}
        layout="centered"
        label="Seber AI"
        className="text-[#1C2429] dark:text-white"
      />
    </div>
  );
}
