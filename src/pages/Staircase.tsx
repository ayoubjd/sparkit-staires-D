import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card } from "@/components/ui/card";
import { Plus, Trophy, Trash2, X, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Milestone {
  id: string;
  text: string;
  completed: boolean;
}

interface Goal {
  id: string;
  name: string;
  milestones: Milestone[];
}

const motivationalQuotes = {
  start: [
    "step by step you can do it",
    "every journey begins with a single step",
    "you've got this, keep going!",
  ],
  middle: [
    "you're half way to your dream",
    "amazing progress, keep climbing!",
    "you're doing great, don't stop now!",
  ],
  near: [
    "almost there, you can taste it!",
    "the summit is within reach!",
    "one more push, you've got this!",
  ],
};

const getStepColor = (index: number, total: number) => {
  // Gradient from coral/red at bottom to teal/green at top
  const hueStart = 10; // coral/red
  const hueEnd = 180; // teal/cyan
  const satStart = 85;
  const satEnd = 65;
  const lightStart = 65;
  const lightEnd = 55;
  
  const progress = index / Math.max(1, total - 1);
  const hue = hueStart + (hueEnd - hueStart) * progress;
  const sat = satStart + (satEnd - satStart) * progress;
  const light = lightStart + (lightEnd - lightStart) * progress;
  
  return `hsl(${hue}, ${sat}%, ${light}%)`;
};

const StickFigure = ({ size, completionRatio }: { size: number; completionRatio: number }) => {
  // Size grows from 1x to 2x based on progress
  const scale = 1 + completionRatio;
  // Stroke width increases to show strength
  const strokeWidth = 2 + completionRatio * 1.5;
  
  return (
    <svg
      width={size * scale}
      height={size * scale * 1.5}
      viewBox="0 0 40 60"
      className="transition-all duration-300"
    >
      {/* Head */}
      <circle
        cx="20"
        cy="10"
        r="6"
        fill="none"
        stroke="hsl(var(--foreground))"
        strokeWidth={strokeWidth}
      />
      {/* Body */}
      <line
        x1="20"
        y1="16"
        x2="20"
        y2="35"
        stroke="hsl(var(--foreground))"
        strokeWidth={strokeWidth}
      />
      {/* Arms */}
      <line
        x1="20"
        y1="22"
        x2="10"
        y2="28"
        stroke="hsl(var(--foreground))"
        strokeWidth={strokeWidth}
      />
      <line
        x1="20"
        y1="22"
        x2="30"
        y2="28"
        stroke="hsl(var(--foreground))"
        strokeWidth={strokeWidth}
      />
      {/* Legs */}
      <line
        x1="20"
        y1="35"
        x2="12"
        y2="50"
        stroke="hsl(var(--foreground))"
        strokeWidth={strokeWidth}
      />
      <line
        x1="20"
        y1="35"
        x2="28"
        y2="50"
        stroke="hsl(var(--foreground))"
        strokeWidth={strokeWidth}
      />
    </svg>
  );
};

const Staircase = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [newGoalName, setNewGoalName] = useState("");
  const [newMilestone, setNewMilestone] = useState("");
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [viewingGoalId, setViewingGoalId] = useState<string | null>(null);
  const [isGoalDialogOpen, setIsGoalDialogOpen] = useState(false);
  const [isMilestoneDialogOpen, setIsMilestoneDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const saved = localStorage.getItem("staircase-goals");
    if (saved) {
      setGoals(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("staircase-goals", JSON.stringify(goals));
  }, [goals]);

  const addGoal = () => {
    if (!newGoalName.trim()) return;
    
    const newGoal: Goal = {
      id: Date.now().toString(),
      name: newGoalName,
      milestones: [],
    };
    
    setGoals([...goals, newGoal]);
    setNewGoalName("");
    setIsGoalDialogOpen(false);
    toast({ title: "Goal created!", description: "Start adding milestones to climb your staircase." });
  };

  const addMilestone = () => {
    if (!newMilestone.trim() || !selectedGoalId) return;
    
    setGoals(goals.map(goal => {
      if (goal.id === selectedGoalId) {
        return {
          ...goal,
          milestones: [
            ...goal.milestones,
            { id: Date.now().toString(), text: newMilestone, completed: false }
          ],
        };
      }
      return goal;
    }));
    
    setNewMilestone("");
    setIsMilestoneDialogOpen(false);
    toast({ title: "Milestone added!", description: "One more step on your journey." });
  };

  const toggleMilestone = (goalId: string, milestoneId: string) => {
    setGoals(goals.map(goal => {
      if (goal.id === goalId) {
        const updatedMilestones = goal.milestones.map(m =>
          m.id === milestoneId ? { ...m, completed: !m.completed } : m
        );
        const justCompleted = updatedMilestones.find(m => m.id === milestoneId)?.completed;
        
        if (justCompleted) {
          const completedCount = updatedMilestones.filter(m => m.completed).length;
          const total = updatedMilestones.length;
          
          if (completedCount === total) {
            toast({ 
              title: "🎉 Goal Complete!", 
              description: "You've reached the summit! Amazing work!" 
            });
          } else {
            toast({ 
              title: "Step completed!", 
              description: "Keep climbing!" 
            });
          }
        }
        
        return { ...goal, milestones: updatedMilestones };
      }
      return goal;
    }));
  };

  const deleteGoal = (goalId: string) => {
    setGoals(goals.filter(g => g.id !== goalId));
    toast({ title: "Goal deleted" });
  };

  const deleteMilestone = (goalId: string, milestoneId: string) => {
    setGoals(goals.map(goal => {
      if (goal.id === goalId) {
        return {
          ...goal,
          milestones: goal.milestones.filter(m => m.id !== milestoneId),
        };
      }
      return goal;
    }));
  };

  const getMotivationalQuote = (completedCount: number, total: number) => {
    if (total === 0) return "";
    
    const progress = completedCount / total;
    let quotes = motivationalQuotes.start;
    
    if (progress >= 0.75) {
      quotes = motivationalQuotes.near;
    } else if (progress >= 0.3) {
      quotes = motivationalQuotes.middle;
    }
    
    return quotes[Math.floor(Math.random() * quotes.length)];
  };

  const viewingGoal = viewingGoalId ? goals.find(g => g.id === viewingGoalId) : null;

  // Full screen staircase view
  if (viewingGoal) {
    const completedCount = viewingGoal.milestones.filter(m => m.completed).length;
    const total = viewingGoal.milestones.length;
    const completionRatio = total > 0 ? completedCount / total : 0;
    const isComplete = total > 0 && completedCount === total;
    const quote = getMotivationalQuote(completedCount, total);

    return (
      <Layout>
        <div className="min-h-[calc(100vh-8rem)] flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <Button variant="ghost" onClick={() => setViewingGoalId(null)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Goals
            </Button>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedGoalId(viewingGoalId);
                  setIsMilestoneDialogOpen(true);
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Step
              </Button>
              <Button variant="ghost" size="icon" onClick={() => deleteGoal(viewingGoalId)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex-1 relative bg-gradient-subtle rounded-lg overflow-auto">
            {/* Trophy and goal at the top */}
            <div className="absolute top-8 right-8 md:right-16 flex flex-col items-center gap-2 z-20">
              {isComplete && (
                <Trophy className="h-12 w-12 md:h-16 md:w-16 text-amber-500 animate-bounce" />
              )}
              <div className="bg-primary text-primary-foreground px-6 py-3 rounded-lg shadow-lg font-bold text-lg md:text-xl max-w-xs text-center">
                {viewingGoal.name}
              </div>
            </div>

            {viewingGoal.milestones.length === 0 ? (
              <div className="flex items-center justify-center min-h-[500px]">
                <div className="text-center">
                  <Trophy className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg text-muted-foreground">Add milestones to build your staircase</p>
                </div>
              </div>
            ) : (
              <div 
                className="relative p-8"
                style={{
                  minHeight: `${Math.max(600, total * 100)}px`,
                  minWidth: `${Math.max(800, total * 150 + 300)}px`,
                }}
              >
                {/* Staircase steps going diagonal from bottom-left */}
                {viewingGoal.milestones.map((milestone, index) => {
                  const stepWidth = 200;
                  const stepHeight = 80;
                  const leftOffset = 50 + index * 150;
                  const bottomOffset = 50 + index * 90;
                  const stepColor = getStepColor(index, total);
                  const isStepCompleted = milestone.completed;
                  const showStickman = isStepCompleted && 
                    (index === completedCount - 1 || (isComplete && index === total - 1));

                  return (
                    <div
                      key={milestone.id}
                      className="absolute transition-all duration-300"
                      style={{
                        left: `${leftOffset}px`,
                        bottom: `${bottomOffset}px`,
                        width: `${stepWidth}px`,
                        height: `${stepHeight}px`,
                      }}
                    >
                      {/* Step */}
                      <button
                        onClick={() => toggleMilestone(viewingGoal.id, milestone.id)}
                        className={`w-full h-full rounded-lg border-2 transition-all duration-300 relative overflow-hidden group shadow-lg ${
                          isStepCompleted 
                            ? "border-transparent" 
                            : "border-border hover:border-primary bg-card"
                        }`}
                        style={{
                          backgroundColor: isStepCompleted ? stepColor : undefined,
                        }}
                      >
                        <div className={`absolute inset-0 flex items-center justify-center px-4 ${
                          isStepCompleted ? "text-white" : "text-foreground"
                        }`}>
                          <span className="font-medium text-sm text-center leading-tight">
                            {milestone.text}
                          </span>
                        </div>
                        
                        {!isStepCompleted && (
                          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteMilestone(viewingGoal.id, milestone.id);
                              }}
                              className="p-1 rounded bg-destructive text-destructive-foreground"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                      </button>

                      {/* Stick figure on completed step */}
                      {showStickman && (
                        <div className="absolute -top-24 left-1/2 -translate-x-1/2 flex flex-col items-center z-10">
                          <StickFigure size={35} completionRatio={completionRatio} />
                          {quote && (
                            <div className="mt-2 w-48 bg-card border-2 border-border rounded-lg p-3 text-sm text-center shadow-lg relative">
                              {quote}
                              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-border" />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Progress info */}
            <div className="absolute bottom-4 left-4 bg-card/90 backdrop-blur-sm px-4 py-2 rounded-lg shadow-md z-10">
              <p className="text-sm font-medium">
                Progress: {completedCount} / {total} steps completed
              </p>
            </div>
          </div>
        </div>

        <Dialog open={isMilestoneDialogOpen} onOpenChange={setIsMilestoneDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Milestone</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Input
                placeholder="e.g., Learn english basics"
                value={newMilestone}
                onChange={(e) => setNewMilestone(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addMilestone()}
              />
              <Button onClick={addMilestone} className="w-full">Add Milestone</Button>
            </div>
          </DialogContent>
        </Dialog>
      </Layout>
    );
  }

  // Grid view of all goals
  return (
    <Layout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Progress Staircase</h1>
            <p className="text-muted-foreground">Visualize your journey to success</p>
          </div>
          <Dialog open={isGoalDialogOpen} onOpenChange={setIsGoalDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Goal
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create a New Goal</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <Input
                  placeholder="e.g., Be fluent in English"
                  value={newGoalName}
                  onChange={(e) => setNewGoalName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addGoal()}
                />
                <Button onClick={addGoal} className="w-full">Create Goal</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {goals.length === 0 && (
          <Card className="p-12 text-center">
            <Trophy className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No goals yet</h3>
            <p className="text-muted-foreground mb-4">Create your first goal and start climbing!</p>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((goal) => {
            const completedCount = goal.milestones.filter(m => m.completed).length;
            const total = goal.milestones.length;
            const isComplete = total > 0 && completedCount === total;

            return (
              <Card 
                key={goal.id} 
                className="p-6 space-y-4 cursor-pointer hover:shadow-elevated transition-all"
                onClick={() => setViewingGoalId(goal.id)}
              >
                <div className="text-center space-y-2">
                  {isComplete && (
                    <Trophy className="h-8 w-8 mx-auto text-amber-500" />
                  )}
                  <h3 className="font-bold text-lg">{goal.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {completedCount} / {total} steps completed
                  </p>
                  {total > 0 && (
                    <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
                      <div 
                        className="h-full bg-primary transition-all duration-300"
                        style={{ width: `${(completedCount / total) * 100}%` }}
                      />
                    </div>
                  )}
                </div>
                {goal.milestones.length === 0 && (
                  <p className="text-center text-muted-foreground text-sm">
                    Click to add milestones
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </Layout>
  );
};

export default Staircase;
