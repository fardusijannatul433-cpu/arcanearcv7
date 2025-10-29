import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { WebSocketProvider } from "@/components/WebSocketProvider";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import About from "@/pages/About";
import Program from "@/pages/Program";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import Dashboard from "@/pages/Dashboard";
import Journal from "@/pages/Journal";
import Challenges from "@/pages/Challenges";
import Learning from "@/pages/Learning";
import Profile from "@/pages/Profile";
import Inbox from "@/pages/Inbox";
import AdminDashboard from "@/pages/AdminDashboard";
import AdminUsers from "@/pages/AdminUsers";
import AdminMessages from "@/pages/AdminMessages";
import AdminTasks from "@/pages/AdminTasks";
import AdminChallenges from "@/pages/AdminChallenges";
import AdminAnnouncements from "@/pages/AdminAnnouncements";
import AdminResources from "@/pages/AdminResources";
import AdminLogin from "@/pages/AdminLogin";

function PublicRouter() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/about" component={About} />
      <Route path="/program" component={Program} />
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />
      <Route component={NotFound} />
    </Switch>
  );
}

function DashboardLayout({ children }: { children: React.ReactNode }) {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <WebSocketProvider>
      <SidebarProvider style={style as React.CSSProperties}>
        <div className="flex h-screen w-full">
          <AppSidebar />
          <div className="flex flex-col flex-1 overflow-hidden">
            <header className="flex items-center justify-between p-4 border-b border-border bg-background">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <ThemeToggle />
            </header>
            <main className="flex-1 overflow-y-auto bg-background">
              {children}
            </main>
          </div>
        </div>
      </SidebarProvider>
    </WebSocketProvider>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Switch>
          {/* Admin Login - No Layout */}
          <Route path="/admin/login" component={AdminLogin} />
          
          {/* Dashboard Routes - With Layout */}
          <Route path="/dashboard">
            {() => (
              <DashboardLayout>
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              </DashboardLayout>
            )}
          </Route>
          <Route path="/dashboard/journal">
            {() => (
              <DashboardLayout>
                <ProtectedRoute>
                  <Journal />
                </ProtectedRoute>
              </DashboardLayout>
            )}
          </Route>
          <Route path="/dashboard/challenges">
            {() => (
              <DashboardLayout>
                <ProtectedRoute>
                  <Challenges />
                </ProtectedRoute>
              </DashboardLayout>
            )}
          </Route>
          <Route path="/dashboard/learning">
            {() => (
              <DashboardLayout>
                <ProtectedRoute>
                  <Learning />
                </ProtectedRoute>
              </DashboardLayout>
            )}
          </Route>
          <Route path="/dashboard/profile">
            {() => (
              <DashboardLayout>
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              </DashboardLayout>
            )}
          </Route>
          <Route path="/dashboard/inbox">
            {() => (
              <DashboardLayout>
                <ProtectedRoute>
                  <Inbox />
                </ProtectedRoute>
              </DashboardLayout>
            )}
          </Route>

          {/* Admin Routes - With Layout */}
          <Route path="/admin">
            {() => (
              <DashboardLayout>
                <ProtectedRoute requireAdmin>
                  <AdminDashboard />
                </ProtectedRoute>
              </DashboardLayout>
            )}
          </Route>
          <Route path="/admin/users">
            {() => (
              <DashboardLayout>
                <ProtectedRoute requireAdmin>
                  <AdminUsers />
                </ProtectedRoute>
              </DashboardLayout>
            )}
          </Route>
          <Route path="/admin/messages">
            {() => (
              <DashboardLayout>
                <ProtectedRoute requireAdmin>
                  <AdminMessages />
                </ProtectedRoute>
              </DashboardLayout>
            )}
          </Route>
          <Route path="/admin/tasks">
            {() => (
              <DashboardLayout>
                <ProtectedRoute requireAdmin>
                  <AdminTasks />
                </ProtectedRoute>
              </DashboardLayout>
            )}
          </Route>
          <Route path="/admin/challenges">
            {() => (
              <DashboardLayout>
                <ProtectedRoute requireAdmin>
                  <AdminChallenges />
                </ProtectedRoute>
              </DashboardLayout>
            )}
          </Route>
          <Route path="/admin/announcements">
            {() => (
              <DashboardLayout>
                <ProtectedRoute requireAdmin>
                  <AdminAnnouncements />
                </ProtectedRoute>
              </DashboardLayout>
            )}
          </Route>
          <Route path="/admin/resources">
            {() => (
              <DashboardLayout>
                <ProtectedRoute requireAdmin>
                  <AdminResources />
                </ProtectedRoute>
              </DashboardLayout>
            )}
          </Route>

          {/* Public Routes */}
          <Route path="/" component={Landing} />
          <Route path="/about" component={About} />
          <Route path="/program" component={Program} />
          <Route path="/login" component={Login} />
          <Route path="/signup" component={Signup} />
          
          {/* 404 Catch-all */}
          <Route component={NotFound} />
        </Switch>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
