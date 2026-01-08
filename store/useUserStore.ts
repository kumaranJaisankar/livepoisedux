import { UserStore } from "@/types/user";
import { create } from "zustand";

const useUserStore = create<UserStore>((set) => ({
  userDetail: null,
  userImage: null,
  loading: false,
  setUser: (userDetail) =>
    set((state) => {
      console.log("Setting Zustand userDetail →", userDetail);
      return { userDetail };
    }),
  setUserImage: (userImage) =>
    set((state) => {
      console.log("Setting Zustand userImage →", userImage);
      return { userImage };
    }),
  setLoading: (loading) => set({ loading }),
}));

export default useUserStore;
