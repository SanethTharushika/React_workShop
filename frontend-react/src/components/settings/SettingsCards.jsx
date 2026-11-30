import { useRef, useState } from "react";
import { FiEye, FiEyeOff, FiLock, FiUser } from "react-icons/fi";
import { MIN_PASSWORD_LENGTH } from "../../hooks/useProfileSettings.js";

const inputClass =
    "h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition " +
    "placeholder:text-slate-400 focus:border-accent focus:bg-white focus:ring-4 focus:ring-blue-100 " +
    "disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500";

function CardHeader({ icon, title, description, iconStyle = "bg-blue-50 text-accent" }) {
    return (
        <div className="mb-6 flex items-center gap-3">
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl text-lg ${iconStyle}`}>
                {icon}
            </div>
            <div>
                <h2 className="font-bold text-slate-900">{title}</h2>
                <p className="mt-0.5 text-xs text-slate-500">{description}</p>
            </div>
        </div>
    );
}

function Label({ htmlFor, children }) {
    return (
        <label htmlFor={htmlFor} className="mb-2 block text-sm font-semibold text-slate-700">
            {children}
        </label>
    );
}

function Spinner() {
    return <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />;
}

/* Profile picture, with the first letter as a fallback when it is missing or fails to load */
function Avatar({ src, name }) {
    const [failed, setFailed] = useState(false);
    const initial = (name || "?").charAt(0).toUpperCase();

    if (src && !failed) {
        return (
            <img
                src={src}
                alt="Profile"
                onError={() => setFailed(true)}
                className="h-24 w-24 shrink-0 rounded-full border-4 border-white object-cover shadow-md"
            />
        );
    }

    return (
        <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-white bg-accent text-3xl font-semibold text-white shadow-md">
            {initial}
        </span>
    );
}

export function ProfileCard({ settings }) {

    const {
        user,
        firstName,
        setFirstName,
        lastName,
        setLastName,
        imagePreview,
        selectImage,
        discardImage,
        profileChanged,
        savingProfile,
        updateProfile,
    } = settings;

    const fileRef = useRef(null);
    const photo = imagePreview || user?.image || "";

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <CardHeader
                icon={<FiUser />}
                title="Profile information"
                description="Your name and profile picture."
            />

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    updateProfile();
                }}
                className="space-y-5"
            >

                {/* Photo */}
                <div className="flex items-center gap-4">
                    <Avatar key={photo} src={photo} name={firstName || user?.email} />

                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={() => fileRef.current?.click()}
                                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700
                                           transition-all duration-200 hover:border-accent hover:text-accent active:scale-95"
                            >
                                Change photo
                            </button>

                            {imagePreview && (
                                <button
                                    type="button"
                                    onClick={discardImage}
                                    className="rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition hover:text-red-600"
                                >
                                    Discard
                                </button>
                            )}
                        </div>

                        <p className="mt-2 text-xs text-slate-400">
                            {imagePreview ? "New photo selected. Save to apply it." : "PNG or JPG, up to 5 MB"}
                        </p>
                    </div>

                    <input
                        ref={fileRef}
                        type="file"
                        accept="image/png,image/jpeg"
                        className="hidden"
                        onChange={(e) => {
                            selectImage(e.target.files?.[0]);
                            e.target.value = "";
                        }}
                    />
                </div>

                {/* Names */}
                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <Label htmlFor="settings-first-name">First name</Label>
                        <input
                            id="settings-first-name"
                            type="text"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            placeholder="First name"
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <Label htmlFor="settings-last-name">Last name</Label>
                        <input
                            id="settings-last-name"
                            type="text"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            placeholder="Last name"
                            className={inputClass}
                        />
                    </div>
                </div>

                {/* Email is read-only: the backend does not allow changing it */}
                <div>
                    <Label htmlFor="settings-email">Email</Label>
                    <input
                        id="settings-email"
                        type="email"
                        value={user?.email || ""}
                        disabled
                        className={inputClass}
                    />
                </div>

                <button
                    type="submit"
                    disabled={!profileChanged || savingProfile}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent font-semibold text-white
                               shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:brightness-110
                               active:scale-95 disabled:cursor-not-allowed disabled:opacity-50
                               disabled:hover:translate-y-0 disabled:hover:shadow-md"
                >
                    {savingProfile ? (
                        <>
                            <Spinner />
                            Saving...
                        </>
                    ) : (
                        "Update profile"
                    )}
                </button>
            </form>
        </section>
    );
}

export function PasswordCard({ settings }) {

    const {
        password,
        setPassword,
        confirmPassword,
        setConfirmPassword,
        savingPassword,
        updatePassword,
    } = settings;

    const [show, setShow] = useState(false);

    const mismatch = confirmPassword !== "" && password !== confirmPassword;
    const canSubmit = password !== "" && confirmPassword !== "" && !mismatch && !savingPassword;

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <CardHeader
                icon={<FiLock />}
                title="Change password"
                description={`Use at least ${MIN_PASSWORD_LENGTH} characters.`}
                iconStyle="bg-amber-50 text-amber-600"
            />

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    updatePassword();
                }}
                className="space-y-5"
            >
                <div>
                    <Label htmlFor="settings-new-password">New password</Label>
                    <input
                        id="settings-new-password"
                        type={show ? "text" : "password"}
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="New password"
                        className={inputClass}
                    />
                </div>

                <div>
                    <Label htmlFor="settings-confirm-password">Confirm password</Label>
                    <input
                        id="settings-confirm-password"
                        type={show ? "text" : "password"}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm new password"
                        aria-invalid={mismatch}
                        className={`${inputClass} ${mismatch ? "border-red-300 focus:border-red-400 focus:ring-red-100" : ""}`}
                    />
                    {mismatch && <p className="mt-2 text-xs font-medium text-red-600">Passwords do not match.</p>}
                </div>

                <button
                    type="button"
                    onClick={() => setShow((value) => !value)}
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-accent"
                >
                    {show ? <FiEyeOff /> : <FiEye />}
                    {show ? "Hide passwords" : "Show passwords"}
                </button>

                <button
                    type="submit"
                    disabled={!canSubmit}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent font-semibold text-white
                               shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:brightness-110
                               active:scale-95 disabled:cursor-not-allowed disabled:opacity-50
                               disabled:hover:translate-y-0 disabled:hover:shadow-md"
                >
                    {savingPassword ? (
                        <>
                            <Spinner />
                            Updating...
                        </>
                    ) : (
                        "Update password"
                    )}
                </button>
            </form>
        </section>
    );
}