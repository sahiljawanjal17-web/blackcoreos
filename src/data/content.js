export const programmingLanguages = [
  {
    name: "Python",
    libraries: ["Pandas", "NumPy", "TensorFlow", "Flask", "Django"],
  },
  {
    name: "JavaScript",
    libraries: ["React", "Next.js", "Node.js", "Express", "Vue.js", "Three.js"],
  },
  {
    name: "TypeScript",
    libraries: ["NestJS", "Angular", "React TS", "Next TS"],
  },
  { name: "C++", libraries: ["STL", "Qt", "Boost", "OpenGL"] },
  {
    name: "Java",
    libraries: ["Spring Boot", "Hibernate", "Maven", "JavaFX"],
  },
  { name: "C#", libraries: [".NET", "ASP.NET", "Unity"] },
  { name: "Go", libraries: ["Gin", "Fiber", "Beego"] },
  { name: "Rust", libraries: ["Rocket", "Tokio", "Actix"] },
  { name: "PHP", libraries: ["Laravel", "Symfony", "CodeIgniter"] },
  { name: "Kotlin", libraries: ["Ktor", "Android SDK"] },
  { name: "Swift", libraries: ["SwiftUI", "Vapor"] },
];

export const databases = [
  "PostgreSQL",
  "MySQL",
  "MongoDB",
  "SQLite",
  "Redis",
  "MariaDB",
  "Oracle",
  "Firebase",
  "Supabase",
  "SQL Server",
];

export const storageCards = [
  { id: "photos", label: "Photos" },
  { id: "videos", label: "Videos" },
  { id: "files", label: "Extra Files" },
];

export const sidebarNav = [
  { id: "programming", label: "Programming", section: "programming", view: "front" },
  { id: "databases", label: "Databases", section: "databases", view: "front" },
  { id: "storage", label: "Storage", section: "storage", view: "front" },
  { id: "workspace", label: "Workspace", section: null, view: "workspace" },
  { id: "account", label: "My Account", section: null, view: "account" },
];

export function getMockWorkspaceFiles(library) {
  const lib = library.replace(/\s+/g, "_").toLowerCase();
  return [
    {
      id: "1",
      name: `${lib}_workspace`,
      kind: "folder",
      type: "Folder",
      size: "—",
      modified: "Mar 12, 2025",
    },
    {
      id: "2",
      name: "analysis_pipeline.py",
      kind: "py",
      type: "Python",
      size: "18.2 KB",
      modified: "Mar 14, 2025",
    },
    {
      id: "3",
      name: "dataset_export.csv",
      kind: "csv",
      type: "CSV",
      size: "4.8 MB",
      modified: "Mar 10, 2025",
    },
    {
      id: "4",
      name: `${lib}_notebook.ipynb`,
      kind: "ipynb",
      type: "Jupyter",
      size: "2.1 MB",
      modified: "Mar 15, 2025",
    },
    {
      id: "5",
      name: "project_overview.pdf",
      kind: "pdf",
      type: "PDF",
      size: "890 KB",
      modified: "Mar 8, 2025",
    },
    {
      id: "6",
      name: "utils",
      kind: "folder",
      type: "Folder",
      size: "—",
      modified: "Mar 5, 2025",
    },
  ];
}

export const chartSampleData = [12, 28, 22, 45, 38, 52, 48, 61, 55, 72, 68, 85];
