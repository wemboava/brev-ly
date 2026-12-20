import Image404 from "@/assets/404.svg";
import { CardLayout } from "@/components/ui/card-layout";

export function NotFound() {
  return (
    <CardLayout>
      <div className="flex h-full w-full flex-col items-center justify-center space-y-6 text-center">
        <div className="flex items-center justify-center">
          <img src={Image404} alt="404 - Link não encontrado" className="h-24" />
        </div>

        <h1 className="text-2xl font-bold text-foreground">
          Link não encontrado
        </h1>

        <p className="max-w-sm text-sm text-muted-foreground">
          O link que você está tentando acessar não existe, foi removido ou é uma
          URL inválida. Saiba mais em{" "}
          <a
            href="/"
            className="font-medium text-primary hover:cursor-pointer hover:underline"
          >
            brev.ly
          </a>
          .
        </p>
      </div>
    </CardLayout>
  );
}
