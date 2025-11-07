import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, ExternalLink, Trash2, Search } from "lucide-react";
import { toast } from "sonner";

type SavedLink = {
  id: string;
  url: string;
  title: string;
  thumbnail: string;
  savedAt: string;
};

const STORAGE_KEY = "productivit_links";

const ReadLater = () => {
  const [links, setLinks] = useState<SavedLink[]>([]);
  const [newUrl, setNewUrl] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Load from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setLinks(JSON.parse(stored));
    } else {
      // Default links
      setLinks([
        {
          id: "1",
          url: "https://example.com/article1",
          title: "10 Productivity Tips for Developers",
          thumbnail: "/placeholder.svg",
          savedAt: new Date("2024-01-15").toISOString(),
        },
        {
          id: "2",
          url: "https://example.com/article2",
          title: "Getting Started with TypeScript",
          thumbnail: "/placeholder.svg",
          savedAt: new Date("2024-01-14").toISOString(),
        },
      ]);
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (links.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
    }
  }, [links]);

  const addLink = () => {
    if (!newUrl.trim() || !newTitle.trim()) {
      toast.error("Please enter both URL and title");
      return;
    }

    const newLink: SavedLink = {
      id: Date.now().toString(),
      url: newUrl,
      title: newTitle,
      thumbnail: "/placeholder.svg",
      savedAt: new Date().toISOString(),
    };

    setLinks([newLink, ...links]);
    setNewUrl("");
    setNewTitle("");
    toast.success("Link saved successfully");
  };

  const deleteLink = (id: string) => {
    setLinks(links.filter((link) => link.id !== id));
    toast.success("Link removed");
  };

  const filteredLinks = links.filter((link) =>
    link.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Layout>
      <div className="animate-fade-in">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Read Later</h1>
          <p className="text-muted-foreground">Save articles and links to read later</p>
        </div>

        <Card className="mb-8 p-6 shadow-card">
          <h2 className="text-lg font-semibold mb-4">Add New Link</h2>
          <div className="space-y-4">
            <div>
              <Label htmlFor="url">URL</Label>
              <Input
                id="url"
                placeholder="https://example.com/article"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && newTitle && addLink()}
              />
            </div>
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="Article title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && newUrl && addLink()}
              />
            </div>
            <Button onClick={addLink} className="bg-gradient-primary w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              Save Link
            </Button>
          </div>
        </Card>

        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search saved links..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLinks.length === 0 ? (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              {searchQuery ? "No links found matching your search" : "No saved links yet"}
            </div>
          ) : (
            filteredLinks.map((link) => (
            <Card
              key={link.id}
              className="overflow-hidden shadow-card hover:shadow-elevated transition-all group animate-slide-in"
            >
              <div className="aspect-video bg-muted flex items-center justify-center">
                <img
                  src={link.thumbnail}
                  alt=""
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4">
                <h3 className="font-semibold mb-2 line-clamp-2">{link.title}</h3>
                <p className="text-sm text-muted-foreground mb-4 truncate">
                  {link.url}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {new Date(link.savedAt).toLocaleDateString()}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => window.open(link.url, "_blank")}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteLink(link.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
};

export default ReadLater;
