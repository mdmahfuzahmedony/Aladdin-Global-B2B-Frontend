// "use client";

// import * as appAuth from "@/lib/auth-session";
// import { toast } from "react-toastify";
// import { changePassword } from "@/lib/auth-helpers";

// import { useCallback, useEffect, useMemo, useState } from "react";
// import type { FormEvent, ReactNode } from "react";
// import {
//   User,
//   MapPin,
//   Shield,
//   Bell,
//   Trash2,
//   Save,
//   Loader2,
//   LockKeyhole,
//   Globe,
//   Eye,
//   EyeOff,
//   CheckCircle2,
//   Plus,
//   Pencil,
//   Star,
//   Home,
//   BriefcaseBusiness,
//   X,
// } from "lucide-react";

// const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

// const DIVISIONS_JSON = "/Data/divisions.json";
// const DISTRICTS_JSON = "/Data/districts.json";
// const UPAZILAS_JSON = "/Data/upazilas.json";

// type Division = {
//   id: string | number;
//   name: string;
//   bn_name?: string;
// };

// type District = {
//   id: string | number;
//   division_id: string | number;
//   name: string;
//   bn_name?: string;
// };

// type Upazila = {
//   id: string | number;
//   district_id: string | number;
//   name: string;
//   bn_name?: string;
// };

// type CustomerData = {
//   fullName?: string | null;
//   phone?: string | null;
//   address?: string | null;
//   area?: string | null;
//   district?: string | null;
//   division?: string | null;
//   upazila?: string | null;
// };

// type UserData = {
//   id?: string;
//   fullName?: string | null;
//   email?: string | null;
//   phone?: string | null;
//   role?: string;
//   status?: string;
//   customer?: CustomerData | null;
// };

// type ProfileState = {
//   fullName: string;
//   email: string;
//   phone: string;
//   division: string;
//   district: string;
//   upazila: string;
//   area: string;
//   address: string;
// };

// type LoginMethod = "google" | "password" | "other";

// type AddressType = "Home" | "Office" | "Other";

// type SavedAddress = {
//   id: string;
//   fullName: string;
//   phone: string;
//   division: string;
//   district: string;
//   upazila: string;
//   area: string;
//   address: string;
//   type: AddressType;
//   isDefault: boolean;
// };

// type AddressFormState = Omit<SavedAddress, "id" | "isDefault">;

// function normalize(value?: string | null) {
//   return (value || "").trim().toLocaleLowerCase();
// }

// function matchesName(
//   item: { name: string; bn_name?: string },
//   savedName: string,
// ) {
//   const saved = normalize(savedName);
//   return (
//     !!saved &&
//     (normalize(item.name) === saved || normalize(item.bn_name) === saved)
//   );
// }

// async function readResponse(response: Response) {
//   const payload = await response.json().catch(() => ({}));

//   if (!response.ok || payload?.success === false) {
//     throw new Error(
//       payload?.message ||
//         payload?.error ||
//         `অনুরোধ ব্যর্থ হয়েছে (${response.status})`,
//     );
//   }

//   return payload;
// }

// export default function AccountSettingsPage() {
//   const [activeTab, setActiveTab] = useState<
//     "profile" | "address" | "security" | "delete"
//   >("profile");

//   const [profile, setProfile] = useState<ProfileState>({
//     fullName: "",
//     email: "",
//     phone: "",
//     division: "",
//     district: "",
//     upazila: "",
//     area: "",
//     address: "",
//   });

//   const [divisions, setDivisions] = useState<Division[]>([]);
//   const [districts, setDistricts] = useState<District[]>([]);
//   const [upazilas, setUpazilas] = useState<Upazila[]>([]);

//   const [loginMethod, setLoginMethod] = useState<LoginMethod>("other");

//   const [loading, setLoading] = useState(true);
//   const [savingProfile, setSavingProfile] = useState(false);
//   const [deletingAccount, setDeletingAccount] = useState(false);
//   const [confirmDelete, setConfirmDelete] = useState(false);

//   const [currentPassword, setCurrentPassword] = useState("");
//   const [newPassword, setNewPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [changingPassword, setChangingPassword] = useState(false);
//   const [showPasswords, setShowPasswords] = useState(false);

//   // Multiple address management is frontend-only for now.
//   const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
//   const [showAddressForm, setShowAddressForm] = useState(false);
//   const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
//   const [addressForm, setAddressForm] = useState<AddressFormState>({
//     fullName: "",
//     phone: "",
//     division: "",
//     district: "",
//     upazila: "",
//     area: "",
//     address: "",
//     type: "Home",
//   });
//   const [addressDivisionId, setAddressDivisionId] = useState("");
//   const [addressDistrictId, setAddressDistrictId] = useState("");
//   const [addressUpazilaId, setAddressUpazilaId] = useState("");

//   const loadLocationData = useCallback(async () => {
//     const [divisionResponse, districtResponse, upazilaResponse] =
//       await Promise.all([
//         fetch(DIVISIONS_JSON, { cache: "no-store" }),
//         fetch(DISTRICTS_JSON, { cache: "no-store" }),
//         fetch(UPAZILAS_JSON, { cache: "no-store" }),
//       ]);

//     if (!divisionResponse.ok || !districtResponse.ok || !upazilaResponse.ok) {
//       throw new Error(
//         "এলাকার তথ্য (JSON) লোড হয়নি। public/Data ফোল্ডার চেক করো।",
//       );
//     }

//     const [divisionData, districtData, upazilaData] = await Promise.all([
//       divisionResponse.json(),
//       districtResponse.json(),
//       upazilaResponse.json(),
//     ]);

//     if (
//       !Array.isArray(divisionData) ||
//       !Array.isArray(districtData) ||
//       !Array.isArray(upazilaData)
//     ) {
//       throw new Error("এলাকার JSON ফাইলের ফরম্যাট সঠিক নয়।");
//     }

//     setDivisions(divisionData);
//     setDistricts(districtData);
//     setUpazilas(upazilaData);

//     return {
//       divisions: divisionData as Division[],
//       districts: districtData as District[],
//       upazilas: upazilaData as Upazila[],
//     };
//   }, []);

//   const loadSettings = useCallback(async () => {
//     setLoading(true);

//     try {
//       const {
//         data: { session },
//         error: sessionError,
//       } = await appAuth.getAuthSession();

//       if (sessionError) throw sessionError;

//       if (!session?.access_token) {
//         throw new Error("তুমি লগইন করা নেই। প্রথমে লগইন করো।");
//       }

//       const {
//         data: { user: authUser },
//         error: authUserError,
//       } = await appAuth.getAuthUser();

//       if (authUserError) throw authUserError;
//       if (!authUser) throw new Error("লগইন করা ব্যবহারকারী পাওয়া যায়নি।");

//       // Supabase-এর login provider শনাক্ত করা
//       const providers: string[] =
//         authUser.app_metadata?.providers ||
//         authUser.identities
//           ?.map((identity) => identity.provider)
//           .filter((p): p is string => Boolean(p)) ||
//         [];

//       const hasEmailProvider =
//         providers.includes("password") || providers.includes("email");
//       const hasGoogleProvider = providers.includes("google");

//       setLoginMethod(
//         hasEmailProvider ? "password" : hasGoogleProvider ? "google" : "other",
//       );

//       const userResponse = await fetch(`${API_BASE_URL}/api/users/me`, {
//         method: "GET",
//         headers: {
//           Authorization: `Bearer ${session.access_token}`,
//           "Content-Type": "application/json",
//         },
//         cache: "no-store",
//       });

//       const userPayload = await readResponse(userResponse);
//       const user: UserData = userPayload?.user || userPayload;
//       const customer: CustomerData = user?.customer || {};

//       const savedDivision = customer.division || "";
//       const savedDistrict = customer.district || "";
//       const savedUpazila = customer.upazila || "";

//       setProfile({
//         fullName: user.fullName || "",
//         email: user.email || authUser.email || "",
//         phone: user.phone || "",
//         division: savedDivision,
//         district: savedDistrict,
//         upazila: savedUpazila,
//         area: customer.area || "",
//         address: customer.address || "",
//       });

//       // Legacy single customer address is shown as the initial frontend card.
//       if (customer.address || customer.area || savedDivision || savedDistrict) {
//         setSavedAddresses([
//           {
//             id: "legacy-default-address",
//             fullName: user.fullName || customer.fullName || "",
//             phone: user.phone || customer.phone || "",
//             division: savedDivision,
//             district: savedDistrict,
//             upazila: savedUpazila,
//             area: customer.area || "",
//             address: customer.address || "",
//             type: "Home",
//             isDefault: true,
//           },
//         ]);
//       }

//       await loadLocationData();
//     } catch (error) {
//       console.error("Load Settings Error:", error);
//       toast.error(
//         error instanceof Error
//           ? error.message
//           : "সেটিংস লোড করতে সমস্যা হয়েছে।",
//       );
//     } finally {
//       setLoading(false);
//     }
//   }, [loadLocationData]);

//   useEffect(() => {
//     void loadSettings();
//   }, [loadSettings]);

//   const addressDistrictOptions = useMemo(() => {
//     if (!addressDivisionId) return [];
//     return districts.filter(
//       (district) => String(district.division_id) === addressDivisionId,
//     );
//   }, [districts, addressDivisionId]);

//   const addressUpazilaOptions = useMemo(() => {
//     if (!addressDistrictId) return [];
//     return upazilas.filter(
//       (upazila) => String(upazila.district_id) === addressDistrictId,
//     );
//   }, [upazilas, addressDistrictId]);

//   function displayName(item: { name: string; bn_name?: string }) {
//     return item.bn_name ? `${item.bn_name} (${item.name})` : item.name;
//   }

//   function handleProfileChange(field: keyof ProfileState, value: string) {
//     setProfile((previous) => ({
//       ...previous,
//       [field]: value,
//     }));
//   }

//   function resetAddressForm() {
//     setAddressForm({
//       fullName: profile.fullName,
//       phone: profile.phone,
//       division: "",
//       district: "",
//       upazila: "",
//       area: "",
//       address: "",
//       type: "Home",
//     });
//     setAddressDivisionId("");
//     setAddressDistrictId("");
//     setAddressUpazilaId("");
//     setEditingAddressId(null);
//     setShowAddressForm(false);
//   }

//   function startAddAddress() {
//     resetAddressForm();
//     setAddressForm((previous) => ({
//       ...previous,
//       fullName: profile.fullName,
//       phone: profile.phone,
//     }));
//     setShowAddressForm(true);
//   }

//   function handleAddressDivisionChange(id: string) {
//     const division = divisions.find((item) => String(item.id) === id);
//     setAddressDivisionId(id);
//     setAddressDistrictId("");
//     setAddressUpazilaId("");
//     setAddressForm((previous) => ({
//       ...previous,
//       division: division?.name || "",
//       district: "",
//       upazila: "",
//     }));
//   }

//   function handleAddressDistrictChange(id: string) {
//     const district = addressDistrictOptions.find((item) => String(item.id) === id);
//     setAddressDistrictId(id);
//     setAddressUpazilaId("");
//     setAddressForm((previous) => ({
//       ...previous,
//       district: district?.name || "",
//       upazila: "",
//     }));
//   }

//   function handleAddressUpazilaChange(id: string) {
//     const upazila = addressUpazilaOptions.find((item) => String(item.id) === id);
//     setAddressUpazilaId(id);
//     setAddressForm((previous) => ({
//       ...previous,
//       upazila: upazila?.name || "",
//     }));
//   }

//   function startEditAddress(address: SavedAddress) {
//     const division = divisions.find((item) => matchesName(item, address.division));
//     const divisionId = division ? String(division.id) : "";
//     const district = districts.find(
//       (item) => String(item.division_id) === divisionId && matchesName(item, address.district),
//     );
//     const districtId = district ? String(district.id) : "";
//     const upazila = upazilas.find(
//       (item) => String(item.district_id) === districtId && matchesName(item, address.upazila),
//     );

//     setAddressForm({
//       fullName: address.fullName,
//       phone: address.phone,
//       division: address.division,
//       district: address.district,
//       upazila: address.upazila,
//       area: address.area,
//       address: address.address,
//       type: address.type,
//     });
//     setAddressDivisionId(divisionId);
//     setAddressDistrictId(districtId);
//     setAddressUpazilaId(upazila ? String(upazila.id) : "");
//     setEditingAddressId(address.id);
//     setShowAddressForm(true);
//   }

//   function handleSaveAddress(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     if (!addressForm.fullName.trim() || !addressForm.phone.trim() || !addressForm.division || !addressForm.district || !addressForm.address.trim()) {
//       toast.warning("নাম, ফোন নম্বর, বিভাগ, জেলা ও সম্পূর্ণ ঠিকানা পূরণ করো।");
//       return;
//     }

//     const editing = editingAddressId !== null;
//     const nextAddress: SavedAddress = {
//       ...addressForm,
//       id: editingAddressId || `address-${Date.now()}`,
//       isDefault: editing
//         ? Boolean(savedAddresses.find((item) => item.id === editingAddressId)?.isDefault)
//         : savedAddresses.length === 0,
//     };

//     const nextAddresses = editing
//       ? savedAddresses.map((item) => item.id === editingAddressId ? nextAddress : item)
//       : [...savedAddresses, nextAddress];

//     setSavedAddresses(nextAddresses);
//     console.log(editing ? "[Address Updated]" : "[Address Added]", nextAddress);
//     console.log("[All Addresses]", nextAddresses);
//     toast.success(editing ? "ঠিকানা আপডেট হয়েছে।" : "নতুন ঠিকানা যোগ হয়েছে।");
//     resetAddressForm();
//   }

//   function handleSetDefaultAddress(id: string) {
//     const nextAddresses = savedAddresses.map((item) => ({
//       ...item,
//       isDefault: item.id === id,
//     }));
//     setSavedAddresses(nextAddresses);
//     console.log("[Default Address Changed]", nextAddresses);
//     toast.success("ডিফল্ট ঠিকানা পরিবর্তন হয়েছে।");
//   }

//   function handleDeleteAddress(id: string) {
//     const nextAddresses = savedAddresses.filter((item) => item.id !== id);
//     if (savedAddresses.find((item) => item.id === id)?.isDefault && nextAddresses.length > 0) {
//       nextAddresses[0] = { ...nextAddresses[0], isDefault: true };
//     }
//     setSavedAddresses(nextAddresses);
//     console.log("[Address Deleted]", id);
//     console.log("[All Addresses]", nextAddresses);
//     toast.success("ঠিকানা মুছে ফেলা হয়েছে।");
//   }

//   async function handleSaveProfile() {
//     try {
//       setSavingProfile(true);

//       const {
//         data: { session },
//         error: sessionError,
//       } = await appAuth.getAuthSession();

//       if (sessionError) throw sessionError;

//       if (!session?.access_token) {
//         throw new Error("তুমি লগইন করা নেই।");
//       }

//       const response = await fetch(`${API_BASE_URL}/api/users/me`, {
//         method: "PATCH",
//         headers: {
//           Authorization: `Bearer ${session.access_token}`,
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           fullName: profile.fullName.trim(),
//           email: profile.email.trim(),
//           phone: profile.phone.trim(),
//           division: profile.division,
//           district: profile.district,
//           upazila: profile.upazila,
//           area: profile.area.trim(),
//           address: profile.address.trim(),
//         }),
//       });

//       await readResponse(response);
//       toast.success("প্রোফাইল সফলভাবে সংরক্ষণ করা হয়েছে।");
//     } catch (error) {
//       console.error("Save Profile Error:", error);
//       toast.error(
//         error instanceof Error
//           ? error.message
//           : "প্রোফাইল সংরক্ষণ করতে সমস্যা হয়েছে।",
//       );
//     } finally {
//       setSavingProfile(false);
//     }
//   }

//   async function handleChangePassword() {
//     if (loginMethod !== "password") {
//       toast.warning("এই লগইন পদ্ধতিতে পাসওয়ার্ড পরিবর্তন করা যায় না।");
//       return;
//     }

//     if (!currentPassword || !newPassword || !confirmPassword) {
//       toast.warning("সব পাসওয়ার্ড ঘর পূরণ করো।");
//       return;
//     }

//     if (newPassword.length < 8) {
//       toast.warning("নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।");
//       return;
//     }

//     if (newPassword !== confirmPassword) {
//       toast.warning("নতুন পাসওয়ার্ড ও নিশ্চিত পাসওয়ার্ড মিলছে না।");
//       return;
//     }

//     if (currentPassword === newPassword) {
//       toast.warning("নতুন পাসওয়ার্ড আগের পাসওয়ার্ড থেকে আলাদা হতে হবে।");
//       return;
//     }

//     try {
//       setChangingPassword(true);

//       await changePassword(currentPassword, newPassword);

//       setCurrentPassword("");
//       setNewPassword("");
//       setConfirmPassword("");

//       toast.success("পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে।");
//     } catch (error) {
//       console.error("Change Password Error:", error);
//       toast.error(
//         error instanceof Error
//           ? error.message
//           : "পাসওয়ার্ড পরিবর্তন করতে সমস্যা হয়েছে।",
//       );
//     } finally {
//       setChangingPassword(false);
//     }
//   }

//   async function handleDeleteAccount() {
//     if (!confirmDelete) {
//       setConfirmDelete(true);
//       return;
//     }

//     try {
//       setDeletingAccount(true);

//       const {
//         data: { session },
//         error: sessionError,
//       } = await appAuth.getAuthSession();

//       if (sessionError) throw sessionError;

//       if (!session?.access_token) {
//         throw new Error("তুমি লগইন করা নেই।");
//       }

//       const response = await fetch(`${API_BASE_URL}/api/users/me`, {
//         method: "DELETE",
//         headers: {
//           Authorization: `Bearer ${session.access_token}`,
//         },
//       });

//       await readResponse(response);
//       await appAuth.signOut();

//       toast.info("তোমার অ্যাকাউন্ট ডিলিট করা হয়েছে।");
//       window.location.href = "/sign-in";
//     } catch (error) {
//       console.error("Delete Account Error:", error);
//       toast.error(
//         error instanceof Error
//           ? error.message
//           : "অ্যাকাউন্ট ডিলিট করতে সমস্যা হয়েছে।",
//       );
//     } finally {
//       setDeletingAccount(false);
//     }
//   }

//   if (loading) {
//     return (
//       <div className="flex min-h-[600px] items-center justify-center bg-slate-50">
//         <div className="flex items-center gap-2 text-sm text-slate-600">
//           <Loader2 className="h-5 w-5 animate-spin" />
//           সেটিংস লোড হচ্ছে...
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-slate-50 px-4 py-8">
//       <div className="mx-auto max-w-[1200px]">
//         <div className="mb-6">
//           <h1 className="text-2xl font-bold text-[#12233F]">
//             অ্যাকাউন্ট সেটিংস
//           </h1>
//           <p className="mt-1 text-sm text-slate-500">
//             তোমার অ্যাকাউন্টের তথ্য ও পছন্দ এখান থেকে ম্যানেজ করো।
//           </p>
//         </div>

//         <div className="grid gap-6 md:grid-cols-[240px_1fr]">
//           <div className="h-fit rounded-2xl bg-white p-3 shadow-sm">
//             <SidebarButton
//               active={activeTab === "profile"}
//               icon={<User className="h-4 w-4" />}
//               label="প্রোফাইল"
//               onClick={() => setActiveTab("profile")}
//             />

//             <SidebarButton
//               active={activeTab === "address"}
//               icon={<MapPin className="h-4 w-4" />}
//               label="ঠিকানা"
//               onClick={() => setActiveTab("address")}
//             />

//             <SidebarButton
//               active={activeTab === "security"}
//               icon={<Shield className="h-4 w-4" />}
//               label="নিরাপত্তা"
//               onClick={() => setActiveTab("security")}
//             />

//             <button
//               type="button"
//               disabled
//               title="নোটিফিকেশন আপাতত বন্ধ রাখা হয়েছে"
//               className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-400 opacity-60"
//             >
//               <Bell className="h-4 w-4" />
//               নোটিফিকেশন (শীঘ্রই আসছে)
//             </button>

//             <button
//               type="button"
//               onClick={() => {
//                 setConfirmDelete(false);
//                 setActiveTab("delete");
//               }}
//               className={`mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
//                 activeTab === "delete"
//                   ? "bg-red-50 text-red-600"
//                   : "text-red-500 hover:bg-red-50"
//               }`}
//             >
//               <Trash2 className="h-4 w-4" />
//               অ্যাকাউন্ট ডিলিট
//             </button>
//           </div>

//           <div className="rounded-2xl bg-white p-6 shadow-sm">
//             {activeTab === "profile" && (
//               <section>
//                 <SectionHeader
//                   title="প্রোফাইলের তথ্য"
//                   description="তোমার অ্যাকাউন্টের মূল তথ্য আপডেট করো।"
//                 />

//                 <div className="grid gap-5 md:grid-cols-2">
//                   <InputField
//                     label="পূর্ণ নাম"
//                     value={profile.fullName}
//                     onChange={(value) => handleProfileChange("fullName", value)}
//                   />

//                   <InputField
//                     label="ইমেইল"
//                     type="email"
//                     value={profile.email}
//                     onChange={(value) => handleProfileChange("email", value)}
//                   />

//                   <InputField
//                     label="ফোন নম্বর"
//                     value={profile.phone}
//                     onChange={(value) => handleProfileChange("phone", value)}
//                   />
//                 </div>

//                 <SaveButton
//                   loading={savingProfile}
//                   text="পরিবর্তন সংরক্ষণ করো"
//                   onClick={handleSaveProfile}
//                 />
//               </section>
//             )}

//             {activeTab === "address" && (
//               <section>
//                 <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
//                   <div>
//                     <h2 className="text-lg font-semibold text-[#12233F]">আমার ডেলিভারি ঠিকানা</h2>
//                     <p className="mt-1 text-sm text-slate-500">তোমার একাধিক ঠিকানা যোগ করো এবং অর্ডারের সময় ব্যবহার করার জন্য একটি Default ঠিকানা বেছে নাও।</p>
//                   </div>
//                   {!showAddressForm && (
//                     <button type="button" onClick={startAddAddress} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#12233F] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1a3155]">
//                       <Plus className="h-4 w-4" /> Add Another Location
//                     </button>
//                   )}
//                 </div>

//                 {savedAddresses.length === 0 && !showAddressForm && (
//                   <div className="mb-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center">
//                     <MapPin className="mx-auto h-9 w-9 text-slate-400" />
//                     <h3 className="mt-3 font-semibold text-slate-700">এখনো কোনো ঠিকানা যোগ করা হয়নি</h3>
//                     <p className="mt-1 text-sm text-slate-500">Add Another Location বাটনে ক্লিক করে প্রথম ঠিকানাটি যোগ করো।</p>
//                   </div>
//                 )}

//                 {savedAddresses.length > 0 && (
//                   <div className="mb-6 grid gap-4 lg:grid-cols-2">
//                     {savedAddresses.map((item) => (
//                       <article key={item.id} className={`rounded-2xl border p-5 transition ${item.isDefault ? "border-[#D6A419] bg-amber-50/40" : "border-slate-200 bg-white"}`}>
//                         <div className="flex items-start justify-between gap-3">
//                           <div className="flex min-w-0 items-center gap-2">
//                             <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#12233F]">
//                               {item.type === "Office" ? <BriefcaseBusiness className="h-5 w-5" /> : item.type === "Home" ? <Home className="h-5 w-5" /> : <MapPin className="h-5 w-5" />}
//                             </div>
//                             <div className="min-w-0">
//                               <div className="flex flex-wrap items-center gap-2">
//                                 <h3 className="font-semibold text-[#12233F]">{item.fullName}</h3>
//                                 <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">{item.type}</span>
//                               </div>
//                               <p className="mt-1 text-sm text-slate-600">{item.phone}</p>
//                             </div>
//                           </div>
//                           {item.isDefault && <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800"><Star className="h-3 w-3 fill-current" /> Default</span>}
//                         </div>
//                         <div className="mt-4 flex gap-2 text-sm leading-6 text-slate-600">
//                           <MapPin className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
//                           <p>{[item.address, item.area, item.upazila, item.district, item.division].filter(Boolean).join(", ")}</p>
//                         </div>
//                         <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
//                           <div className="flex flex-wrap gap-3">
//                             <button type="button" onClick={() => startEditAddress(item)} className="inline-flex items-center gap-1.5 text-sm font-medium text-[#12233F] hover:text-[#D6A419]"><Pencil className="h-4 w-4" /> Edit</button>
//                             <button type="button" onClick={() => handleDeleteAddress(item.id)} className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600 hover:text-red-700"><Trash2 className="h-4 w-4" /> Delete</button>
//                           </div>
//                           {!item.isDefault && <button type="button" onClick={() => handleSetDefaultAddress(item.id)} className="text-sm font-medium text-[#12233F] underline-offset-4 hover:underline">Set as Default</button>}
//                         </div>
//                       </article>
//                     ))}
//                   </div>
//                 )}

//                 {showAddressForm && (
//                   <form onSubmit={handleSaveAddress} className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
//                     <div className="mb-5 flex items-center justify-between gap-3">
//                       <div>
//                         <h3 className="font-semibold text-[#12233F]">{editingAddressId ? "ঠিকানা পরিবর্তন করো" : "নতুন ডেলিভারি ঠিকানা যোগ করো"}</h3>
//                         <p className="mt-1 text-sm text-slate-500">নিচের তথ্যগুলো পূরণ করে ঠিকানা সংরক্ষণ করো।</p>
//                       </div>
//                       <button type="button" onClick={resetAddressForm} aria-label="Close address form" className="rounded-lg p-2 text-slate-500 hover:bg-white hover:text-slate-800"><X className="h-5 w-5" /></button>
//                     </div>

//                     <div className="grid gap-5 md:grid-cols-2">
//                       <InputField label="পূর্ণ নাম" value={addressForm.fullName} onChange={(value) => setAddressForm((p) => ({ ...p, fullName: value }))} placeholder="যার নামে ঠিকানা থাকবে" />
//                       <InputField label="ফোন নম্বর" value={addressForm.phone} onChange={(value) => setAddressForm((p) => ({ ...p, phone: value }))} placeholder="01XXXXXXXXX" />
//                       <SelectField label="বিভাগ" value={addressDivisionId} onChange={handleAddressDivisionChange} options={divisions.map((item) => ({ id: String(item.id), label: displayName(item) }))} placeholder="বিভাগ নির্বাচন করো" />
//                       <SelectField label="জেলা" value={addressDistrictId} onChange={handleAddressDistrictChange} disabled={!addressDivisionId} options={addressDistrictOptions.map((item) => ({ id: String(item.id), label: displayName(item) }))} placeholder="জেলা নির্বাচন করো" />
//                       <SelectField label="উপজেলা" value={addressUpazilaId} onChange={handleAddressUpazilaChange} disabled={!addressDistrictId} options={addressUpazilaOptions.map((item) => ({ id: String(item.id), label: displayName(item) }))} placeholder="উপজেলা নির্বাচন করো" />
//                       <InputField label="এলাকা" value={addressForm.area} onChange={(value) => setAddressForm((p) => ({ ...p, area: value }))} placeholder="এলাকা / ইউনিয়ন / ওয়ার্ড" />
//                       <div>
//                         <label className="mb-2 block text-sm font-medium text-slate-700">ঠিকানার ধরন</label>
//                         <select value={addressForm.type} onChange={(event) => setAddressForm((p) => ({ ...p, type: event.target.value as AddressType }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#D6A419] focus:ring-1 focus:ring-[#D6A419]">
//                           <option value="Home">Home</option><option value="Office">Office</option><option value="Other">Other</option>
//                         </select>
//                       </div>
//                       <div className="md:col-span-2">
//                         <label className="mb-2 block text-sm font-medium text-slate-700">সম্পূর্ণ ঠিকানা</label>
//                         <textarea required value={addressForm.address} onChange={(event) => setAddressForm((p) => ({ ...p, address: event.target.value }))} rows={3} placeholder="বাড়ি, রাস্তা, গ্রাম, ল্যান্ডমার্ক..." className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#D6A419] focus:ring-1 focus:ring-[#D6A419]" />
//                       </div>
//                     </div>
//                     <div className="mt-6 flex flex-col-reverse justify-end gap-3 sm:flex-row">
//                       <button type="button" onClick={resetAddressForm} className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-100">বাতিল</button>
//                       <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#12233F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1a3155]"><Save className="h-4 w-4" /> {editingAddressId ? "পরিবর্তন সংরক্ষণ" : "ঠিকানা যোগ করো"}</button>
//                     </div>
//                   </form>
//                 )}

//                 <p className="mt-5 rounded-xl bg-blue-50 px-4 py-3 text-xs leading-5 text-blue-700">ডেমো মোড: নতুন ঠিকানাগুলো আপাতত শুধু এই পেজের React State-এ রাখা হচ্ছে। Console খুললে Add, Edit, Delete ও Default পরিবর্তনের Data দেখতে পাবে। Refresh করলে নতুন যোগ করা ঠিকানাগুলো মুছে যাবে।</p>
//               </section>
//             )}

//             {activeTab === "security" && (
//               <section>
//                 <SectionHeader
//                   title="নিরাপত্তা"
//                   description="তোমার অ্যাকাউন্টের লগইন নিরাপত্তা ম্যানেজ করো।"
//                 />

//                 <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
//                   <div className="flex items-start gap-3">
//                     {loginMethod === "google" ? (
//                       <Globe className="mt-0.5 h-5 w-5 text-[#12233F]" />
//                     ) : (
//                       <LockKeyhole className="mt-0.5 h-5 w-5 text-[#12233F]" />
//                     )}

//                     <div className="flex-1">
//                       <h3 className="font-medium text-slate-800">
//                         লগইন পদ্ধতি
//                       </h3>

//                       {loginMethod === "google" ? (
//                         <>
//                           <p className="mt-1 text-sm leading-6 text-slate-500">
//                             তুমি Google দিয়ে লগইন করেছ। তোমার অ্যাকাউন্ট
//                             Google-এর সঙ্গে সংযুক্ত আছে।
//                           </p>

//                           <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-sm font-medium text-green-700">
//                             <CheckCircle2 className="h-4 w-4" />
//                             Google-এর সঙ্গে সংযুক্ত
//                           </div>
//                         </>
//                       ) : loginMethod === "password" ? (
//                         <p className="mt-1 text-sm leading-6 text-slate-500">
//                           তুমি ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করেছ। নিচে
//                           পাসওয়ার্ড পরিবর্তন করতে পারবে।
//                         </p>
//                       ) : (
//                         <p className="mt-1 text-sm leading-6 text-slate-500">
//                           এই লগইন পদ্ধতির জন্য পাসওয়ার্ড পরিবর্তন এখানে
//                           উপলভ্য নয়।
//                         </p>
//                       )}
//                     </div>
//                   </div>
//                 </div>

//                 {loginMethod === "password" && (
//                   <>
//                     <div className="mb-6">
//                       <h3 className="font-semibold text-[#12233F]">
//                         পাসওয়ার্ড পরিবর্তন
//                       </h3>
//                       <p className="mt-1 text-sm text-slate-500">
//                         নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।
//                       </p>
//                     </div>

//                     <form
//                       className="max-w-xl space-y-5"
//                       onSubmit={(event) => {
//                         event.preventDefault();
//                         void handleChangePassword();
//                       }}
//                     >
//                       <PasswordField
//                         label="বর্তমান পাসওয়ার্ড"
//                         value={currentPassword}
//                         onChange={setCurrentPassword}
//                         visible={showPasswords}
//                         autoComplete="current-password"
//                         placeholder="বর্তমান পাসওয়ার্ড লেখো"
//                       />

//                       <PasswordField
//                         label="নতুন পাসওয়ার্ড"
//                         value={newPassword}
//                         onChange={setNewPassword}
//                         visible={showPasswords}
//                         autoComplete="new-password"
//                         placeholder="কমপক্ষে ৮ অক্ষর"
//                         minLength={8}
//                       />

//                       <PasswordField
//                         label="নতুন পাসওয়ার্ড নিশ্চিত করো"
//                         value={confirmPassword}
//                         onChange={setConfirmPassword}
//                         visible={showPasswords}
//                         autoComplete="new-password"
//                         placeholder="নতুন পাসওয়ার্ড আবার লেখো"
//                         minLength={8}
//                       />

//                       <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
//                         <input
//                           type="checkbox"
//                           checked={showPasswords}
//                           onChange={(event) =>
//                             setShowPasswords(event.target.checked)
//                           }
//                           className="h-4 w-4 accent-[#12233F]"
//                         />
//                         পাসওয়ার্ড দেখাও
//                       </label>

//                       <div className="flex justify-end">
//                         <button
//                           type="submit"
//                           disabled={changingPassword}
//                           className="flex items-center gap-2 rounded-xl bg-[#12233F] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1a3155] disabled:cursor-not-allowed disabled:opacity-60"
//                         >
//                           {changingPassword ? (
//                             <Loader2 className="h-4 w-4 animate-spin" />
//                           ) : (
//                             <Shield className="h-4 w-4" />
//                           )}

//                           {changingPassword
//                             ? "পাসওয়ার্ড পরিবর্তন হচ্ছে..."
//                             : "পাসওয়ার্ড পরিবর্তন করো"}
//                         </button>
//                       </div>
//                     </form>
//                   </>
//                 )}
//               </section>
//             )}

//             {activeTab === "delete" && (
//               <section>
//                 <SectionHeader
//                   title="অ্যাকাউন্ট ডিলিট"
//                   description="তোমার অ্যাকাউন্ট স্থায়ীভাবে ডিলিট করো।"
//                 />

//                 <div className="rounded-xl border border-red-200 bg-red-50 p-5">
//                   <div className="flex items-start gap-3">
//                     <Trash2 className="mt-0.5 h-5 w-5 text-red-600" />

//                     <div>
//                       <h3 className="font-medium text-red-700">
//                         অ্যাকাউন্ট ডিলিট করা
//                       </h3>
//                       <p className="mt-1 text-sm leading-6 text-red-600">
//                         এই কাজটি স্থায়ী। অ্যাকাউন্ট ডিলিট করলে তোমার তথ্য ও
//                         অ্যাকাউন্টে প্রবেশের সুযোগ হারাতে পারো।
//                       </p>
//                     </div>
//                   </div>

//                   {confirmDelete && (
//                     <p className="mt-4 text-sm font-medium text-red-700">
//                       তুমি কি নিশ্চিত যে অ্যাকাউন্টটি স্থায়ীভাবে ডিলিট করতে চাও?
//                     </p>
//                   )}

//                   <div className="mt-5 flex flex-wrap justify-end gap-3">
//                     {confirmDelete && (
//                       <button
//                         type="button"
//                         onClick={() => setConfirmDelete(false)}
//                         disabled={deletingAccount}
//                         className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
//                       >
//                         বাতিল
//                       </button>
//                     )}

//                     <button
//                       type="button"
//                       onClick={() => void handleDeleteAccount()}
//                       disabled={deletingAccount}
//                       className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
//                     >
//                       {deletingAccount ? (
//                         <Loader2 className="h-4 w-4 animate-spin" />
//                       ) : (
//                         <Trash2 className="h-4 w-4" />
//                       )}

//                       {deletingAccount
//                         ? "ডিলিট হচ্ছে..."
//                         : confirmDelete
//                           ? "ডিলিট নিশ্চিত করো"
//                           : "আমার অ্যাকাউন্ট ডিলিট করো"}
//                     </button>
//                   </div>
//                 </div>
//               </section>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// function SidebarButton({
//   active,
//   icon,
//   label,
//   onClick,
// }: {
//   active: boolean;
//   icon: ReactNode;
//   label: string;
//   onClick: () => void;
// }) {
//   return (
//     <button
//       type="button"
//       onClick={onClick}
//       className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
//         active ? "bg-[#12233F] text-white" : "text-slate-600 hover:bg-slate-100"
//       }`}
//     >
//       {icon}
//       {label}
//     </button>
//   );
// }

// function SectionHeader({
//   title,
//   description,
// }: {
//   title: string;
//   description: string;
// }) {
//   return (
//     <div className="mb-6">
//       <h2 className="text-lg font-semibold text-[#12233F]">{title}</h2>
//       <p className="mt-1 text-sm text-slate-500">{description}</p>
//     </div>
//   );
// }

// function InputField({
//   label,
//   value,
//   onChange,
//   type = "text",
//   placeholder,
// }: {
//   label: string;
//   value: string;
//   onChange: (value: string) => void;
//   type?: string;
//   placeholder?: string;
// }) {
//   return (
//     <div>
//       <label className="mb-2 block text-sm font-medium text-slate-700">
//         {label}
//       </label>
//       <input
//         type={type}
//         value={value}
//         placeholder={placeholder}
//         onChange={(event) => onChange(event.target.value)}
//         className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#D6A419] focus:ring-1 focus:ring-[#D6A419]"
//       />
//     </div>
//   );
// }

// function PasswordField({
//   label,
//   value,
//   onChange,
//   visible,
//   autoComplete,
//   placeholder,
//   minLength,
// }: {
//   label: string;
//   value: string;
//   onChange: (value: string) => void;
//   visible: boolean;
//   autoComplete: string;
//   placeholder: string;
//   minLength?: number;
// }) {
//   return (
//     <div>
//       <label className="mb-2 block text-sm font-medium text-slate-700">
//         {label}
//       </label>

//       <div className="relative">
//         <input
//           type={visible ? "text" : "password"}
//           value={value}
//           onChange={(event) => onChange(event.target.value)}
//           autoComplete={autoComplete}
//           placeholder={placeholder}
//           minLength={minLength}
//           required
//           className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-sm outline-none transition focus:border-[#D6A419] focus:ring-1 focus:ring-[#D6A419]"
//         />
//         <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
//           {visible ? (
//             <EyeOff className="h-4 w-4" />
//           ) : (
//             <Eye className="h-4 w-4" />
//           )}
//         </span>
//       </div>
//     </div>
//   );
// }

// function SelectField({
//   label,
//   value,
//   onChange,
//   options,
//   placeholder,
//   disabled = false,
// }: {
//   label: string;
//   value: string;
//   onChange: (value: string) => void;
//   options: { id: string; label: string }[];
//   placeholder: string;
//   disabled?: boolean;
// }) {
//   return (
//     <div>
//       <label className="mb-2 block text-sm font-medium text-slate-700">
//         {label}
//       </label>
//       <select
//         value={value}
//         onChange={(event) => onChange(event.target.value)}
//         disabled={disabled}
//         className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#D6A419] focus:ring-1 focus:ring-[#D6A419] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
//       >
//         <option value="">{placeholder}</option>
//         {options.map((option) => (
//           <option key={option.id} value={option.id}>
//             {option.label}
//           </option>
//         ))}
//       </select>
//     </div>
//   );
// }

// function SaveButton({
//   loading,
//   text,
//   onClick,
// }: {
//   loading: boolean;
//   text: string;
//   onClick: () => void;
// }) {
//   return (
//     <div className="mt-6 flex justify-end">
//       <button
//         type="button"
//         onClick={onClick}
//         disabled={loading}
//         className="flex items-center gap-2 rounded-xl bg-[#12233F] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1a3155] disabled:cursor-not-allowed disabled:opacity-60"
//       >
//         {loading ? (
//           <Loader2 className="h-4 w-4 animate-spin" />
//         ) : (
//           <Save className="h-4 w-4" />
//         )}
//         {loading ? "সংরক্ষণ হচ্ছে..." : text}
//       </button>
//     </div>
//   );
// } 


"use client";

import * as appAuth from "@/lib/auth-session";
import { toast } from "react-toastify";
import { changePassword } from "@/lib/auth-helpers";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  User,
  MapPin,
  Shield,
  Bell,
  Trash2,
  Save,
  Loader2,
  LockKeyhole,
  Globe,
  Eye,
  EyeOff,
  CheckCircle2,
  Plus,
  Pencil,
  Star,
  Home,
  BriefcaseBusiness,
  X,
} from "lucide-react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

const DIVISIONS_JSON = "/Data/divisions.json";
const DISTRICTS_JSON = "/Data/districts.json";
const UPAZILAS_JSON = "/Data/upazilas.json";

type Division = {
  id: string | number;
  name: string;
  bn_name?: string;
};

type District = {
  id: string | number;
  division_id: string | number;
  name: string;
  bn_name?: string;
};

type Upazila = {
  id: string | number;
  district_id: string | number;
  name: string;
  bn_name?: string;
};

type CustomerData = {
  fullName?: string | null;
  phone?: string | null;
  address?: string | null;
  area?: string | null;
  district?: string | null;
  division?: string | null;
  upazila?: string | null;
};

type UserData = {
  id?: string;
  fullName?: string | null;
  email?: string | null;
  phone?: string | null;
  role?: string;
  status?: string;
  customer?: CustomerData | null;
};

type ProfileState = {
  fullName: string;
  email: string;
  phone: string;
  division: string;
  district: string;
  upazila: string;
  area: string;
  address: string;
};

type LoginMethod = "google" | "password" | "other";

type AddressType = "Home" | "Office" | "Other";

type SavedAddress = {
  id: string;
  division: string;
  district: string;
  upazila: string;
  area: string;
  address: string;
  type: AddressType;
  isDefault: boolean;
};

type AddressFormState = Omit<SavedAddress, "id" | "isDefault">;

const SAVED_ADDRESSES_STORAGE_KEY = "aladdin_customer_saved_addresses";

function normalize(value?: string | null) {
  return (value || "").trim().toLocaleLowerCase();
}

function matchesName(
  item: { name: string; bn_name?: string },
  savedName: string,
) {
  const saved = normalize(savedName);
  return (
    !!saved &&
    (normalize(item.name) === saved || normalize(item.bn_name) === saved)
  );
}

async function readResponse(response: Response) {
  const payload = await response.json().catch(() => ({}));

  if (!response.ok || payload?.success === false) {
    throw new Error(
      payload?.message ||
        payload?.error ||
        `অনুরোধ ব্যর্থ হয়েছে (${response.status})`,
    );
  }

  return payload;
}

export default function AccountSettingsPage() {
  const [activeTab, setActiveTab] = useState<
    "profile" | "address" | "security" | "delete"
  >("profile");

  const [profile, setProfile] = useState<ProfileState>({
    fullName: "",
    email: "",
    phone: "",
    division: "",
    district: "",
    upazila: "",
    area: "",
    address: "",
  });

  const [divisions, setDivisions] = useState<Division[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [upazilas, setUpazilas] = useState<Upazila[]>([]);

  const [loginMethod, setLoginMethod] = useState<LoginMethod>("other");

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);

  // Multiple address management is frontend-only for now.
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(SAVED_ADDRESSES_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedAddress[]) : [];
    } catch (error) {
      console.error("Saved address read error:", error);
      return [];
    }
  });
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addressForm, setAddressForm] = useState<AddressFormState>({
    division: "",
    district: "",
    upazila: "",
    area: "",
    address: "",
    type: "Home",
  });
  const [addressDivisionId, setAddressDivisionId] = useState("");
  const [addressDistrictId, setAddressDistrictId] = useState("");
  const [addressUpazilaId, setAddressUpazilaId] = useState("");

  const loadLocationData = useCallback(async () => {
    const [divisionResponse, districtResponse, upazilaResponse] =
      await Promise.all([
        fetch(DIVISIONS_JSON, { cache: "no-store" }),
        fetch(DISTRICTS_JSON, { cache: "no-store" }),
        fetch(UPAZILAS_JSON, { cache: "no-store" }),
      ]);

    if (!divisionResponse.ok || !districtResponse.ok || !upazilaResponse.ok) {
      throw new Error(
        "এলাকার তথ্য (JSON) লোড হয়নি। public/Data ফোল্ডার চেক করো।",
      );
    }

    const [divisionData, districtData, upazilaData] = await Promise.all([
      divisionResponse.json(),
      districtResponse.json(),
      upazilaResponse.json(),
    ]);

    if (
      !Array.isArray(divisionData) ||
      !Array.isArray(districtData) ||
      !Array.isArray(upazilaData)
    ) {
      throw new Error("এলাকার JSON ফাইলের ফরম্যাট সঠিক নয়।");
    }

    setDivisions(divisionData);
    setDistricts(districtData);
    setUpazilas(upazilaData);

    return {
      divisions: divisionData as Division[],
      districts: districtData as District[],
      upazilas: upazilaData as Upazila[],
    };
  }, []);

  const loadSettings = useCallback(async () => {
    setLoading(true);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await appAuth.getAuthSession();

      if (sessionError) throw sessionError;

      if (!session?.access_token) {
        throw new Error("তুমি লগইন করা নেই। প্রথমে লগইন করো।");
      }

      const {
        data: { user: authUser },
        error: authUserError,
      } = await appAuth.getAuthUser();

      if (authUserError) throw authUserError;
      if (!authUser) throw new Error("লগইন করা ব্যবহারকারী পাওয়া যায়নি।");

      // Supabase-এর login provider শনাক্ত করা
      const providers: string[] =
        authUser.app_metadata?.providers ||
        authUser.identities
          ?.map((identity) => identity.provider)
          .filter((p): p is string => Boolean(p)) ||
        [];

      const hasEmailProvider =
        providers.includes("password") || providers.includes("email");
      const hasGoogleProvider = providers.includes("google");

      setLoginMethod(
        hasEmailProvider ? "password" : hasGoogleProvider ? "google" : "other",
      );

      const userResponse = await fetch(`${API_BASE_URL}/api/users/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });

      const userPayload = await readResponse(userResponse);
      const user: UserData = userPayload?.user || userPayload;
      const customer: CustomerData = user?.customer || {};

      const savedDivision = customer.division || "";
      const savedDistrict = customer.district || "";
      const savedUpazila = customer.upazila || "";

      setProfile({
        fullName: user.fullName || "",
        email: user.email || authUser.email || "",
        phone: user.phone || "",
        division: savedDivision,
        district: savedDistrict,
        upazila: savedUpazila,
        area: customer.area || "",
        address: customer.address || "",
      });

      // Legacy single customer address is shown as the initial frontend card.
      if (customer.address || customer.area || savedDivision || savedDistrict) {
        setSavedAddresses((current) => current.length > 0 ? current : [
          {
            id: "legacy-default-address",
            division: savedDivision,
            district: savedDistrict,
            upazila: savedUpazila,
            area: customer.area || "",
            address: customer.address || "",
            type: "Home",
            isDefault: true,
          },
        ]);
      }

      await loadLocationData();
    } catch (error) {
      console.error("Load Settings Error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "সেটিংস লোড করতে সমস্যা হয়েছে।",
      );
    } finally {
      setLoading(false);
    }
  }, [loadLocationData]);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_ADDRESSES_STORAGE_KEY, JSON.stringify(savedAddresses));
      console.log("[Saved Addresses State]", savedAddresses);
    } catch (error) {
      console.error("Saved address storage error:", error);
    }
  }, [savedAddresses]);

  const addressDistrictOptions = useMemo(() => {
    if (!addressDivisionId) return [];
    return districts.filter(
      (district) => String(district.division_id) === addressDivisionId,
    );
  }, [districts, addressDivisionId]);

  const addressUpazilaOptions = useMemo(() => {
    if (!addressDistrictId) return [];
    return upazilas.filter(
      (upazila) => String(upazila.district_id) === addressDistrictId,
    );
  }, [upazilas, addressDistrictId]);

  function displayName(item: { name: string; bn_name?: string }) {
    return item.bn_name ? `${item.bn_name} (${item.name})` : item.name;
  }

  function handleProfileChange(field: keyof ProfileState, value: string) {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function resetAddressForm() {
    setAddressForm({
      division: "",
      district: "",
      upazila: "",
      area: "",
      address: "",
      type: "Home",
    });
    setAddressDivisionId("");
    setAddressDistrictId("");
    setAddressUpazilaId("");
    setEditingAddressId(null);
    setShowAddressForm(false);
  }

  function startAddAddress() {
    setAddressForm({
      division: "",
      district: "",
      upazila: "",
      area: "",
      address: "",
      type: "Home",
    });
    setAddressDivisionId("");
    setAddressDistrictId("");
    setAddressUpazilaId("");
    setEditingAddressId(null);
    setShowAddressForm(true);
  }

  function handleAddressDivisionChange(id: string) {
    const division = divisions.find((item) => String(item.id) === id);
    setAddressDivisionId(id);
    setAddressDistrictId("");
    setAddressUpazilaId("");
    setAddressForm((previous) => ({
      ...previous,
      division: division?.name || "",
      district: "",
      upazila: "",
    }));
  }

  function handleAddressDistrictChange(id: string) {
    const district = addressDistrictOptions.find((item) => String(item.id) === id);
    setAddressDistrictId(id);
    setAddressUpazilaId("");
    setAddressForm((previous) => ({
      ...previous,
      district: district?.name || "",
      upazila: "",
    }));
  }

  function handleAddressUpazilaChange(id: string) {
    const upazila = addressUpazilaOptions.find((item) => String(item.id) === id);
    setAddressUpazilaId(id);
    setAddressForm((previous) => ({
      ...previous,
      upazila: upazila?.name || "",
    }));
  }

  function startEditAddress(address: SavedAddress) {
    const division = divisions.find((item) => matchesName(item, address.division));
    const divisionId = division ? String(division.id) : "";
    const district = districts.find(
      (item) => String(item.division_id) === divisionId && matchesName(item, address.district),
    );
    const districtId = district ? String(district.id) : "";
    const upazila = upazilas.find(
      (item) => String(item.district_id) === districtId && matchesName(item, address.upazila),
    );

    setAddressForm({
      division: address.division,
      district: address.district,
      upazila: address.upazila,
      area: address.area,
      address: address.address,
      type: address.type,
    });
    setAddressDivisionId(divisionId);
    setAddressDistrictId(districtId);
    setAddressUpazilaId(upazila ? String(upazila.id) : "");
    setEditingAddressId(address.id);
    setShowAddressForm(true);
  }

  function handleSaveAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!addressForm.division || !addressForm.district || !addressForm.upazila || !addressForm.address.trim()) {
      toast.warning("বিভাগ, জেলা, উপজেলা ও সম্পূর্ণ ঠিকানা পূরণ করো।");
      return;
    }

    const editing = editingAddressId !== null;
    const nextAddress: SavedAddress = {
      ...addressForm,
      id: editingAddressId || `address-${Date.now()}`,
      isDefault: editing
        ? Boolean(savedAddresses.find((item) => item.id === editingAddressId)?.isDefault)
        : savedAddresses.length === 0,
    };

    const nextAddresses = editing
      ? savedAddresses.map((item) => item.id === editingAddressId ? nextAddress : item)
      : [...savedAddresses, nextAddress];

    setSavedAddresses(nextAddresses);
    console.log(editing ? "[Address Updated]" : "[Address Added]", nextAddress);
    console.log("[All Addresses]", nextAddresses);
    toast.success(editing ? "ঠিকানা আপডেট হয়েছে।" : "নতুন ঠিকানা যোগ হয়েছে।");
    resetAddressForm();
  }

  function handleSetDefaultAddress(id: string) {
    const nextAddresses = savedAddresses.map((item) => ({
      ...item,
      isDefault: item.id === id,
    }));
    setSavedAddresses(nextAddresses);
    console.log("[Default Address Changed]", nextAddresses);
    toast.success("ডিফল্ট ঠিকানা পরিবর্তন হয়েছে।");
  }

  function handleDeleteAddress(id: string) {
    const nextAddresses = savedAddresses.filter((item) => item.id !== id);
    if (savedAddresses.find((item) => item.id === id)?.isDefault && nextAddresses.length > 0) {
      nextAddresses[0] = { ...nextAddresses[0], isDefault: true };
    }
    setSavedAddresses(nextAddresses);
    console.log("[Address Deleted]", id);
    console.log("[All Addresses]", nextAddresses);
    toast.success("ঠিকানা মুছে ফেলা হয়েছে।");
  }

  async function handleSaveProfile() {
    try {
      setSavingProfile(true);

      const {
        data: { session },
        error: sessionError,
      } = await appAuth.getAuthSession();

      if (sessionError) throw sessionError;

      if (!session?.access_token) {
        throw new Error("তুমি লগইন করা নেই।");
      }

      const response = await fetch(`${API_BASE_URL}/api/users/me`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: profile.fullName.trim(),
          email: profile.email.trim(),
          phone: profile.phone.trim(),
          division: profile.division,
          district: profile.district,
          upazila: profile.upazila,
          area: profile.area.trim(),
          address: profile.address.trim(),
        }),
      });

      await readResponse(response);
      toast.success("প্রোফাইল সফলভাবে সংরক্ষণ করা হয়েছে।");
    } catch (error) {
      console.error("Save Profile Error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "প্রোফাইল সংরক্ষণ করতে সমস্যা হয়েছে।",
      );
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword() {
    if (loginMethod !== "password") {
      toast.warning("এই লগইন পদ্ধতিতে পাসওয়ার্ড পরিবর্তন করা যায় না।");
      return;
    }

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.warning("সব পাসওয়ার্ড ঘর পূরণ করো।");
      return;
    }

    if (newPassword.length < 8) {
      toast.warning("নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.warning("নতুন পাসওয়ার্ড ও নিশ্চিত পাসওয়ার্ড মিলছে না।");
      return;
    }

    if (currentPassword === newPassword) {
      toast.warning("নতুন পাসওয়ার্ড আগের পাসওয়ার্ড থেকে আলাদা হতে হবে।");
      return;
    }

    try {
      setChangingPassword(true);

      await changePassword(currentPassword, newPassword);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      toast.success("পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে।");
    } catch (error) {
      console.error("Change Password Error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "পাসওয়ার্ড পরিবর্তন করতে সমস্যা হয়েছে।",
      );
    } finally {
      setChangingPassword(false);
    }
  }

  async function handleDeleteAccount() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    try {
      setDeletingAccount(true);

      const {
        data: { session },
        error: sessionError,
      } = await appAuth.getAuthSession();

      if (sessionError) throw sessionError;

      if (!session?.access_token) {
        throw new Error("তুমি লগইন করা নেই।");
      }

      const response = await fetch(`${API_BASE_URL}/api/users/me`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      await readResponse(response);
      await appAuth.signOut();

      toast.info("তোমার অ্যাকাউন্ট ডিলিট করা হয়েছে।");
      window.location.href = "/sign-in";
    } catch (error) {
      console.error("Delete Account Error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "অ্যাকাউন্ট ডিলিট করতে সমস্যা হয়েছে।",
      );
    } finally {
      setDeletingAccount(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[600px] items-center justify-center bg-slate-50">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin" />
          সেটিংস লোড হচ্ছে...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#12233F]">
            অ্যাকাউন্ট সেটিংস
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            তোমার অ্যাকাউন্টের তথ্য ও পছন্দ এখান থেকে ম্যানেজ করো।
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-[240px_1fr]">
          <div className="h-fit rounded-2xl bg-white p-3 shadow-sm">
            <SidebarButton
              active={activeTab === "profile"}
              icon={<User className="h-4 w-4" />}
              label="প্রোফাইল"
              onClick={() => setActiveTab("profile")}
            />

            <SidebarButton
              active={activeTab === "address"}
              icon={<MapPin className="h-4 w-4" />}
              label="ঠিকানা"
              onClick={() => setActiveTab("address")}
            />

            <SidebarButton
              active={activeTab === "security"}
              icon={<Shield className="h-4 w-4" />}
              label="নিরাপত্তা"
              onClick={() => setActiveTab("security")}
            />

            <button
              type="button"
              disabled
              title="নোটিফিকেশন আপাতত বন্ধ রাখা হয়েছে"
              className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-400 opacity-60"
            >
              <Bell className="h-4 w-4" />
              নোটিফিকেশন (শীঘ্রই আসছে)
            </button>

            <button
              type="button"
              onClick={() => {
                setConfirmDelete(false);
                setActiveTab("delete");
              }}
              className={`mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                activeTab === "delete"
                  ? "bg-red-50 text-red-600"
                  : "text-red-500 hover:bg-red-50"
              }`}
            >
              <Trash2 className="h-4 w-4" />
              অ্যাকাউন্ট ডিলিট
            </button>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            {activeTab === "profile" && (
              <section>
                <SectionHeader
                  title="প্রোফাইলের তথ্য"
                  description="তোমার অ্যাকাউন্টের মূল তথ্য আপডেট করো।"
                />

                <div className="grid gap-5 md:grid-cols-2">
                  <InputField
                    label="পূর্ণ নাম"
                    value={profile.fullName}
                    onChange={(value) => handleProfileChange("fullName", value)}
                  />

                  <InputField
                    label="ইমেইল"
                    type="email"
                    value={profile.email}
                    onChange={(value) => handleProfileChange("email", value)}
                  />

                  <InputField
                    label="ফোন নম্বর"
                    value={profile.phone}
                    onChange={(value) => handleProfileChange("phone", value)}
                  />
                </div>

                <SaveButton
                  loading={savingProfile}
                  text="পরিবর্তন সংরক্ষণ করো"
                  onClick={handleSaveProfile}
                />
              </section>
            )}

            {activeTab === "address" && (
              <section>
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-[#12233F]">আমার ডেলিভারি ঠিকানা</h2>
                    <p className="mt-1 text-sm text-slate-500">তোমার একাধিক ঠিকানা যোগ করো এবং অর্ডারের সময় ব্যবহার করার জন্য একটি Default ঠিকানা বেছে নাও।</p>
                  </div>
                  {!showAddressForm && (
                    <button type="button" onClick={startAddAddress} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#12233F] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1a3155]">
                      <Plus className="h-4 w-4" /> Add Another Location
                    </button>
                  )}
                </div>

                {savedAddresses.length === 0 && !showAddressForm && (
                  <div className="mb-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center">
                    <MapPin className="mx-auto h-9 w-9 text-slate-400" />
                    <h3 className="mt-3 font-semibold text-slate-700">এখনো কোনো ঠিকানা যোগ করা হয়নি</h3>
                    <p className="mt-1 text-sm text-slate-500">Add Another Location বাটনে ক্লিক করে প্রথম ঠিকানাটি যোগ করো।</p>
                  </div>
                )}

                {savedAddresses.length > 0 && (
                  <div className="mb-6 grid gap-4 lg:grid-cols-2">
                    {savedAddresses.map((item) => (
                      <article key={item.id} className={`rounded-2xl border p-5 transition ${item.isDefault ? "border-[#D6A419] bg-amber-50/40" : "border-slate-200 bg-white"}`}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-2">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#12233F]">
                              {item.type === "Office" ? <BriefcaseBusiness className="h-5 w-5" /> : item.type === "Home" ? <Home className="h-5 w-5" /> : <MapPin className="h-5 w-5" />}
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-semibold text-[#12233F]">{item.type === "Home" ? "বাসার ঠিকানা" : item.type === "Office" ? "অফিসের ঠিকানা" : "অন্যান্য ঠিকানা"}</h3>
                                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">{item.type}</span>
                              </div>
                            </div>
                          </div>
                          {item.isDefault && <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800"><Star className="h-3 w-3 fill-current" /> Default</span>}
                        </div>
                        <div className="mt-4 flex gap-2 text-sm leading-6 text-slate-600">
                          <MapPin className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
                          <p>{[item.address, item.area, item.upazila, item.district, item.division].filter(Boolean).join(", ")}</p>
                        </div>
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                          <div className="flex flex-wrap gap-3">
                            <button type="button" onClick={() => startEditAddress(item)} className="inline-flex items-center gap-1.5 text-sm font-medium text-[#12233F] hover:text-[#D6A419]"><Pencil className="h-4 w-4" /> Edit</button>
                            <button type="button" onClick={() => handleDeleteAddress(item.id)} className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600 hover:text-red-700"><Trash2 className="h-4 w-4" /> Delete</button>
                          </div>
                          {!item.isDefault && <button type="button" onClick={() => handleSetDefaultAddress(item.id)} className="text-sm font-medium text-[#12233F] underline-offset-4 hover:underline">Set as Default</button>}
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {showAddressForm && (
                  <form onSubmit={handleSaveAddress} className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
                    <div className="mb-5 flex items-center justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-[#12233F]">{editingAddressId ? "ঠিকানা পরিবর্তন করো" : "নতুন ডেলিভারি ঠিকানা যোগ করো"}</h3>
                        <p className="mt-1 text-sm text-slate-500">নিচের তথ্যগুলো পূরণ করে ঠিকানা সংরক্ষণ করো।</p>
                      </div>
                      <button type="button" onClick={resetAddressForm} aria-label="Close address form" className="rounded-lg p-2 text-slate-500 hover:bg-white hover:text-slate-800"><X className="h-5 w-5" /></button>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                      <SelectField label="বিভাগ" value={addressDivisionId} onChange={handleAddressDivisionChange} options={divisions.map((item) => ({ id: String(item.id), label: displayName(item) }))} placeholder="বিভাগ নির্বাচন করো" />
                      <SelectField label="জেলা" value={addressDistrictId} onChange={handleAddressDistrictChange} disabled={!addressDivisionId} options={addressDistrictOptions.map((item) => ({ id: String(item.id), label: displayName(item) }))} placeholder="জেলা নির্বাচন করো" />
                      <SelectField label="উপজেলা" value={addressUpazilaId} onChange={handleAddressUpazilaChange} disabled={!addressDistrictId} options={addressUpazilaOptions.map((item) => ({ id: String(item.id), label: displayName(item) }))} placeholder="উপজেলা নির্বাচন করো" />
                      <InputField label="এলাকা" value={addressForm.area} onChange={(value) => setAddressForm((p) => ({ ...p, area: value }))} placeholder="এলাকা / ইউনিয়ন / ওয়ার্ড" />
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">ঠিকানার ধরন</label>
                        <select value={addressForm.type} onChange={(event) => setAddressForm((p) => ({ ...p, type: event.target.value as AddressType }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#D6A419] focus:ring-1 focus:ring-[#D6A419]">
                          <option value="Home">Home</option><option value="Office">Office</option><option value="Other">Other</option>
                        </select>
                      </div>
                      <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-medium text-slate-700">সম্পূর্ণ ঠিকানা</label>
                        <textarea required value={addressForm.address} onChange={(event) => setAddressForm((p) => ({ ...p, address: event.target.value }))} rows={3} placeholder="বাড়ি, রাস্তা, গ্রাম, ল্যান্ডমার্ক..." className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#D6A419] focus:ring-1 focus:ring-[#D6A419]" />
                      </div>
                    </div>
                    <div className="mt-6 flex flex-col-reverse justify-end gap-3 sm:flex-row">
                      <button type="button" onClick={resetAddressForm} className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-100">বাতিল</button>
                      <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#12233F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1a3155]"><Save className="h-4 w-4" /> {editingAddressId ? "পরিবর্তন সংরক্ষণ" : "ঠিকানা যোগ করো"}</button>
                    </div>
                  </form>
                )}

                <p className="mt-5 rounded-xl bg-blue-50 px-4 py-3 text-xs leading-5 text-blue-700">Frontend demo: ঠিকানাগুলো আপাতত এই ব্রাউজারের localStorage-এ রাখা হচ্ছে, তাই Checkout পেজ থেকেও পাওয়া যাবে এবং Refresh করলেও থাকবে। Backend API যুক্ত হলে এই একই data structure ব্যবহার করা যাবে। Console-এ Add, Edit, Delete ও Default পরিবর্তনের Data দেখতে পাবে।</p>
              </section>
            )}

            {activeTab === "security" && (
              <section>
                <SectionHeader
                  title="নিরাপত্তা"
                  description="তোমার অ্যাকাউন্টের লগইন নিরাপত্তা ম্যানেজ করো।"
                />

                <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-start gap-3">
                    {loginMethod === "google" ? (
                      <Globe className="mt-0.5 h-5 w-5 text-[#12233F]" />
                    ) : (
                      <LockKeyhole className="mt-0.5 h-5 w-5 text-[#12233F]" />
                    )}

                    <div className="flex-1">
                      <h3 className="font-medium text-slate-800">
                        লগইন পদ্ধতি
                      </h3>

                      {loginMethod === "google" ? (
                        <>
                          <p className="mt-1 text-sm leading-6 text-slate-500">
                            তুমি Google দিয়ে লগইন করেছ। তোমার অ্যাকাউন্ট
                            Google-এর সঙ্গে সংযুক্ত আছে।
                          </p>

                          <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-sm font-medium text-green-700">
                            <CheckCircle2 className="h-4 w-4" />
                            Google-এর সঙ্গে সংযুক্ত
                          </div>
                        </>
                      ) : loginMethod === "password" ? (
                        <p className="mt-1 text-sm leading-6 text-slate-500">
                          তুমি ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করেছ। নিচে
                          পাসওয়ার্ড পরিবর্তন করতে পারবে।
                        </p>
                      ) : (
                        <p className="mt-1 text-sm leading-6 text-slate-500">
                          এই লগইন পদ্ধতির জন্য পাসওয়ার্ড পরিবর্তন এখানে
                          উপলভ্য নয়।
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {loginMethod === "password" && (
                  <>
                    <div className="mb-6">
                      <h3 className="font-semibold text-[#12233F]">
                        পাসওয়ার্ড পরিবর্তন
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।
                      </p>
                    </div>

                    <form
                      className="max-w-xl space-y-5"
                      onSubmit={(event) => {
                        event.preventDefault();
                        void handleChangePassword();
                      }}
                    >
                      <PasswordField
                        label="বর্তমান পাসওয়ার্ড"
                        value={currentPassword}
                        onChange={setCurrentPassword}
                        visible={showPasswords}
                        autoComplete="current-password"
                        placeholder="বর্তমান পাসওয়ার্ড লেখো"
                      />

                      <PasswordField
                        label="নতুন পাসওয়ার্ড"
                        value={newPassword}
                        onChange={setNewPassword}
                        visible={showPasswords}
                        autoComplete="new-password"
                        placeholder="কমপক্ষে ৮ অক্ষর"
                        minLength={8}
                      />

                      <PasswordField
                        label="নতুন পাসওয়ার্ড নিশ্চিত করো"
                        value={confirmPassword}
                        onChange={setConfirmPassword}
                        visible={showPasswords}
                        autoComplete="new-password"
                        placeholder="নতুন পাসওয়ার্ড আবার লেখো"
                        minLength={8}
                      />

                      <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                        <input
                          type="checkbox"
                          checked={showPasswords}
                          onChange={(event) =>
                            setShowPasswords(event.target.checked)
                          }
                          className="h-4 w-4 accent-[#12233F]"
                        />
                        পাসওয়ার্ড দেখাও
                      </label>

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={changingPassword}
                          className="flex items-center gap-2 rounded-xl bg-[#12233F] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1a3155] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {changingPassword ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Shield className="h-4 w-4" />
                          )}

                          {changingPassword
                            ? "পাসওয়ার্ড পরিবর্তন হচ্ছে..."
                            : "পাসওয়ার্ড পরিবর্তন করো"}
                        </button>
                      </div>
                    </form>
                  </>
                )}
              </section>
            )}

            {activeTab === "delete" && (
              <section>
                <SectionHeader
                  title="অ্যাকাউন্ট ডিলিট"
                  description="তোমার অ্যাকাউন্ট স্থায়ীভাবে ডিলিট করো।"
                />

                <div className="rounded-xl border border-red-200 bg-red-50 p-5">
                  <div className="flex items-start gap-3">
                    <Trash2 className="mt-0.5 h-5 w-5 text-red-600" />

                    <div>
                      <h3 className="font-medium text-red-700">
                        অ্যাকাউন্ট ডিলিট করা
                      </h3>
                      <p className="mt-1 text-sm leading-6 text-red-600">
                        এই কাজটি স্থায়ী। অ্যাকাউন্ট ডিলিট করলে তোমার তথ্য ও
                        অ্যাকাউন্টে প্রবেশের সুযোগ হারাতে পারো।
                      </p>
                    </div>
                  </div>

                  {confirmDelete && (
                    <p className="mt-4 text-sm font-medium text-red-700">
                      তুমি কি নিশ্চিত যে অ্যাকাউন্টটি স্থায়ীভাবে ডিলিট করতে চাও?
                    </p>
                  )}

                  <div className="mt-5 flex flex-wrap justify-end gap-3">
                    {confirmDelete && (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        disabled={deletingAccount}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                      >
                        বাতিল
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => void handleDeleteAccount()}
                      disabled={deletingAccount}
                      className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {deletingAccount ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}

                      {deletingAccount
                        ? "ডিলিট হচ্ছে..."
                        : confirmDelete
                          ? "ডিলিট নিশ্চিত করো"
                          : "আমার অ্যাকাউন্ট ডিলিট করো"}
                    </button>
                  </div>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SidebarButton({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
        active ? "bg-[#12233F] text-white" : "text-slate-600 hover:bg-slate-100"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function SectionHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6">
      <h2 className="text-lg font-semibold text-[#12233F]">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#D6A419] focus:ring-1 focus:ring-[#D6A419]"
      />
    </div>
  );
}

function PasswordField({
  label,
  value,
  onChange,
  visible,
  autoComplete,
  placeholder,
  minLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  autoComplete: string;
  placeholder: string;
  minLength?: number;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>

      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          minLength={minLength}
          required
          className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-sm outline-none transition focus:border-[#D6A419] focus:ring-1 focus:ring-[#D6A419]"
        />
        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
          {visible ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </span>
      </div>
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { id: string; label: string }[];
  placeholder: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#D6A419] focus:ring-1 focus:ring-[#D6A419] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function SaveButton({
  loading,
  text,
  onClick,
}: {
  loading: boolean;
  text: string;
  onClick: () => void;
}) {
  return (
    <div className="mt-6 flex justify-end">
      <button
        type="button"
        onClick={onClick}
        disabled={loading}
        className="flex items-center gap-2 rounded-xl bg-[#12233F] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1a3155] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        {loading ? "সংরক্ষণ হচ্ছে..." : text}
      </button>
    </div>
  );
}