import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2, Calendar as CalendarIcon, Repeat, CheckSquare } from "lucide-react";
import { toast } from "sonner";
import { format, addDays, addWeeks, addMonths, addYears, isSameDay, isAfter, isBefore } from "date-fns";

interface Event {
  id: string;
  title: string;
  date: Date;
  recurring: "none" | "weekly" | "monthly" | "yearly";
}

interface TodayTask {
  id: string;
  text: string;
  completed: boolean;
}

const Events = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventDate, setNewEventDate] = useState<Date | undefined>(new Date());
  const [newEventRecurring, setNewEventRecurring] = useState<"none" | "weekly" | "monthly" | "yearly">("none");
  
  const [todayTasks, setTodayTasks] = useState<TodayTask[]>([]);
  const [newTaskText, setNewTaskText] = useState("");
  const [lastTaskDate, setLastTaskDate] = useState<string>("");

  useEffect(() => {
    const today = format(new Date(), "yyyy-MM-dd");
    if (lastTaskDate && lastTaskDate !== today) {
      setTodayTasks([]);
    }
    setLastTaskDate(today);
  }, []);

  const addTodayTask = () => {
    if (!newTaskText.trim()) {
      toast.error("Please enter a task");
      return;
    }

    const newTask: TodayTask = {
      id: Date.now().toString(),
      text: newTaskText,
      completed: false,
    };

    setTodayTasks([...todayTasks, newTask]);
    setNewTaskText("");
    setLastTaskDate(format(new Date(), "yyyy-MM-dd"));
  };

  const toggleTodayTask = (id: string) => {
    setTodayTasks(todayTasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const deleteTodayTask = (id: string) => {
    setTodayTasks(todayTasks.filter(task => task.id !== id));
  };

  const addEvent = () => {
    if (!newEventTitle.trim() || !newEventDate) {
      toast.error("Please enter event title and select a date");
      return;
    }

    const newEvent: Event = {
      id: Date.now().toString(),
      title: newEventTitle,
      date: newEventDate,
      recurring: newEventRecurring,
    };

    setEvents([...events, newEvent]);
    setNewEventTitle("");
    setNewEventDate(new Date());
    setNewEventRecurring("none");
    setDialogOpen(false);
    toast.success("Event added successfully");
  };

  const deleteEvent = (id: string) => {
    setEvents(events.filter((e) => e.id !== id));
    toast.success("Event deleted");
  };

  const getRecurringInstances = (event: Event, startDate: Date, endDate: Date): Date[] => {
    if (event.recurring === "none") {
      return [event.date];
    }

    const instances: Date[] = [];
    let currentDate = new Date(event.date);

    while (isBefore(currentDate, endDate) || isSameDay(currentDate, endDate)) {
      if (isAfter(currentDate, startDate) || isSameDay(currentDate, startDate)) {
        instances.push(new Date(currentDate));
      }

      switch (event.recurring) {
        case "weekly":
          currentDate = addWeeks(currentDate, 1);
          break;
        case "monthly":
          currentDate = addMonths(currentDate, 1);
          break;
        case "yearly":
          currentDate = addYears(currentDate, 1);
          break;
      }

      if (instances.length > 100) break; // Safety limit
    }

    return instances;
  };

  const getEventsForDate = (date: Date): Event[] => {
    const matchingEvents: Event[] = [];
    const rangeStart = addDays(date, -365);
    const rangeEnd = addDays(date, 365);

    events.forEach((event) => {
      const instances = getRecurringInstances(event, rangeStart, rangeEnd);
      if (instances.some((instance) => isSameDay(instance, date))) {
        matchingEvents.push(event);
      }
    });

    return matchingEvents;
  };

  const getUpcomingEvents = () => {
    const today = new Date();
    const nextMonth = addDays(today, 30);
    const upcomingEvents: { event: Event; date: Date }[] = [];

    events.forEach((event) => {
      const instances = getRecurringInstances(event, today, nextMonth);
      instances.forEach((date) => {
        upcomingEvents.push({ event, date });
      });
    });

    return upcomingEvents.sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, 10);
  };

  const hasEventOnDate = (date: Date) => {
    return getEventsForDate(date).length > 0;
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-6 pb-20 md:pb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Events Calendar</h1>
            <p className="text-muted-foreground mt-1">Manage your events and recurring schedules</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Event
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Event</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="event-title">Event Title</Label>
                  <Input
                    id="event-title"
                    placeholder="e.g., Team Meeting"
                    value={newEventTitle}
                    onChange={(e) => setNewEventTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Event Date</Label>
                  <Calendar
                    mode="single"
                    selected={newEventDate}
                    onSelect={setNewEventDate}
                    className="rounded-md border"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="recurring">Recurring</Label>
                  <Select value={newEventRecurring} onValueChange={(value: any) => setNewEventRecurring(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="yearly">Yearly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={addEvent} className="w-full">
                  Add Event
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Today Tasks Section */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-primary" />
              Today's Tasks
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Add a task for today..."
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTodayTask()}
              />
              <Button onClick={addTodayTask}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="space-y-2">
              {todayTasks.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No tasks for today</p>
              ) : (
                todayTasks.map((task) => (
                  <div key={task.id} className="flex items-center gap-3 p-3 border rounded-lg hover:bg-accent/50 transition-colors">
                    <Checkbox
                      checked={task.completed}
                      onCheckedChange={() => toggleTodayTask(task.id)}
                    />
                    <span className={`flex-1 ${task.completed ? "line-through text-muted-foreground" : ""}`}>
                      {task.text}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteTodayTask(task.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Calendar</CardTitle>
            </CardHeader>
            <CardContent>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                className="rounded-md border"
                modifiers={{
                  hasEvent: (date) => hasEventOnDate(date),
                }}
                modifiersClassNames={{
                  hasEvent: "bg-primary/20 font-bold",
                }}
              />
              <div className="mt-4 space-y-2">
                <h3 className="font-semibold">Events on {format(selectedDate, "MMM d, yyyy")}</h3>
                {getEventsForDate(selectedDate).length === 0 ? (
                  <p className="text-sm text-muted-foreground">No events on this day</p>
                ) : (
                  <div className="space-y-2">
                    {getEventsForDate(selectedDate).map((event) => (
                      <div key={event.id} className="flex items-center justify-between p-2 border rounded-md">
                        <div className="flex items-center gap-2">
                          <CalendarIcon className="h-4 w-4 text-primary" />
                          <span className="font-medium">{event.title}</span>
                          {event.recurring !== "none" && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Repeat className="h-3 w-3" />
                              {event.recurring}
                            </div>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteEvent(event.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Upcoming Events</CardTitle>
            </CardHeader>
            <CardContent>
              {getUpcomingEvents().length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No upcoming events</p>
              ) : (
                <div className="space-y-2">
                  {getUpcomingEvents().map(({ event, date }, index) => (
                    <div key={`${event.id}-${index}`} className="flex items-start justify-between p-3 border rounded-md">
                      <div className="space-y-1">
                        <div className="font-medium">{event.title}</div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <CalendarIcon className="h-3 w-3" />
                          {format(date, "MMM d, yyyy")}
                          {event.recurring !== "none" && (
                            <>
                              <Repeat className="h-3 w-3" />
                              {event.recurring}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Events;
