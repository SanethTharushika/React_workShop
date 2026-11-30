import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../utils/api.js";
import uploadMedia from "../utils/mediaUpload.js";

// Other parts of the app (for example the header) listen to this to refresh the name and picture
export const PROFILE_UPDATED_EVENT = "profile-updated";

const ALLOWED_TYPES = ["image/png", "image/jpeg"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
export const MIN_PASSWORD_LENGTH = 6;

export default function useProfileSettings({ initialUser = null, onUpdated } = {}) {

    const navigate = useNavigate();

    // The user comes from the parent (admin layout) or is loaded here (customer side)
    const [ownUser, setOwnUser] = useState(null);
    const user = initialUser || ownUser;

    const [loadError, setLoadError] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);

    const [firstName, setFirstName] = useState(initialUser?.firstName || "");
    const [lastName, setLastName] = useState(initialUser?.lastName || "");

    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState("");
    const [savingProfile, setSavingProfile] = useState(false);

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [savingPassword, setSavingPassword] = useState(false);

    const populated = useRef(initialUser != null);
    const previewRef = useRef("");

    function signOutExpired() {
        localStorage.removeItem("token");
        toast.error("Session expired. Please sign in again.");
        navigate("/signin", { replace: true });
    }

    // Load the logged-in user (skipped when the parent already provides it)
    useEffect(() => {
        if (initialUser) return;

        const token = localStorage.getItem("token");

        if (token == null) {
            navigate("/signin", { replace: true });
            return;
        }

        let active = true;
        setLoadError(false);

        api.get("/users/me", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
            .then((response) => {
                if (active) setOwnUser(response.data);
            })
            .catch((error) => {
                if (!active) return;

                const status = error?.response?.status;

                if (status === 401 || status === 403) {
                    signOutExpired();
                    return;
                }

                console.error("Failed to load user data:", error);
                setLoadError(true);
            });

        return () => {
            active = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [reloadKey]);

    // Fill the form once when the user arrives
    useEffect(() => {
        if (user && !populated.current) {
            populated.current = true;
            setFirstName(user.firstName || "");
            setLastName(user.lastName || "");
        }
    }, [user]);

    // Free the preview URL when leaving the page
    useEffect(() => {
        previewRef.current = imagePreview;
    }, [imagePreview]);

    useEffect(() => {
        return () => {
            if (previewRef.current) URL.revokeObjectURL(previewRef.current);
        };
    }, []);

    function reload() {
        setReloadKey((value) => value + 1);
    }

    function selectImage(file) {
        if (!file) return;

        if (!ALLOWED_TYPES.includes(file.type)) {
            toast.error("Only PNG or JPG images are allowed");
            return;
        }

        if (file.size > MAX_IMAGE_SIZE) {
            toast.error("The image is larger than 5 MB");
            return;
        }

        if (imagePreview) URL.revokeObjectURL(imagePreview);

        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
    }

    function discardImage() {
        if (imagePreview) URL.revokeObjectURL(imagePreview);
        setImageFile(null);
        setImagePreview("");
    }

    const profileChanged =
        Boolean(user) &&
        (firstName.trim() !== (user.firstName || "") ||
            lastName.trim() !== (user.lastName || "") ||
            imageFile !== null);

    async function updateProfile() {

        if (savingProfile || !user) return;

        if (firstName.trim() === "") {
            toast.error("First name is required.");
            return;
        }

        setSavingProfile(true);

        try {
            let imageUrl = user.image;

            if (imageFile) {
                imageUrl = await uploadMedia(imageFile);
            }

            const token = localStorage.getItem("token");

            await api.put("/users", {
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                image: imageUrl
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const updated = {
                ...user,
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                image: imageUrl
            };

            setOwnUser(updated);
            discardImage();
            toast.success("Profile updated successfully.");

            onUpdated?.(updated);
            window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT));

        } catch (error) {
            console.error("Failed to update profile:", error);

            const status = error?.response?.status;

            if (status === 401 || status === 403) {
                signOutExpired();
                return;
            }

            toast.error(error?.response?.data?.message || "Failed to update profile. Please try again.");

        } finally {
            setSavingProfile(false);
        }
    }

    async function updatePassword() {

        if (savingPassword) return;

        if (password === "") {
            toast.error("Please enter a new password.");
            return;
        }

        if (password.length < MIN_PASSWORD_LENGTH) {
            toast.error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
            return;
        }

        if (password !== confirmPassword) {
            toast.error("Passwords do not match.");
            return;
        }

        setSavingPassword(true);

        try {
            const token = localStorage.getItem("token");

            await api.post("/users/password", {
                password: password
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setPassword("");
            setConfirmPassword("");
            toast.success("Password updated successfully.");

        } catch (error) {
            console.error("Failed to update password:", error);

            const status = error?.response?.status;

            if (status === 401 || status === 403) {
                signOutExpired();
                return;
            }

            toast.error(error?.response?.data?.message || "Failed to update password. Please try again.");

        } finally {
            setSavingPassword(false);
        }
    }

    return {
        user,
        loadError,
        reload,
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
        password,
        setPassword,
        confirmPassword,
        setConfirmPassword,
        savingPassword,
        updatePassword,
    };
}