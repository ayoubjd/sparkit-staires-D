import { useState } from "react";
import { Plus, Edit2, Trash2, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Layout } from "@/components/Layout";

interface MicroGoal {
  id: string;
  title: string;
  completed: boolean;
}

interface Goal {
  id: string;
  title: string;
  description: string;
  importance: number; // 1-10 for size
  completion: number; // 0-100 for color intensity
  microGoals: MicroGoal[];
  orbitRadius: number;
  orbitSpeed: number;
}

const Goals = () => {
  const [goals, setGoals] = useState<Goal[]>([
    {
      id: "1",
      title: "Learn Web Development",
      description: "Master frontend and backend",
      importance: 8,
      completion: 65,
      microGoals: [
        { id: "m1", title: "Complete React course", completed: true },
        { id: "m2", title: "Build 3 projects", completed: true },
        { id: "m3", title: "Learn TypeScript", completed: false },
      ],
      orbitRadius: 180,
      orbitSpeed: 60,
    },
  ]);

  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [newGoal, setNewGoal] = useState({
    title: "",
    description: "",
    importance: 5,
    completion: 0,
  });

  const addGoal = () => {
    if (!newGoal.title.trim()) return;
    
    const orbitRadii = [180, 250, 320];
    const speeds = [60, 80, 100];
    
    const goal: Goal = {
      id: Date.now().toString(),
      ...newGoal,
      microGoals: [],
      orbitRadius: orbitRadii[goals.length % 3],
      orbitSpeed: speeds[goals.length % 3],
    };
    
    setGoals([...goals, goal]);
    setNewGoal({ title: "", description: "", importance: 5, completion: 0 });
    setIsAddDialogOpen(false);
  };

  const deleteGoal = (id: string) => {
    setGoals(goals.filter(g => g.id !== id));
    if (selectedGoal?.id === id) setSelectedGoal(null);
  };

  const addMicroGoal = (goalId: string, microTitle: string) => {
    if (!microTitle.trim()) return;
    
    setGoals(goals.map(g => {
      if (g.id === goalId) {
        return {
          ...g,
          microGoals: [...g.microGoals, {
            id: Date.now().toString(),
            title: microTitle,
            completed: false,
          }],
        };
      }
      return g;
    }));
  };

  const toggleMicroGoal = (goalId: string, microId: string) => {
    setGoals(goals.map(g => {
      if (g.id === goalId) {
        const updatedMicros = g.microGoals.map(m =>
          m.id === microId ? { ...m, completed: !m.completed } : m
        );
        const completedCount = updatedMicros.filter(m => m.completed).length;
        const newCompletion = updatedMicros.length > 0
          ? Math.round((completedCount / updatedMicros.length) * 100)
          : 0;
        
        return { ...g, microGoals: updatedMicros, completion: newCompletion };
      }
      return g;
    }));
  };

  const deleteMicroGoal = (goalId: string, microId: string) => {
    setGoals(goals.map(g => {
      if (g.id === goalId) {
        return {
          ...g,
          microGoals: g.microGoals.filter(m => m.id !== microId),
        };
      }
      return g;
    }));
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-[#1a0b2e] via-[#16213e] to-[#0f3460] relative overflow-hidden">
        {/* Background particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-white/20 rounded-full animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${2 + Math.random() * 3}s`,
              }}
            />
          ))}
        </div>

        {/* Header */}
        <div className="relative z-10 p-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-white">Orbit Goals</h1>
            <p className="text-white/60 mt-1">Your goals in motion</p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary/80 hover:bg-primary text-white">
                <Plus className="mr-2 h-4 w-4" />
                Add Goal
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card">
              <DialogHeader>
                <DialogTitle>Create New Goal</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Title</Label>
                  <Input
                    value={newGoal.title}
                    onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                    placeholder="e.g., Learn a new language"
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <Input
                    value={newGoal.description}
                    onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                    placeholder="Brief description"
                  />
                </div>
                <div>
                  <Label>Importance (Size): {newGoal.importance}/10</Label>
                  <Slider
                    value={[newGoal.importance]}
                    onValueChange={(v) => setNewGoal({ ...newGoal, importance: v[0] })}
                    min={1}
                    max={10}
                    step={1}
                  />
                </div>
                <Button onClick={addGoal} className="w-full">Create Goal</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Orbit System */}
        <div className="relative h-[calc(100vh-200px)] flex items-center justify-center">
          {/* Central Planet */}
          <div className="relative z-20 w-32 h-32 rounded-full bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center shadow-2xl shadow-primary/50 animate-pulse">
            <Target className="w-12 h-12 text-white" />
            <div className="absolute inset-0 rounded-full border-2 border-white/20 animate-spin" style={{ animationDuration: "20s" }} />
          </div>

          {/* Orbiting Goals */}
          {goals.map((goal, index) => {
            const size = 60 + goal.importance * 4;
            const completionColor = `hsl(${goal.completion * 1.2}, 70%, ${50 + goal.completion / 4}%)`;
            
            return (
              <div key={goal.id}>
                {/* Orbit path */}
                <div
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10"
                  style={{
                    width: goal.orbitRadius * 2,
                    height: goal.orbitRadius * 2,
                  }}
                />
                
                {/* Goal bubble */}
                <div
                  className="absolute top-1/2 left-1/2 cursor-pointer transition-transform hover:scale-110 group"
                  style={{
                    width: size,
                    height: size,
                    animation: `orbit ${goal.orbitSpeed}s linear infinite`,
                    transformOrigin: `0 0`,
                  }}
                  onClick={() => setSelectedGoal(selectedGoal?.id === goal.id ? null : goal)}
                >
                  <div
                    className="w-full h-full rounded-full flex flex-col items-center justify-center shadow-2xl backdrop-blur-sm border border-white/20 relative overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${completionColor}, ${completionColor}dd)`,
                    }}
                  >
                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative z-10 text-center p-2">
                      <p className="text-white font-semibold text-xs leading-tight">{goal.title}</p>
                      <p className="text-white/70 text-[10px] mt-1">{goal.completion}%</p>
                    </div>
                    
                    {/* Micro goals (UFOs) orbiting the goal */}
                    {selectedGoal?.id === goal.id && goal.microGoals.map((micro, mIndex) => {
                      const microSize = 24;
                      const microOrbit = size / 2 + 30;
                      
                      return (
                        <div
                          key={micro.id}
                          className="absolute"
                          style={{
                            width: microSize,
                            height: microSize,
                            animation: `orbit ${15 + mIndex * 5}s linear infinite`,
                            transformOrigin: `${microOrbit}px ${microOrbit}px`,
                            opacity: micro.completed ? 0.4 : 1,
                          }}
                        >
                          <div className={`w-full h-full rounded-full ${micro.completed ? 'bg-green-400/50' : 'bg-purple-400'} border-2 border-white/40 flex items-center justify-center shadow-lg`}>
                            <div className="w-2 h-2 rounded-full bg-white" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Goal Panel */}
        {selectedGoal && (
          <div className="fixed right-6 top-24 w-80 bg-card/95 backdrop-blur-lg rounded-lg shadow-2xl p-6 border border-border z-50 animate-in slide-in-from-right">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-foreground">{selectedGoal.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{selectedGoal.description}</p>
              </div>
              <div className="flex gap-2">
                <Button size="icon" variant="ghost" onClick={() => deleteGoal(selectedGoal.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="mb-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-semibold text-foreground">{selectedGoal.completion}%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${selectedGoal.completion}%` }}
                />
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-3 text-foreground">Micro Goals (UFOs)</h4>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {selectedGoal.microGoals.map(micro => (
                  <div key={micro.id} className="flex items-center gap-2 p-2 rounded bg-muted/50 group">
                    <input
                      type="checkbox"
                      checked={micro.completed}
                      onChange={() => toggleMicroGoal(selectedGoal.id, micro.id)}
                      className="rounded border-input"
                    />
                    <span className={`flex-1 text-sm ${micro.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                      {micro.title}
                    </span>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="opacity-0 group-hover:opacity-100 h-6 w-6"
                      onClick={() => deleteMicroGoal(selectedGoal.id, micro.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
              
              <div className="mt-3 flex gap-2">
                <Input
                  placeholder="Add micro goal..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      addMicroGoal(selectedGoal.id, e.currentTarget.value);
                      e.currentTarget.value = '';
                    }
                  }}
                  className="text-sm"
                />
                <Button size="icon" onClick={(e) => {
                  const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                  addMicroGoal(selectedGoal.id, input.value);
                  input.value = '';
                }}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}

        <style>{`
          @keyframes orbit {
            from {
              transform: rotate(0deg) translateX(var(--orbit-radius, 200px)) rotate(0deg);
            }
            to {
              transform: rotate(360deg) translateX(var(--orbit-radius, 200px)) rotate(-360deg);
            }
          }
        `}</style>
      </div>
    </Layout>
  );
};

export default Goals;
