"use client";
import { useUI } from "@/stores/ui";
import { Dialog, Icon } from "@/components/ui";
import { Chat } from "./Chat";
export default function AssistantDock() {
  const { ai, set } = useUI(), close = () => set({ ai: false });
  return <Dialog open={ai} onClose={close} label="UDAY.AI, an AI guide" className="dock ml-auto mr-0 h-[100dvh] w-full max-w-[34rem] border-l border-line"><div className="flex h-full flex-col"><div className="flex items-center justify-between border-b border-line pl-5 sm:pl-7"><h2 className="text-base">UDAY.AI</h2><button type="button" aria-label="Close" onClick={close} className="grid size-14 place-items-center text-fg"><Icon name="close" /></button></div><div className="min-h-0 flex-1"><Chat /></div></div></Dialog>;
}
