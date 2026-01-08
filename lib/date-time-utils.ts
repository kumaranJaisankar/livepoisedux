import { format } from "date-fns";

export const chatTimeStamp = (timestamp: string) => {
  return format(new Date(timestamp), "hh:mm a");
};
