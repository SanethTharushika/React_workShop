import { Navigate } from "react-router-dom";
import useProfileSettings from "../hooks/useProfileSettings.js";
import LoadingScreen from "../components/loadingScreen.jsx";
import { ProfileCard, PasswordCard } from "../components/settings/SettingsCards.jsx";

export default function UserSettingsPage() {

    const settings = useProfileSettings();
    const { user, loadError, reload } = settings;

    if (loadError) {
        return (
            <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-4 p-6 text-center">
                <p className="text-gray-600">We couldn't load your account.</p>
                <button
                    type="button"
                    onClick={reload}
                    className="rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white transition-all
                               duration-200 hover:brightness-110 active:scale-95"
                >
                    Try again
                </button>
            </div>
        );
    }

    if (!user) return <LoadingScreen />;

    // Admins have their own settings page
    if (user.isAdmin) return <Navigate to="/admin/settings" replace />;

    return (
        <div className="h-full w-full overflow-y-auto px-4 pb-28 pt-8 lg:pb-10">
            <div className="mx-auto w-full max-w-5xl">

                <div className="mb-6">
                    <h1 className="text-3xl font-bold tracking-tight text-accent">Settings</h1>
                    <p className="mt-2 text-sm text-slate-600">Manage your profile and password.</p>
                </div>

                <div className="grid items-start gap-6 lg:grid-cols-2">
                    <ProfileCard settings={settings} />
                    <PasswordCard settings={settings} />
                </div>

            </div>
        </div>
    );
}