import { Megaphone } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

export default function AnnouncementBar() {
  const { settings } = useSettings();
  if (!settings.announcementEnabled || !settings.announcementText) return null;
  return (
    <div className="bg-ink text-white">
      <div className="container-page flex items-center justify-center gap-2 py-2 text-center text-xs font-medium sm:text-[13px]">
        <Megaphone className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
        <p className="truncate">{settings.announcementText}</p>
      </div>
    </div>
  );
}
