/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { X } from "lucide-react";
import { updateUser } from "@/axios/api-services";
import type { User } from "@/axios/api-services";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import EditableList, { type EditableItem } from "./EditableList";
import { toast } from "sonner";
import type {
  Achievement,
  ProfileFormData,
  RecoveryMilestone,
  UserDetail,
} from "@/types/user";
import { useUserSync } from "@/hooks/userQueryHooks";
import { useSession } from "next-auth/react";

type EditTab = "personal" | "contact" | "health" | "mentorship";

interface EditProfileDialogProps {
  user: UserDetail | null;
  onClose: () => void;
  isEditDialogOpen: boolean;
}

interface UpdateProfilePayload {
  username?: string;
  data: ProfileFormData;
}

const EditProfileDialog: React.FC<EditProfileDialogProps> = ({
  user,
  onClose,
  isEditDialogOpen,
}) => {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<EditTab>("personal");
  const [isMilestoneModalOpen, setIsMilestoneModalOpen] = useState(false);
  const [isAchievementModalOpen, setIsAchievementModalOpen] = useState(false);

  const [milestones, setMilestones] = useState<RecoveryMilestone[]>(
    (user?.personalDetails?.recoveryMilestones || []).map((item) => ({
      id: item.id,
      title: item.title,
      date: item.date,
      type: item.type,
    }))
  );
  const [achievements, setAchievements] = useState<Achievement[]>(
    (user?.personalDetails?.achievements || []).map((item) => ({
      id: item.id,
      title: item.title,
      month: item.month,
    }))
  );
  const handleMilestoneSave = (updatedMilestones: EditableItem[]) => {
    const normalized = updatedMilestones as RecoveryMilestone[];
    setMilestones(normalized);
    setFormData((prev) => ({
      ...prev,
      personalDetails: {
        ...prev.personalDetails,
        recoveryMilestones: normalized,
      },
    }));
    setIsMilestoneModalOpen(false);
  };

  const handleAchievementSave = (updatedAchievements: EditableItem[]) => {
    const normalized = updatedAchievements as Achievement[];
    setAchievements(normalized);
    setFormData((prev) => ({
      ...prev,
      personalDetails: {
        ...prev.personalDetails,
        achievements: normalized,
      },
    }));
    setIsAchievementModalOpen(false);
  };
  const [formData, setFormData] = useState<ProfileFormData>({
    userProfile: {
      mobileNumber: user?.userProfile?.mobileNumber || "",
      phone1: user?.userProfile?.phoneNumber1 || "",
      phone2: user?.userProfile?.phoneNumber2 || "",
      firstName: user?.userProfile?.firstName || "",
      middleName: user?.userProfile?.middleName || "",
      lastName: user?.userProfile?.lastName || "",
      suffix: user?.userProfile?.suffix || "",
      prefix: user?.userProfile?.prefix || "",
      gender: user?.userProfile?.gender || "",
      dateOfBirth: user?.userProfile?.dateOfBirth || "",
      aboutMe: user?.userProfile?.aboutMe || "",
    },
    address: {
      addressLine1: user?.address?.addressLine1 || "",
      addressLine2: user?.address?.addressLine2 || "",
      city: user?.address?.city || "",
      state: user?.address?.state || "",
      country: user?.address?.country || "",
      postalCode: user?.address?.postalCode || "",
    },
    personalDetails: {
      injuryType: user?.personalDetails?.injuryType || "",
      injuryDetails: user?.personalDetails?.injuryDetails || "",
      yearsSinceInjury: user?.personalDetails?.yearsSinceInjury || "",
      yearsSinceRecovery: user?.personalDetails?.yearsSinceRecovery || "",
      recoveryMilestones: milestones,
      achievements: achievements,
      personalStory: user?.personalDetails?.personalStory || "",
      conditionDetails: user?.personalDetails?.conditionDetails || "",
      stageOfRecovery: user?.personalDetails?.stageOfRecovery || "",
      mentorshipGoals: user?.personalDetails?.mentorshipGoals || "",
      fitnessLevel: user?.personalDetails?.fitnessLevel || "",
      availabilityHoursPerWeek:
        user?.personalDetails?.availabilityHoursPerWeek || "",
    },
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    // names should be like "userProfile.firstName", "address.city", "personalDetails.injuryType"
    const keys = name.split(".");
    setFormData((prev) => {
      const updated = { ...prev };
      let current = updated as any;
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...current[keys[i]] };
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      return updated;
    });
  };

  const { updateUserProfile } = useUserSync(
    session?.user?.email ?? undefined,
    session?.preferred_username
  );

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const username = user?.userProfile?.email || session?.user?.email || "";
    updateUserProfile(
      { username, data: formData },
      {
        onSuccess: () => {
          onClose(); // ✅ handled outside
        },
      }
    );
  };

  const renderPersonalTab = () => (
    <div className="space-y-4">
      {/* Read-only fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputField
          label="User Type"
          name="userType"
          value={user?.userProfile?.userType}
          isDisabled={true}
          classProps={"cursor-not-allowed"}
        />
        <InputField
          label="Username"
          name="username"
          value={user?.userProfile?.username}
          isDisabled={true}
          classProps={"cursor-not-allowed"}
        />
      </div>
      {/* Editable fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputField
          label="First Name"
          name="userProfile.firstName"
          value={formData.userProfile.firstName}
          onChange={handleChange}
        />
        <InputField
          label="Last Name"
          name="userProfile.lastName"
          value={formData.userProfile.lastName}
          onChange={handleChange}
        />
        <InputField
          label="Middle Name"
          name="userProfile.middleName"
          value={formData.userProfile.middleName}
          onChange={handleChange}
        />
        <InputField
          label="Prefix"
          name="userProfile.prefix"
          value={formData.userProfile.prefix}
          onChange={handleChange}
        />
        <InputField
          label="Suffix"
          name="userProfile.suffix"
          value={formData.userProfile.suffix}
          onChange={handleChange}
        />
        <div>
          <label
            htmlFor="userProfile.gender"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            {"Gender"}
          </label>

          <select
            id={"userProfile.gender"}
            name={"userProfile.gender"}
            value={
              formData.userProfile.gender == null
                ? ""
                : formData.userProfile.gender
            }
            onChange={handleChange}
            className={` mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm`}
          >
            <option value="">Select gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <InputField
          label="Date of Birth"
          name="userProfile.dateOfBirth"
          type="date"
          value={formData.userProfile.dateOfBirth}
          onChange={handleChange}
        />
      </div>
    </div>
  );

  const renderContactTab = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputField
          label="Email"
          name="userProfile.email"
          value={user?.userProfile.email}
          isDisabled={true}
          classProps={"cursor-not-allowed"}
        />
        <InputField
          label="Mobile Number"
          name="userProfile.mobileNumber"
          value={user?.userProfile.mobileNumber}
          onChange={handleChange}
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputField
          label="Phone Number 1"
          name="userProfile.phone1"
          value={formData.userProfile.phone1}
          onChange={handleChange}
        />
        <InputField
          label="Phone Number 2"
          name="userProfile.phone2"
          value={formData.userProfile.phone2}
          onChange={handleChange}
        />
      </div>
      <InputField
        label="Address Line 1"
        name="address.addressLine1"
        value={formData.address.addressLine1}
        onChange={handleChange}
      />
      <InputField
        label="Address Line 2"
        name="address.addressLine2"
        value={formData.address.addressLine2}
        onChange={handleChange}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputField
          label="City"
          name="address.city"
          value={formData.address.city}
          onChange={handleChange}
        />
        <InputField
          label="State"
          name="address.state"
          value={formData.address.state}
          onChange={handleChange}
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputField
          label="Country"
          name="address.country"
          value={formData.address.country}
          onChange={handleChange}
        />
        <InputField
          label="Postal Code"
          name="address.postalCode"
          value={formData.address.postalCode}
          onChange={handleChange}
        />
      </div>
    </div>
  );

  const renderHealthTab = () => (
    <div className="space-y-4">
      <InputField
        label="About Me"
        name="userProfile.aboutMe"
        value={formData.userProfile.aboutMe}
        onChange={handleChange}
      />
      <InputField
        label="Injury Type"
        name="personalDetails.injuryType"
        value={formData.personalDetails.injuryType}
        onChange={handleChange}
      />
      <InputField
        label="Injury Details"
        name="personalDetails.injuryDetails"
        value={formData.personalDetails.injuryDetails}
        onChange={handleChange}
      />
      <InputField
        label="Years Since Injury"
        name="personalDetails.yearsSinceInjury"
        value={formData.personalDetails.yearsSinceInjury}
        onChange={handleChange}
      />
      <InputField
        label="Years Since Recovery"
        name="personalDetails.yearsSinceRecovery"
        value={formData.personalDetails.yearsSinceRecovery}
        onChange={handleChange}
      />
      {/* <InputField
        label="Recovery Milestones"
        name="personalDetails.recoveryMilestones"
        value={formData.personalDetails.recoveryMilestones}
        onChange={handleChange}
      /> */}
      {/* Milestones Field */}
      <div className="relative">
        <label
          htmlFor="milestones"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          Recovery Milestones
        </label>
        <input
          type="text"
          id="milestones"
          readOnly
          value={milestones?.map((m) => m.title).join(", ")}
          className="mt-1 block w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm cursor-not-allowed focus:outline-none sm:text-sm pr-20"
        />
        <button
          type="button"
          onClick={() => setIsMilestoneModalOpen(true)}
          className="absolute right-1 top-7 px-4 py-1 text-sm text-white bg-teal-600 rounded-md hover:bg-teal-700 focus:outline-none"
        >
          Add & Edit
        </button>
      </div>

      {/* Achievements Field */}
      <div className="relative">
        <label
          htmlFor="achievements"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          Achievements
        </label>
        <input
          type="text"
          id="achievements"
          readOnly
          value={achievements?.map((a) => a.title).join(", ")}
          className="mt-1 block w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm cursor-not-allowed focus:outline-none sm:text-sm pr-20"
        />
        <button
          type="button"
          onClick={() => setIsAchievementModalOpen(true)}
          className="absolute right-1 top-7 px-4 py-1 text-sm text-white bg-teal-600 rounded-md hover:bg-teal-700 focus:outline-none"
        >
          Add & Edit
        </button>
      </div>

      <InputField
        label="Personal Story"
        name="personalDetails.personalStory"
        value={formData.personalDetails.personalStory}
        onChange={handleChange}
      />
      <InputField
        label="Condition Details"
        name="personalDetails.conditionDetails"
        value={formData.personalDetails.conditionDetails}
        onChange={handleChange}
      />
      <InputField
        label="Stage of Recovery"
        name="personalDetails.stageOfRecovery"
        value={formData.personalDetails.stageOfRecovery}
        onChange={handleChange}
      />
    </div>
  );

  const renderMentorshipTab = () => (
    <div className="space-y-4">
      <InputField
        label="Mentorship Goals"
        name="personalDetails.mentorshipGoals"
        value={formData.personalDetails.mentorshipGoals}
        onChange={handleChange}
      />
      <InputField
        label="Fitness Level"
        name="personalDetails.fitnessLevel"
        value={formData.personalDetails.fitnessLevel}
        onChange={handleChange}
      />
      <InputField
        label="Availability (hours per week)"
        name="personalDetails.availabilityHoursPerWeek"
        value={formData.personalDetails.availabilityHoursPerWeek}
        onChange={handleChange}
      />
    </div>
  );

  return (
    <>
      {isEditDialogOpen && (
        <div className="fixed inset-0 bg-black/20 dark:bg-black/20 bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
              <h2 className="text-xl font-semibold">Edit Profile</h2>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-grow overflow-y-auto">
              <div className="border-b border-gray-200 dark:border-gray-700">
                <nav className="flex space-x-4 px-4">
                  <TabButton
                    name="personal"
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                  >
                    Personal
                  </TabButton>
                  <TabButton
                    name="contact"
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                  >
                    Contact
                  </TabButton>
                  <TabButton
                    name="health"
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                  >
                    Health & Recovery
                  </TabButton>
                  <TabButton
                    name="mentorship"
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                  >
                    Mentorship
                  </TabButton>
                </nav>
              </div>

              <div className="p-6">
                {activeTab === "personal" && renderPersonalTab()}
                {activeTab === "contact" && renderContactTab()}
                {activeTab === "health" && renderHealthTab()}
                {activeTab === "mentorship" && renderMentorshipTab()}
              </div>
            </div>

            <div className="p-4 border-t dark:border-gray-700 flex justify-end space-x-2">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-md text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                className="px-4 py-2 rounded-md text-white bg-teal-600 hover:bg-teal-700"
              >
                Save Changes
              </button>
            </div>
          </div>
          {isMilestoneModalOpen && (
            <EditableList
              initialItems={milestones}
              onClose={() => setIsMilestoneModalOpen(false)}
              onSave={handleMilestoneSave}
              type="milestone"
            />
          )}
          {isAchievementModalOpen && (
            <EditableList
              initialItems={achievements}
              onClose={() => setIsAchievementModalOpen(false)}
              onSave={handleAchievementSave}
              type="achievement"
            />
          )}
        </div>
      )}
    </>
  );
};

interface TabButtonProps {
  name: EditTab;
  activeTab: EditTab;
  setActiveTab: (tab: EditTab) => void;
  children: React.ReactNode;
}

const TabButton: React.FC<TabButtonProps> = ({
  name,
  activeTab,
  setActiveTab,
  children,
}) => (
  <button
    onClick={() => setActiveTab(name)}
    className={`px-3 py-2 font-medium text-sm rounded-t-lg ${
      activeTab === name
        ? "border-b-2 border-teal-500 text-teal-600 dark:text-teal-400"
        : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
    }`}
  >
    {children}
  </button>
);

interface InputFieldProps {
  label: string;
  name: string;
  value?: any;
  onChange?: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  type?: string;
  isDisabled?: boolean;
  classProps?: string;
}

const InputField: React.FC<InputFieldProps> = ({
  label,
  name,
  value,
  onChange,
  type = "text",
  isDisabled = false,
  classProps,
}) => (
  <div>
    <label
      htmlFor={name}
      className="block text-sm font-medium text-gray-700 dark:text-gray-300"
    >
      {label}
    </label>
    <input
      disabled={isDisabled}
      type={type}
      id={name}
      name={name}
      value={value || ""}
      onChange={onChange}
      className={`${classProps} mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm`}
    />
  </div>
);

export default EditProfileDialog;
