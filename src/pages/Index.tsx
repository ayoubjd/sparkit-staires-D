import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LayoutGrid, Timer, Bookmark, FileText, ArrowRight } from "lucide-react";

const tools = [
  {
    icon: LayoutGrid,
    title: "Projects",
    description: "Manage tasks with Kanban boards",
    path: "/projects",
    gradient: "bg-gradient-primary",
  },
  {
    icon: Timer,
    title: "Timer",
    description: "Pomodoro and stopwatch timers",
    path: "/timer",
    gradient: "bg-gradient-accent",
  },
  {
    icon: Bookmark,
    title: "Read Later",
    description: "Save articles for later reading",
    path: "/read-later",
    gradient: "bg-gradient-primary",
  },
  {
    icon: FileText,
    title: "Notes",
    description: "Simple and powerful note-taking",
    path: "/notes",
    gradient: "bg-gradient-accent",
  },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-3xl mx-auto animate-fade-in">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-gradient-primary mb-6">
            <LayoutGrid className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-primary bg-clip-text text-transparent">
            ProductiviKit
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Your all-in-one productivity toolkit. Manage projects, focus with timers, save content, and take notes - all in one place.
          </p>
          <Link to="/projects">
            <Button size="lg" className="bg-gradient-primary text-lg px-8">
              Get Started
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Tools Grid */}
      <section className="container mx-auto px-4 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {tools.map((tool, index) => {
            const Icon = tool.icon;
            return (
              <Link key={tool.path} to={tool.path}>
                <Card 
                  className="p-8 shadow-card hover:shadow-elevated transition-all group cursor-pointer animate-slide-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className={`inline-flex items-center justify-center h-12 w-12 rounded-xl ${tool.gradient} mb-4`}>
                    <Icon className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2 group-hover:text-primary transition-colors">
                    {tool.title}
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    {tool.description}
                  </p>
                  <div className="flex items-center text-primary font-medium">
                    Explore
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8 text-center text-sm text-muted-foreground">
          <p>ProductiviKit - Your productivity companion</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
