import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import LogoIcon from "@/assets/Logo_Icon.svg";
import { CardLayout } from "@/components/ui/card-layout";
import { resolveSlug } from "@/http/links";
import { LINKS_CHANNEL_NAME, type LinksChannelMessage } from "@/lib/links-channel";

export function Redirecting() {
  const { shortUrl } = useParams<{ shortUrl: string }>();
  const navigate = useNavigate();
  const hasFetched = useRef(false);
  const [targetUrl, setTargetUrl] = useState<string | null>(null);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    if (!shortUrl) {
      navigate("/url/not-found", { replace: true });
      return;
    }

    resolveSlug(shortUrl)
      .then(({ originalUrl }) => {
        setTargetUrl(originalUrl);
        const channel = new BroadcastChannel(LINKS_CHANNEL_NAME);
        const message: LinksChannelMessage = { type: "link-accessed", shortUrl };
        channel.postMessage(message);
        channel.close();
        window.location.href = originalUrl;
      })
      .catch(() => {
        navigate("/url/not-found", { replace: true });
      });
  }, [shortUrl, navigate]);

  return (
    <CardLayout>
      <div className="flex h-full w-full flex-col items-center justify-center space-y-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center">
          <img
            src={LogoIcon}
            alt="Ícone Brev.ly"
            className="h-full w-full animate-logo-pulse"
          />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-foreground">
            Redirecionando...
          </h1>

          <p className="text-sm text-muted-foreground">
            O link será aberto automaticamente em alguns instantes.
          </p>
        </div>

        <div className="mt-auto w-full border-t border-border pt-4">
          <p className="text-xs text-muted-foreground">
            Não foi redirecionado?{" "}
            <a
              href={targetUrl ?? "/"}
              className="font-medium text-primary hover:cursor-pointer hover:underline"
            >
              Clique aqui
            </a>
          </p>
        </div>
      </div>
    </CardLayout>
  );
}
