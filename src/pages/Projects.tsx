import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Edit, Trash2, ArrowLeft, GripVertical, X } from "lucide-react";
import { toast } from "sonner";

export type ColumnType = "text" | "number" | "date" | "dropdown";

export type ColumnDefinition = {
  id: string;
  name: string;
  type: ColumnType;
  options?: string[]; // For dropdown type
};

export type Task = {
  id: string;
  fields: Record<string, any>; // Dynamic fields based on column definitions
};

export type Project = {
  id: string;
  name: string;
  description?: string;
  columns: ColumnDefinition[];
  tasks: Task[];
};

const STORAGE_KEY = "productivity_projects";

const Projects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false);
  const [isColumnDialogOpen, setIsColumnDialogOpen] = useState(false);
  const [editingColumn, setEditingColumn] = useState<ColumnDefinition | null>(null);
  const [editingCell, setEditingCell] = useState<{ taskId: string; columnId: string } | null>(null);
  
  const [projectFormData, setProjectFormData] = useState({
    name: "",
    description: "",
  });

  const [columnFormData, setColumnFormData] = useState({
    name: "",
    type: "text" as ColumnType,
    options: [] as string[],
  });

  const [newOption, setNewOption] = useState("");

  // Load from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setProjects(JSON.parse(stored));
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (projects.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    }
  }, [projects]);

  const saveProject = () => {
    if (!projectFormData.name.trim()) {
      toast.error("Please enter a project name");
      return;
    }

    const newProject: Project = {
      id: Date.now().toString(),
      name: projectFormData.name,
      description: projectFormData.description,
      columns: [{ id: "col1", name: "Task Name", type: "text" }],
      tasks: [],
    };

    setProjects([...projects, newProject]);
    toast.success("Project created");
    setIsProjectDialogOpen(false);
    setProjectFormData({ name: "", description: "" });
  };

  const deleteProject = (id: string) => {
    setProjects(projects.filter((p) => p.id !== id));
    if (selectedProject?.id === id) setSelectedProject(null);
    toast.success("Project deleted");
  };

  const openColumnDialog = (column?: ColumnDefinition) => {
    if (column) {
      setEditingColumn(column);
      setColumnFormData({
        name: column.name,
        type: column.type,
        options: column.options || [],
      });
    } else {
      setEditingColumn(null);
      setColumnFormData({
        name: "",
        type: "text",
        options: [],
      });
    }
    setNewOption("");
    setIsColumnDialogOpen(true);
  };

  const saveColumn = () => {
    if (!selectedProject || !columnFormData.name.trim()) {
      toast.error("Please enter a column name");
      return;
    }

    const updatedProject = { ...selectedProject };

    if (editingColumn) {
      updatedProject.columns = updatedProject.columns.map((col) =>
        col.id === editingColumn.id
          ? { ...col, name: columnFormData.name, type: columnFormData.type, options: columnFormData.options }
          : col
      );
    } else {
      const newColumn: ColumnDefinition = {
        id: `col${Date.now()}`,
        name: columnFormData.name,
        type: columnFormData.type,
        options: columnFormData.options,
      };
      updatedProject.columns.push(newColumn);
    }

    setProjects(projects.map((p) => (p.id === selectedProject.id ? updatedProject : p)));
    setSelectedProject(updatedProject);
    setIsColumnDialogOpen(false);
    toast.success(editingColumn ? "Column updated" : "Column added");
  };

  const deleteColumn = (columnId: string) => {
    if (!selectedProject) return;
    const updatedProject = { ...selectedProject };
    updatedProject.columns = updatedProject.columns.filter((col) => col.id !== columnId);
    updatedProject.tasks = updatedProject.tasks.map((task) => ({
      ...task,
      fields: Object.fromEntries(Object.entries(task.fields).filter(([key]) => key !== columnId)),
    }));
    setProjects(projects.map((p) => (p.id === selectedProject.id ? updatedProject : p)));
    setSelectedProject(updatedProject);
    toast.success("Column deleted");
  };

  const addTask = () => {
    if (!selectedProject) return;
    const newTask: Task = {
      id: `task${Date.now()}`,
      fields: {},
    };
    const updatedProject = { ...selectedProject };
    updatedProject.tasks.push(newTask);
    setProjects(projects.map((p) => (p.id === selectedProject.id ? updatedProject : p)));
    setSelectedProject(updatedProject);
  };

  const deleteTask = (taskId: string) => {
    if (!selectedProject) return;
    const updatedProject = { ...selectedProject };
    updatedProject.tasks = updatedProject.tasks.filter((t) => t.id !== taskId);
    setProjects(projects.map((p) => (p.id === selectedProject.id ? updatedProject : p)));
    setSelectedProject(updatedProject);
    toast.success("Task deleted");
  };

  const updateCellValue = (taskId: string, columnId: string, value: any) => {
    if (!selectedProject) return;
    const updatedProject = { ...selectedProject };
    updatedProject.tasks = updatedProject.tasks.map((task) =>
      task.id === taskId ? { ...task, fields: { ...task.fields, [columnId]: value } } : task
    );
    setProjects(projects.map((p) => (p.id === selectedProject.id ? updatedProject : p)));
    setSelectedProject(updatedProject);
  };

  const addDropdownOption = () => {
    if (!newOption.trim()) return;
    setColumnFormData({
      ...columnFormData,
      options: [...columnFormData.options, newOption],
    });
    setNewOption("");
  };

  return (
    <Layout>
      <div className="animate-fade-in">
        {!selectedProject ? (
          <>
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold mb-2">Projects</h1>
                <p className="text-muted-foreground">Create projects with custom columns to organize your tasks</p>
              </div>
              <Button onClick={() => setIsProjectDialogOpen(true)} className="bg-gradient-primary">
                <Plus className="h-4 w-4 mr-2" />
                New Project
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.length === 0 ? (
                <Card className="col-span-full p-12 text-center">
                  <p className="text-muted-foreground mb-4">No projects yet. Create your first project!</p>
                  <Button onClick={() => setIsProjectDialogOpen(true)} className="bg-gradient-primary">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Project
                  </Button>
                </Card>
              ) : (
                projects.map((project) => (
                  <Card
                    key={project.id}
                    className="p-6 hover:shadow-lg transition-shadow cursor-pointer group"
                    onClick={() => setSelectedProject(project)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="text-lg font-semibold group-hover:text-primary transition-colors">{project.name}</h3>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteProject(project.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                    {project.description && (
                      <p className="text-sm text-muted-foreground mb-4">{project.description}</p>
                    )}
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{project.columns.length} columns</span>
                      <span>•</span>
                      <span>{project.tasks.length} tasks</span>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </>
        ) : (
          <>
            <div className="mb-8">
              <Button
                variant="ghost"
                onClick={() => setSelectedProject(null)}
                className="mb-4"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Projects
              </Button>
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold mb-2">{selectedProject.name}</h1>
                  {selectedProject.description && (
                    <p className="text-muted-foreground">{selectedProject.description}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => openColumnDialog()} variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Column
                  </Button>
                  <Button onClick={addTask} className="bg-gradient-primary">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Task
                  </Button>
                </div>
              </div>
            </div>

            <Card className="shadow-card overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    {selectedProject.columns.map((column) => (
                      <TableHead key={column.id}>
                        <div className="flex items-center gap-2 group">
                          <GripVertical className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                          <span>{column.name}</span>
                          <span className="text-xs text-muted-foreground">({column.type})</span>
                          <div className="flex gap-1 ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => openColumnDialog(column)}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => deleteColumn(column.id)}
                            >
                              <Trash2 className="h-3 w-3 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </TableHead>
                    ))}
                    <TableHead className="w-20">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedProject.tasks.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={selectedProject.columns.length + 1} className="text-center text-muted-foreground py-8">
                        No tasks yet. Add your first task!
                      </TableCell>
                    </TableRow>
                  ) : (
                    selectedProject.tasks.map((task) => (
                      <TableRow key={task.id}>
                        {selectedProject.columns.map((column) => {
                          const isEditing = editingCell?.taskId === task.id && editingCell?.columnId === column.id;
                          const value = task.fields[column.id] || "";

                          return (
                            <TableCell
                              key={column.id}
                              onClick={() => setEditingCell({ taskId: task.id, columnId: column.id })}
                              className="cursor-pointer hover:bg-muted/50"
                            >
                              {isEditing ? (
                                <>
                                  {column.type === "text" && (
                                    <Input
                                      autoFocus
                                      value={value}
                                      onChange={(e) => updateCellValue(task.id, column.id, e.target.value)}
                                      onBlur={() => setEditingCell(null)}
                                      onKeyDown={(e) => e.key === "Enter" && setEditingCell(null)}
                                    />
                                  )}
                                  {column.type === "number" && (
                                    <Input
                                      autoFocus
                                      type="number"
                                      value={value}
                                      onChange={(e) => updateCellValue(task.id, column.id, e.target.value)}
                                      onBlur={() => setEditingCell(null)}
                                      onKeyDown={(e) => e.key === "Enter" && setEditingCell(null)}
                                    />
                                  )}
                                  {column.type === "date" && (
                                    <Input
                                      autoFocus
                                      type="date"
                                      value={value}
                                      onChange={(e) => updateCellValue(task.id, column.id, e.target.value)}
                                      onBlur={() => setEditingCell(null)}
                                      onKeyDown={(e) => e.key === "Enter" && setEditingCell(null)}
                                    />
                                  )}
                                  {column.type === "dropdown" && (
                                    <Select
                                      value={value}
                                      onValueChange={(val) => {
                                        updateCellValue(task.id, column.id, val);
                                        setEditingCell(null);
                                      }}
                                    >
                                      <SelectTrigger>
                                        <SelectValue placeholder="Select..." />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {column.options?.map((option) => (
                                          <SelectItem key={option} value={option}>
                                            {option}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  )}
                                </>
                              ) : (
                                <span className="block min-h-[20px]">
                                  {column.type === "date" && value ? new Date(value).toLocaleDateString() : value || "-"}
                                </span>
                              )}
                            </TableCell>
                          );
                        })}
                        <TableCell>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => deleteTask(task.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </Card>
          </>
        )}

        {/* Project Dialog */}
        <Dialog open={isProjectDialogOpen} onOpenChange={setIsProjectDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Project</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="projectName">Project Name</Label>
                <Input
                  id="projectName"
                  value={projectFormData.name}
                  onChange={(e) => setProjectFormData({ ...projectFormData, name: e.target.value })}
                  placeholder="Enter project name..."
                />
              </div>
              <div>
                <Label htmlFor="projectDescription">Description</Label>
                <Input
                  id="projectDescription"
                  value={projectFormData.description}
                  onChange={(e) => setProjectFormData({ ...projectFormData, description: e.target.value })}
                  placeholder="Optional description..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsProjectDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={saveProject} className="bg-gradient-primary">
                Create
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Column Dialog */}
        <Dialog open={isColumnDialogOpen} onOpenChange={setIsColumnDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingColumn ? "Edit Column" : "Add New Column"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="columnName">Column Name</Label>
                <Input
                  id="columnName"
                  value={columnFormData.name}
                  onChange={(e) => setColumnFormData({ ...columnFormData, name: e.target.value })}
                  placeholder="Enter column name..."
                />
              </div>
              <div>
                <Label htmlFor="columnType">Column Type</Label>
                <Select
                  value={columnFormData.type}
                  onValueChange={(value: ColumnType) => setColumnFormData({ ...columnFormData, type: value })}
                >
                  <SelectTrigger id="columnType">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">Text</SelectItem>
                    <SelectItem value="number">Number</SelectItem>
                    <SelectItem value="date">Date</SelectItem>
                    <SelectItem value="dropdown">Dropdown</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {columnFormData.type === "dropdown" && (
                <div>
                  <Label>Dropdown Options</Label>
                  <div className="space-y-2 mt-2">
                    {columnFormData.options.map((option, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Input value={option} readOnly />
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            setColumnFormData({
                              ...columnFormData,
                              options: columnFormData.options.filter((_, i) => i !== index),
                            })
                          }
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <Input
                        value={newOption}
                        onChange={(e) => setNewOption(e.target.value)}
                        placeholder="Add option..."
                        onKeyPress={(e) => e.key === "Enter" && addDropdownOption()}
                      />
                      <Button onClick={addDropdownOption} type="button" size="sm">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsColumnDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={saveColumn} className="bg-gradient-primary">
                {editingColumn ? "Update" : "Add"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default Projects;
