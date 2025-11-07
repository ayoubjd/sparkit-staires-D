import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, Bold, Italic, List } from "lucide-react";
import { toast } from "sonner";

type Note = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
};

const STORAGE_KEY = "productivit_notes";

const Notes = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");

  // Load from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setNotes(JSON.parse(stored));
    } else {
      // Default note
      setNotes([
        {
          id: "1",
          title: "Meeting Notes",
          content: "Discussed project timeline and deliverables...",
          createdAt: new Date("2024-01-15").toISOString(),
        },
      ]);
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (notes.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }
  }, [notes]);

  const createNote = () => {
    if (!newTitle.trim()) {
      toast.error("Please add a title");
      return;
    }

    const note: Note = {
      id: Date.now().toString(),
      title: newTitle,
      content: newContent,
      createdAt: new Date().toISOString(),
    };

    setNotes([note, ...notes]);
    setSelectedNote(note);
    setNewTitle("");
    setNewContent("");
    setIsCreating(false);
    toast.success("Note created");
  };

  const updateNote = () => {
    if (!selectedNote) return;

    setNotes(
      notes.map((note) =>
        note.id === selectedNote.id ? selectedNote : note
      )
    );
    toast.success("Note saved");
  };

  const deleteNote = (id: string) => {
    setNotes(notes.filter((note) => note.id !== id));
    if (selectedNote?.id === id) {
      setSelectedNote(null);
    }
    toast.success("Note deleted");
  };

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
        {/* Notes List */}
        <Card className="p-4 shadow-card lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-lg">Notes</h2>
            <Button
              size="sm"
              onClick={() => setIsCreating(true)}
              className="bg-gradient-primary"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-2">
            {notes.map((note) => (
              <Card
                key={note.id}
                className={`p-3 cursor-pointer transition-all hover:shadow-card ${
                  selectedNote?.id === note.id ? "border-primary" : ""
                }`}
                onClick={() => setSelectedNote(note)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-medium mb-1">{note.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {note.content || "Empty note"}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNote(note.id);
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </Card>

        {/* Editor */}
        <Card className="p-6 shadow-elevated lg:col-span-2">
          {isCreating ? (
            <div className="space-y-4 animate-slide-in">
              <h2 className="text-2xl font-bold">New Note</h2>
              <Input
                placeholder="Note title..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
              <div className="border rounded-lg">
                <div className="border-b p-2 flex gap-1">
                  <Button size="sm" variant="ghost">
                    <Bold className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Italic className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost">
                    <List className="h-4 w-4" />
                  </Button>
                </div>
                <Textarea
                  placeholder="Start writing..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  className="min-h-[400px] border-0 focus-visible:ring-0"
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={createNote} className="bg-gradient-primary">
                  Create Note
                </Button>
                <Button variant="outline" onClick={() => setIsCreating(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : selectedNote ? (
            <div className="space-y-4 animate-slide-in">
              <Input
                value={selectedNote.title}
                onChange={(e) =>
                  setSelectedNote({ ...selectedNote, title: e.target.value })
                }
                className="text-2xl font-bold border-0 focus-visible:ring-0 px-0"
              />
              <div className="border rounded-lg">
                <div className="border-b p-2 flex gap-1">
                  <Button size="sm" variant="ghost">
                    <Bold className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Italic className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost">
                    <List className="h-4 w-4" />
                  </Button>
                </div>
                <Textarea
                  value={selectedNote.content}
                  onChange={(e) =>
                    setSelectedNote({ ...selectedNote, content: e.target.value })
                  }
                  className="min-h-[400px] border-0 focus-visible:ring-0"
                />
              </div>
              <Button onClick={updateNote} className="bg-gradient-primary">
                Save Changes
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-center h-[500px] text-center">
              <div>
                <h3 className="text-xl font-semibold mb-2">No note selected</h3>
                <p className="text-muted-foreground mb-4">
                  Select a note from the list or create a new one
                </p>
                <Button onClick={() => setIsCreating(true)} className="bg-gradient-primary">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Note
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </Layout>
  );
};

export default Notes;
