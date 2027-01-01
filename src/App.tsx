import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import KDrama from "./pages/KDrama";
import Western from "./pages/Western";
import LiveTV from "./pages/LiveTV";
import Genres from "./pages/Genres";
import GenreDetail from "./pages/GenreDetail";
import Movies from "./pages/Movies";
import Trending from "./pages/Trending";
import ComingSoon from "./pages/ComingSoon";
import Search from "./pages/Search";
import Downloads from "./pages/Downloads";
import MovieDetail from "./pages/MovieDetail";
import TVDetail from "./pages/TVDetail";
import Account from "./pages/Account";
import WatchParties from "./pages/WatchParties";
import WatchParty from "./pages/WatchParty";
import Admin from "./pages/Admin";
import Auth from "./pages/Auth";
import Changelog from "./pages/Changelog";
import DMCA from "./pages/DMCA";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import CookiePolicy from "./pages/CookiePolicy";
import NotFound from "./pages/NotFound";
import { InstallAppBanner } from "./components/InstallAppBanner";
import { WhatsNewDialog } from "./components/WhatsNewDialog";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/home" element={<Index />} />
          <Route path="/kdrama" element={<KDrama />} />
          <Route path="/western" element={<Western />} />
          <Route path="/live-tv" element={<LiveTV />} />
          <Route path="/genres" element={<Genres />} />
          <Route path="/genre/:id" element={<GenreDetail />} />
          <Route path="/movies" element={<Movies />} />
          <Route path="/trending" element={<Trending />} />
          <Route path="/coming-soon" element={<ComingSoon />} />
          <Route path="/search" element={<Search />} />
          <Route path="/downloads" element={<Downloads />} />
          <Route path="/movie/:id" element={<MovieDetail />} />
          <Route path="/tv/:id" element={<TVDetail />} />
          <Route path="/profile" element={<Account />} />
          <Route path="/account" element={<Account />} />
          <Route path="/parties" element={<WatchParties />} />
          <Route path="/party" element={<WatchParty />} />
          <Route path="/party/:id" element={<WatchParty />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/changelog" element={<Changelog />} />
          <Route path="/dmca" element={<DMCA />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/cookies" element={<CookiePolicy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
      <InstallAppBanner />
      <WhatsNewDialog />
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
