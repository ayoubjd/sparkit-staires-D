import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, Check, Edit2, Flame, TrendingUp, Award, Target, Calendar as CalendarIcon } from "lucide-react";
import { toast } from "sonner";
import { format, startOfWeek, addDays, isSameDay, parseISO, differenceInDays, startOfMonth, endOfMonth, getDaysInMonth, getDay } from "date-fns";
import { Progress } from "@/components/ui/progress";

interface Habit {
  id: string;
  name: string;
  color: string;
  completions: string[];
}

const HABIT_COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--accent))", 
  "hsl(var(--success))",
  "hsl(142 71% 45%)",
  "hsl(280 80% 60%)",
  "hsl(30 90% 55%)",
];

const Habits = () => {
  const [habits, setHabits] = useState<Habit[]>([
    { id: "1", name: "Morning Exercise", color: HABIT_COLORS[0], completions: [] },
    { id: "2", name: "Read 30 minutes", color: HABIT_COLORS[1], completions: [] },
  ]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [newHabitName, setNewHabitName] = useState("");
  const [selectedColor, setSelectedColor] = useState(HABIT_COLORS[0]);
  const [heatmapDialogOpen, setHeatmapDialogOpen] = useState(false);
  const [heatmapHabit, setHeatmapHabit] = useState<Habit | null>(null);

  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const calculateStreak = (completions: string[]) => {
    if (completions.length === 0) return 0;
    
    const sortedDates = completions
      .map(d => parseISO(d))
      .sort((a, b) => b.getTime() - a.getTime());
    
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);
    
    for (const date of sortedDates) {
      const diff = differenceInDays(currentDate, date);
      if (diff === streak) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  };

  const calculateBestStreak = (completions: string[]) => {
    if (completions.length === 0) return 0;
    
    const sortedDates = completions
      .map(d => parseISO(d))
      .sort((a, b) => a.getTime() - b.getTime());
    
    let bestStreak = 0;
    let currentStreak = 1;
    
    for (let i = 1; i < sortedDates.length; i++) {
      const diff = differenceInDays(sortedDates[i], sortedDates[i - 1]);
      if (diff === 1) {
        currentStreak++;
        bestStreak = Math.max(bestStreak, currentStreak);
      } else {
        currentStreak = 1;
      }
    }
    
    return Math.max(bestStreak, currentStreak);
  };

  const addHabit = () => {
    if (!newHabitName.trim()) {
      toast.error("Please enter a habit name");
      return;
    }

    const newHabit: Habit = {
      id: Date.now().toString(),
      name: newHabitName,
      color: selectedColor,
      completions: [],
    };

    setHabits([...habits, newHabit]);
    setNewHabitName("");
    setSelectedColor(HABIT_COLORS[0]);
    setDialogOpen(false);
    toast.success("Habit added successfully");
  };

  const updateHabit = () => {
    if (!editingHabit || !editingHabit.name.trim()) {
      toast.error("Please enter a habit name");
      return;
    }

    setHabits(habits.map(h => h.id === editingHabit.id ? editingHabit : h));
    setEditDialogOpen(false);
    setEditingHabit(null);
    toast.success("Habit updated");
  };

  const deleteHabit = (id: string) => {
    setHabits(habits.filter((h) => h.id !== id));
    toast.success("Habit deleted");
  };

  const toggleCompletion = (habitId: string, date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    setHabits(
      habits.map((habit) => {
        if (habit.id === habitId) {
          const isCompleted = habit.completions.includes(dateStr);
          return {
            ...habit,
            completions: isCompleted
              ? habit.completions.filter((d) => d !== dateStr)
              : [...habit.completions, dateStr],
          };
        }
        return habit;
      })
    );
  };

  const isCompleted = (habit: Habit, date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return habit.completions.includes(dateStr);
  };

  const weekProgress = (habit: Habit) => {
    const completed = weekDays.filter(day => isCompleted(habit, day)).length;
    return (completed / 7) * 100;
  };

  const openEditDialog = (habit: Habit) => {
    setEditingHabit({ ...habit });
    setEditDialogOpen(true);
  };

  const openHeatmapDialog = (habit: Habit) => {
    setHeatmapHabit(habit);
    setHeatmapDialogOpen(true);
  };

  const renderMonthHeatmap = (habit: Habit) => {
    const today = new Date();
    const monthStart = startOfMonth(today);
    const monthEnd = endOfMonth(today);
    const daysInMonth = getDaysInMonth(today);
    const startDayOfWeek = getDay(monthStart);
    
    const days = [];
    
    // Add empty cells for days before month start
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(<div key={`empty-${i}`} className="w-10 h-10" />);
    }
    
    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(today.getFullYear(), today.getMonth(), day);
      const dateStr = format(date, "yyyy-MM-dd");
      const isCompleted = habit.completions.includes(dateStr);
      const isToday = isSameDay(date, today);
      
      days.push(
        <div
          key={day}
          className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center text-sm font-medium transition-all ${
            isCompleted
              ? "border-transparent text-primary-foreground shadow-sm"
              : isToday
              ? "border-primary text-primary"
              : "border-border text-muted-foreground"
          }`}
          style={isCompleted ? { backgroundColor: habit.color } : {}}
        >
          {day}
        </div>
      );
    }
    
    return days;
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto space-y-6 pb-20 md:pb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Habits Tracker</h1>
            <p className="text-muted-foreground mt-1">Build better habits, one day at a time</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="shadow-elevated">
                <Plus className="h-4 w-4 mr-2" />
                Add Habit
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Habit</DialogTitle>
                <DialogDescription>Create a new habit to track daily.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="habit-name">Habit Name</Label>
                  <Input
                    id="habit-name"
                    placeholder="e.g., Morning Exercise"
                    value={newHabitName}
                    onChange={(e) => setNewHabitName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addHabit()}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Choose Color</Label>
                  <div className="flex gap-2">
                    {HABIT_COLORS.map((color) => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`w-10 h-10 rounded-lg border-2 transition-all ${
                          selectedColor === color ? "border-foreground scale-110" : "border-border"
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
                <Button onClick={addHabit} className="w-full">
                  Add Habit
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Total Habits
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{habits.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Active habits to track</p>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Flame className="h-4 w-4 text-accent" />
                Best Streak
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {Math.max(0, ...habits.map(h => calculateBestStreak(h.completions)))}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Days in a row</p>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Award className="h-4 w-4 text-success" />
                Week Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {habits.length > 0 
                  ? Math.round(habits.reduce((acc, h) => acc + weekProgress(h), 0) / habits.length)
                  : 0}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">Average completion</p>
            </CardContent>
          </Card>
        </div>

        {/* Habits List */}
        <div className="space-y-4">
          {habits.map((habit) => {
            const streak = calculateStreak(habit.completions);
            const bestStreak = calculateBestStreak(habit.completions);
            const progress = weekProgress(habit);

            return (
              <Card key={habit.id} className="shadow-card hover:shadow-elevated transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: habit.color }}
                      />
                      <CardTitle className="text-lg">{habit.name}</CardTitle>
                    </div>
                    <div className="flex items-center gap-2">
                      {streak > 0 && (
                        <div className="flex items-center gap-1 text-accent">
                          <Flame className="h-4 w-4" />
                          <span className="text-sm font-bold">{streak}</span>
                        </div>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openHeatmapDialog(habit)}
                      >
                        <CalendarIcon className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(habit)}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteHabit(habit.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
                    <span>Best: {bestStreak} days</span>
                    <span>Total: {habit.completions.length} days</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {weekDays.map((day) => (
                      <button
                        key={day.toString()}
                        onClick={() => toggleCompletion(habit.id, day)}
                        className="flex-shrink-0 flex flex-col items-center gap-2 group"
                      >
                        <span className={`text-xs font-medium ${
                          isSameDay(day, today) ? "text-primary" : "text-muted-foreground"
                        }`}>
                          {format(day, "EEE")}
                        </span>
                        <div
                          className={`w-12 h-12 rounded-lg border-2 flex items-center justify-center transition-all ${
                            isCompleted(habit, day)
                              ? "border-transparent text-primary-foreground shadow-card"
                              : "border-border group-hover:border-primary"
                          }`}
                          style={isCompleted(habit, day) ? { backgroundColor: habit.color } : {}}
                        >
                          {isCompleted(habit, day) ? (
                            <Check className="h-5 w-5" />
                          ) : (
                            <span className="text-sm">{format(day, "d")}</span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Week Progress</span>
                      <span className="font-medium">{Math.round(progress)}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {habits.length === 0 && (
            <Card className="shadow-card">
              <CardContent className="text-center py-12">
                <div className="flex flex-col items-center gap-3">
                  <Target className="h-12 w-12 text-muted-foreground/50" />
                  <p className="text-muted-foreground">No habits yet. Add one to get started!</p>
                  <Button onClick={() => setDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Habit
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Edit Dialog */}
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Habit</DialogTitle>
              <DialogDescription>Update your habit details.</DialogDescription>
            </DialogHeader>
            {editingHabit && (
              <div className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-habit-name">Habit Name</Label>
                  <Input
                    id="edit-habit-name"
                    value={editingHabit.name}
                    onChange={(e) => setEditingHabit({ ...editingHabit, name: e.target.value })}
                    onKeyDown={(e) => e.key === "Enter" && updateHabit()}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Choose Color</Label>
                  <div className="flex gap-2">
                    {HABIT_COLORS.map((color) => (
                      <button
                        key={color}
                        onClick={() => setEditingHabit({ ...editingHabit, color })}
                        className={`w-10 h-10 rounded-lg border-2 transition-all ${
                          editingHabit.color === color ? "border-foreground scale-110" : "border-border"
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
                <Button onClick={updateHabit} className="w-full">
                  Update Habit
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Heatmap Dialog */}
        <Dialog open={heatmapDialogOpen} onOpenChange={setHeatmapDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: heatmapHabit?.color }}
                />
                {heatmapHabit?.name} - {format(new Date(), "MMMM yyyy")}
              </DialogTitle>
              <DialogDescription>Monthly completion heatmap</DialogDescription>
            </DialogHeader>
            {heatmapHabit && (
              <div className="mt-4">
                <div className="grid grid-cols-7 gap-2 mb-2">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                    <div key={day} className="text-center text-xs font-medium text-muted-foreground">
                      {day}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {renderMonthHeatmap(heatmapHabit)}
                </div>
                <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                  <span>Less</span>
                  <div className="flex gap-1">
                    <div className="w-4 h-4 rounded border-2 border-border" />
                    <div 
                      className="w-4 h-4 rounded opacity-50" 
                      style={{ backgroundColor: heatmapHabit.color }}
                    />
                    <div 
                      className="w-4 h-4 rounded" 
                      style={{ backgroundColor: heatmapHabit.color }}
                    />
                  </div>
                  <span>More</span>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default Habits;
