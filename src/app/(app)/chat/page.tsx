import { Chat } from "@/components/chat/chat";

export default function ChatPage() {
  return (
    <div className="mx-auto flex h-[calc(100svh-3.5rem)] w-full max-w-3xl flex-col p-4">
      <Chat />
    </div>
  );
}
