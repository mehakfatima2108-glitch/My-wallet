import { Link, createFileRoute } from "@tanstack/react-router";
import { CircleHelp, Clock, Info, MapPin } from "lucide-react";

import { Switch } from "@/components/ui/switch";
import { Chevron, Screen, glassRow } from "@/components/wallet/ui";
import { useSettings } from "@/hooks/use-settings";
import { pageHead } from "@/lib/head";
import { shortAutoLock } from "@/lib/wallet";

export const Route = createFileRoute("/_authenticated/settings/")({
  head: () => pageHead("Settings", "MY WALLET settings."),
  component: SettingsScreen,
});

const icon = "size-8 shrink-0";

function SettingsScreen() {
  const { profile, save, error } = useSettings();
  return (
    <Screen title="My Wallet Settings" backTo="/home">
      <div className="space-y-3.5">
        <div className={glassRow}>
          <MapPin className={icon} strokeWidth={1.75} />
          <label htmlFor="location-access">Location Access</label>
          <Switch
            id="location-access"
            checked={profile.locationAccess}
            onCheckedChange={(checked) => save({ location_access: checked })}
          />
        </div>
        <Link to="/settings/auto-lock" className={glassRow}>
          <Clock className={icon} strokeWidth={1.75} />
          <span>App Auto-Lock Time</span>
          <span className="flex items-center gap-2 whitespace-nowrap">
            {shortAutoLock(profile.autoLock)} <Chevron />
          </span>
        </Link>
        <Link to="/about" className={glassRow}>
          <Info className={icon} strokeWidth={1.75} />
          <span>About the App</span>
          <Chevron />
        </Link>
        <Link to="/soon" className={glassRow}>
          <CircleHelp className={icon} strokeWidth={1.75} />
          <span>Help</span>
          <Chevron />
        </Link>
      </div>
      {error && (
        <p role="alert" className="mt-4 text-center text-destructive">
          That change didn't save. Try again.
        </p>
      )}
    </Screen>
  );
}
