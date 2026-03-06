import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { MobileLayout } from "@/components/MobileLayout";

// Pages
import Splash from "@/pages/Splash";
import RoleSelection from "@/pages/RoleSelection";
import Auth from "@/pages/Auth";
import Home from "@/pages/Home";
import Profile from "@/pages/Profile";
import CreateOffer from "@/pages/CreateOffer";
import Messages from "@/pages/Messages";
import Search from "@/pages/Search";
import Support from "@/pages/Support";
import Settings from "@/pages/Settings";
import Chat from "@/pages/Chat";
import CreateProfile from "@/pages/CreateProfile";
import CampaignDetail from "@/pages/CampaignDetail";
import Terms from "@/pages/Terms";
import Privacy from "@/pages/Privacy";
import Report from "@/pages/Report";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <MobileLayout>
      <Switch>
        <Route path="/" component={Splash} />
        <Route path="/role" component={RoleSelection} />
        <Route path="/auth" component={Auth} />
        <Route path="/home" component={Home} />
        <Route path="/profile/:id" component={Profile} />
        <Route path="/profile" component={Profile} />
        <Route path="/create" component={CreateOffer} />
        <Route path="/messages" component={Messages} />
        <Route path="/search" component={Search} />
        <Route path="/support" component={Support} />
        <Route path="/settings" component={Settings} />
        <Route path="/chat/:id" component={Chat} />
        <Route path="/campaign/:id" component={CampaignDetail} />
        <Route path="/create-profile" component={CreateProfile} />
        <Route path="/report" component={Report} />
        <Route path="/terms" component={Terms} />
        <Route path="/privacy" component={Privacy} />
        <Route component={NotFound} />
      </Switch>
    </MobileLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;