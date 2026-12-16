import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { MessageSquarePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import SuggestWordForm from "./SuggestWordForm";

export default function SuggestWord({ context }: { context?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {context === "header" ? (
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Suggest a word"
            className="cursor-pointer min-h-11 min-w-11"
          >
            <MessageSquarePlus className="size-5 md:size-6" aria-hidden="true" />
          </Button>
        </DialogTrigger>
      ) : (
        <DialogTrigger asChild>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="cursor-pointer w-full py-6 text-base rounded-2xl"
          >
            Suggest a Word
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-3xl font-martires-black uppercase tracking-wide text-left">
            SUGGEST A WORD
          </DialogTitle>
          <DialogDescription className="text-base text-foreground font-inter-regular text-left">
            Help grow the Bisaya word list
          </DialogDescription>
        </DialogHeader>

        <SuggestWordForm mode="dialog" onReset={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
