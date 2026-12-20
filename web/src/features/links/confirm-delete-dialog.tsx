import { Trash } from "@phosphor-icons/react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

interface ConfirmDeleteDialogProps {
  shortUrl: string;
  onConfirm: () => void;
  isPending?: boolean;
}

export function ConfirmDeleteDialog({
  shortUrl,
  onConfirm,
  isPending,
}: ConfirmDeleteDialogProps) {
  const label = `Excluir link brev.ly/${shortUrl}`;

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="secondary"
          size="sm"
          className="h-8 w-8"
          disabled={isPending}
          aria-label={label}
          title={label}
        >
          <Trash size={14} className="text-muted-foreground" aria-hidden="true" />
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogTitle>Excluir link</AlertDialogTitle>
        <AlertDialogDescription>
          Tem certeza que deseja excluir{" "}
          <span className="font-medium text-foreground">brev.ly/{shortUrl}</span>?
          Essa ação não pode ser desfeita.
        </AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel size="sm">Cancelar</AlertDialogCancel>
          <AlertDialogAction size="sm" onClick={onConfirm}>
            <Trash aria-hidden="true" />
            Excluir
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
