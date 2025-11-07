import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Play, Pause, RotateCcw, Settings } from "lucide-react";
import { toast } from "sonner";
import { useTimer } from "@/contexts/TimerContext";

const Timer = () => {
  const {
    pomodoroTime,
    stopwatchTime,
    isRunning,
    pomodoroSettings,
    activeTab,
    setActiveTab,
    setPomodoroSettings,
    toggleTimer,
    resetTimer,
  } = useTimer();
  
  const [showSettings, setShowSettings] = useState(false);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const updateSettings = () => {
    setShowSettings(false);
    toast.success("Settings updated");
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto animate-fade-in px-4">
        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Timer</h1>
          <p className="text-sm md:text-base text-muted-foreground">Stay focused with Pomodoro or track your time</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="pomodoro">Pomodoro</TabsTrigger>
            <TabsTrigger value="stopwatch">Stopwatch</TabsTrigger>
          </TabsList>

          <TabsContent value="pomodoro" className="mt-4 md:mt-6">
            <Card className="p-4 md:p-8 shadow-elevated">
              <div className="text-center space-y-6 md:space-y-8">
                <div className="relative">
                  <div className="text-5xl md:text-7xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                    {formatTime(pomodoroTime)}
                  </div>
                  <div className="mt-2 text-xs md:text-sm text-muted-foreground">
                    {isRunning ? "Focus time" : "Ready to start"}
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-2 md:gap-4">
                  <Button
                    size="default"
                    onClick={toggleTimer}
                    className="bg-gradient-primary flex-1 md:flex-none md:min-w-[120px]"
                  >
                    {isRunning ? (
                      <Pause className="h-4 w-4 md:h-5 md:w-5 mr-2" />
                    ) : (
                      <Play className="h-4 w-4 md:h-5 md:w-5 mr-2" />
                    )}
                    {isRunning ? "Pause" : "Start"}
                  </Button>
                  <Button size="default" variant="outline" onClick={resetTimer} className="flex-1 md:flex-none">
                    <RotateCcw className="h-4 w-4 md:h-5 md:w-5 mr-2" />
                    Reset
                  </Button>
                  <Button
                    size="default"
                    variant="outline"
                    onClick={() => setShowSettings(!showSettings)}
                    className="md:px-4"
                  >
                    <Settings className="h-4 w-4 md:h-5 md:w-5" />
                  </Button>
                </div>

                {showSettings && (
                  <Card className="p-4 md:p-6 bg-muted/50 animate-slide-in">
                    <h3 className="text-sm md:text-base font-semibold mb-4">Pomodoro Settings</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">
                          Work Duration (minutes)
                        </label>
                        <Input
                          type="number"
                          value={pomodoroSettings.work}
                          onChange={(e) =>
                            setPomodoroSettings({
                              ...pomodoroSettings,
                              work: parseInt(e.target.value) || 25,
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-2 block">
                          Break Duration (minutes)
                        </label>
                        <Input
                          type="number"
                          value={pomodoroSettings.break}
                          onChange={(e) =>
                            setPomodoroSettings({
                              ...pomodoroSettings,
                              break: parseInt(e.target.value) || 5,
                            })
                          }
                        />
                      </div>
                      <Button onClick={updateSettings} className="w-full">
                        Save Settings
                      </Button>
                    </div>
                  </Card>
                )}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="stopwatch" className="mt-4 md:mt-6">
            <Card className="p-4 md:p-8 shadow-elevated">
              <div className="text-center space-y-6 md:space-y-8">
                <div className="text-5xl md:text-7xl font-bold bg-gradient-accent bg-clip-text text-transparent">
                  {formatTime(stopwatchTime)}
                </div>

                <div className="flex flex-wrap justify-center gap-2 md:gap-4">
                  <Button
                    size="default"
                    onClick={toggleTimer}
                    className="bg-gradient-accent flex-1 md:flex-none md:min-w-[120px]"
                  >
                    {isRunning ? (
                      <Pause className="h-4 w-4 md:h-5 md:w-5 mr-2" />
                    ) : (
                      <Play className="h-4 w-4 md:h-5 md:w-5 mr-2" />
                    )}
                    {isRunning ? "Pause" : "Start"}
                  </Button>
                  <Button size="default" variant="outline" onClick={resetTimer} className="flex-1 md:flex-none">
                    <RotateCcw className="h-4 w-4 md:h-5 md:w-5 mr-2" />
                    Reset
                  </Button>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default Timer;
