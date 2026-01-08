/* eslint-disable @typescript-eslint/no-explicit-any */
import { GetChatHistoryResponse } from "@/types/chats";
import { fastApiInstance } from "./api-instance";

// Example usage in your API function
export async function getChatHistory({
  user1,
  user2,
}: {
  user1: string;
  user2: string;
}): Promise<GetChatHistoryResponse> {
  try {
    const response = await fastApiInstance.get<GetChatHistoryResponse>(
      `/chat/history/${user1}/${user2}`
    );
    return response.data;
  } catch (error: any) {
    throw error;
  }
}
