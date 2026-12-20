import { Route, Routes } from "react-router-dom";
import { Header } from "@/components/layout/header";
import { Layout } from "@/components/layout/layout";
import { Home } from "@/pages/home";
import { NotFound } from "@/pages/not-found";
import { Redirecting } from "@/pages/redirecting";

export function App() {
  return (
    <div className="flex h-screen flex-col overflow-x-hidden overflow-y-auto bg-background">
      <Header />

      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/url/not-found" element={<NotFound />} />
          <Route path="/:shortUrl" element={<Redirecting />} />
        </Routes>
      </Layout>
    </div>
  );
}

export default App;
