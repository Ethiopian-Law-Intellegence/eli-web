import { SeberLoader } from "@/components/SeberLogo";

export default function WorkspaceLoading() {
  return (
    <div className="flex-1 min-h-[60vh] w-full flex items-center justify-center">
      <SeberLoader
        size={32}
        layout="centered"
        label="Loading..."
        className="text-[#1C2429] dark:text-white"
      />
    </div>
  );
}
