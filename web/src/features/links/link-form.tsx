import { zodResolver } from "@hookform/resolvers/zod";
import { Shuffle } from "@phosphor-icons/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/http/api";
import { createLink } from "@/http/links";
import { generateRandomSlug, linkFormSchema, type LinkFormData } from "./schemas";

export function LinkForm() {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    formState: { errors },
  } = useForm<LinkFormData>({
    resolver: zodResolver(linkFormSchema),
    mode: "onSubmit",
  });

  const { mutate: submitLink, isPending } = useMutation({
    mutationFn: createLink,
    onSuccess: () => {
      reset();
      queryClient.invalidateQueries({ queryKey: ["links"] });
      toast.success("Link criado com sucesso.");
    },
    onError: (err) => {
      const message = getApiErrorMessage(err, "Não foi possível salvar o link.");
      setError("shortUrl", { type: "server", message });
    },
  });

  const handleGenerateSlug = () => {
    setValue("shortUrl", generateRandomSlug(), {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Novo link</CardTitle>
      </CardHeader>

      <CardContent>
        <form
          onSubmit={handleSubmit((data) => submitLink(data))}
          className="space-y-4"
          noValidate
          aria-busy={isPending}
        >
          <div className="space-y-2">
            <Label htmlFor="original-url">LINK ORIGINAL</Label>
            <Input
              id="original-url"
              type="url"
              placeholder="https://exemplo.com"
              className="placeholder:text-muted-foreground/40"
              aria-invalid={!!errors.originalUrl}
              aria-describedby={errors.originalUrl ? "original-url-error" : undefined}
              {...register("originalUrl")}
            />
            {errors.originalUrl?.message && (
              <p id="original-url-error" className="text-sm text-destructive">
                {errors.originalUrl.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="short-url">LINK ENCURTADO</Label>
            <div className="flex items-center gap-2">
              <div className="flex flex-1 items-center rounded-lg border border-input bg-transparent dark:bg-input/30 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
                <span className="pl-3 pr-1 text-sm text-muted-foreground select-none">
                  brev.ly/
                </span>
                <Input
                  id="short-url"
                  type="text"
                  placeholder="meu-link"
                  className="border-0 bg-transparent dark:bg-transparent pl-0 shadow-none focus-visible:ring-0 focus-visible:border-0 placeholder:text-muted-foreground/40"
                  aria-invalid={!!errors.shortUrl}
                  aria-describedby={errors.shortUrl ? "short-url-error" : undefined}
                  {...register("shortUrl")}
                />
              </div>

              <Button
                type="button"
                variant="secondary"
                size="icon"
                onClick={handleGenerateSlug}
                aria-label="Gerar código aleatório"
                title="Gerar código aleatório"
                className="shrink-0"
              >
                <Shuffle size={16} aria-hidden="true" />
              </Button>
            </div>
            {errors.shortUrl?.message && (
              <p id="short-url-error" className="text-sm text-destructive" role="alert">
                {errors.shortUrl.message}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Salvando..." : "Salvar link"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
