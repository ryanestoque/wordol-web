import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { MessageSquarePlus } from "lucide-react";
import { ActionButton } from "@/components/common/ActionButton";
import { IconButton } from "@/components/common/IconButton";
import { useState } from "react";
import SuggestWordForm from "./SuggestWordForm";

export default function SuggestWord({ context }: { context?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {context === "header" ? (
        <DialogTrigger asChild>
          <IconButton aria-label="Suggest a word">
            <MessageSquarePlus aria-hidden="true" />
          </IconButton>
        </DialogTrigger>
      ) : (
        <DialogTrigger asChild>
          <ActionButton variant="outline">
            Suggest a Word
          </ActionButton>
        </DialogTrigger>
      )}

      <DialogContent className="sm:max-w-md max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-3xl font-martires-black uppercase tracking-wide text-left pr-8">
            SUGGEST A WORD
          </DialogTitle>
          <DialogDescription className="text-base text-foreground font-inter-regular text-left">
            Help grow the Bisaya word list
          </DialogDescription>
        </DialogHeader>

        <SuggestWordForm mode="dialog" onClose={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
