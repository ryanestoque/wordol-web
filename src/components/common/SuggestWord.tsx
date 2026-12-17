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
import { Skeleton } from "@/components/ui/skeleton";
import { lazy, Suspense, useState } from "react";

const loadSuggestWordForm = () => import("@/components/common/SuggestWordForm");
const SuggestWordForm = lazy(loadSuggestWordForm);

function SuggestWordFormFallback() {
  return (
    <div className="flex flex-col gap-4 py-4" role="status" aria-busy="true">
      <span className="sr-only">Loading word suggestion form...</span>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3.5 w-14" />
        </div>
        <Skeleton className="h-2 w-full rounded-full" />
      </div>
      <Skeleton className="h-14 w-full rounded-xl" />
      <Skeleton className="h-12 w-full rounded-2xl" />
    </div>
  );
}

export default function SuggestWord({ context }: { context?: string }) {
  const [open, setOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  const preloadForm = () => {
    void loadSuggestWordForm();
  };

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setHasOpened(true);
    }
    setOpen(nextOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {context === "header" ? (
        <DialogTrigger asChild>
          <IconButton
            aria-label="Suggest a word"
            title="Suggest a word"
            onPointerEnter={preloadForm}
            onFocus={preloadForm}
          >
            <MessageSquarePlus aria-hidden="true" />
          </IconButton>
        </DialogTrigger>
      ) : (
        <DialogTrigger asChild>
          <ActionButton
            variant="outline"
            onPointerEnter={preloadForm}
            onFocus={preloadForm}
          >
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

        {hasOpened && (
          <Suspense fallback={<SuggestWordFormFallback />}>
            <SuggestWordForm mode="dialog" onClose={() => setOpen(false)} />
          </Suspense>
        )}
      </DialogContent>
    </Dialog>
  );
}
