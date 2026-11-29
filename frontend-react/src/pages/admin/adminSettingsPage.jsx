import useProfileSettings from "../../hooks/useProfileSettings.js";
import AdminPageHeader from "../../components/admin/AdminPageHeader.jsx";
import StatusBadge from "../../components/admin/StatusBadge.jsx";
import { ProfileCard, PasswordCard } from "../../components/settings/SettingsCards.jsx";

export default function AdminSettingsPage({ currentUser, onUserUpdated }) {

    // The admin layout already loaded the user, so it is passed in (no second request)
    const settings = useProfileSettings({ initialUser: currentUser, onUpdated: onUserUpdated });

    return (
        <div className="mx-auto w-full max-w-5xl pb-6">

            <AdminPageHeader
                title="Settings"
                subtitle="Manage your administrator account."
                action={<StatusBadge tone="purple">Administrator</StatusBadge>}
            />

            <div className="grid items-start gap-6 lg:grid-cols-2">
                <ProfileCard settings={settings} />
                <PasswordCard settings={settings} />
            </div>

        </div>
    );
}