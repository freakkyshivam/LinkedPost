import { BrowserRouter, Routes, Route, Navigate, NavLink } from 'react-router-dom';
import { useState } from 'react';
import { BookOpen, GitBranch, FileCode2, Database, Menu, X } from 'lucide-react';
import { DocsPage } from './pages/DocsPage';
import { WorkflowsPage } from './pages/WorkflowsPage';
import { SchemasPage } from './pages/SchemasPage';

// ─── Minimal docs-only Navbar ─────────────────────────────────────────────────

function DocsNavbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-40 h-14 bg-bg-base/90 backdrop-blur-md border-b border-border-subtle flex items-center px-5 gap-4">
      {/* Brand */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="w-7 h-7 bg-accent-blue rounded-lg flex items-center justify-center shadow-glow-sm">
          <FileCode2 className="w-3.5 h-3.5 text-white" />
        </div>
        <span className="font-display text-sm font-bold text-text-primary tracking-tight">
          LinkedPost <span className="text-text-muted font-normal">/ Docs</span>
        </span>
      </div>

      {/* Desktop nav */}
      <nav className="hidden sm:flex items-center gap-1 ml-4">
        <NavLink
          to="/docs"
          className={({ isActive }) =>
            `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              isActive
                ? 'bg-accent-blue/15 border border-accent-blue/25 text-accent-blue-bright'
                : 'text-text-muted hover:text-text-secondary hover:bg-bg-surface'
            }`
          }
        >
          <BookOpen className="w-3.5 h-3.5" /> API Reference
        </NavLink>
        <NavLink
          to="/workflows"
          className={({ isActive }) =>
            `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              isActive
                ? 'bg-accent-cyan/10 border border-accent-cyan/20 text-accent-cyan'
                : 'text-text-muted hover:text-text-secondary hover:bg-bg-surface'
            }`
          }
        >
          <GitBranch className="w-3.5 h-3.5" /> Core Workflows
        </NavLink>
        <NavLink
          to="/schemas"
          className={({ isActive }) =>
            `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              isActive
                ? 'bg-accent-emerald/10 border border-accent-emerald/20 text-accent-emerald'
                : 'text-text-muted hover:text-text-secondary hover:bg-bg-surface'
            }`
          }
        >
          <Database className="w-3.5 h-3.5" /> DB Schemas
        </NavLink>
      </nav>

      <div className="flex-1" />

      {/* Version badge */}
      <span className="hidden sm:inline text-[10px] font-bold border border-border-subtle bg-bg-surface text-text-muted px-2 py-0.5 rounded-md uppercase tracking-wider">
        v1 · v2
      </span>

      {/* Mobile hamburger */}
      <button
        className="sm:hidden text-text-muted hover:text-text-secondary p-1"
        onClick={() => setOpen(v => !v)}
      >
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Mobile menu */}
      {open && (
        <div className="sm:hidden absolute top-14 inset-x-0 bg-bg-surface border-b border-border-subtle p-4 flex flex-col gap-2">
          <NavLink
            to="/docs"
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isActive ? 'bg-accent-blue/15 text-accent-blue-bright' : 'text-text-muted hover:text-text-secondary'
              }`
            }
          >
            <BookOpen className="w-4 h-4" /> API Reference
          </NavLink>
          <NavLink
            to="/workflows"
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isActive ? 'bg-accent-cyan/10 text-accent-cyan' : 'text-text-muted hover:text-text-secondary'
              }`
            }
          >
            <GitBranch className="w-4 h-4" /> Core Workflows
          </NavLink>
          <NavLink
            to="/schemas"
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isActive ? 'bg-accent-emerald/15 text-accent-emerald' : 'text-text-muted hover:text-text-secondary'
              }`
            }
          >
            <Database className="w-4 h-4" /> DB Schemas
          </NavLink>
        </div>
      )}
    </header>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <BrowserRouter>
      <DocsNavbar />
      <Routes>
        <Route path="/"          element={<Navigate to="/docs" replace />} />
        <Route path="/docs"      element={<DocsPage />} />
        <Route path="/workflows" element={<WorkflowsPage />} />
        <Route path="/schemas"   element={<SchemasPage />} />
        <Route path="*"          element={<Navigate to="/docs" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
